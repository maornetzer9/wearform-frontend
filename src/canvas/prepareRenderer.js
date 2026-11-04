import {
    AmbientLight,
    DirectionalLight,
    Mesh,
    MeshLambertMaterial,
    PlaneGeometry,
    Scene,
    WebGLRenderTarget,
} from 'three'

import state from '../store'

const shadowTarget = new WebGLRenderTarget(1, 1)
const shadowScene = new Scene()
const shadowMaterial = new MeshLambertMaterial({ fog: false })

// Same injection AccumulativeShadows uses for its light-map pass.
shadowMaterial.onBeforeCompile = (shader) => {
    shader.vertexShader = `varying vec2 vUv;\n${shader.vertexShader.slice(0, -1)}vUv = uv; gl_Position = vec4((uv - 0.5) * 2.0, 1.0, 1.0); }`

    const bodyStart = shader.fragmentShader.indexOf('void main() {')
    shader.fragmentShader = `varying vec2 vUv;\n${shader.fragmentShader.slice(0, bodyStart)}uniform sampler2D previousShadowMap;\n	uniform float averagingWindow;\n${shader.fragmentShader.slice(bodyStart - 1, -1)}\nvec3 texelOld = texture2D(previousShadowMap, vUv).rgb;
        gl_FragColor.rgb = mix(texelOld, gl_FragColor.rgb, 1.0/ averagingWindow);
      }`
    shader.uniforms.previousShadowMap = { value: null }
    shader.uniforms.averagingWindow = { value: 100 }
}

shadowScene.add(new Mesh(new PlaneGeometry(), shadowMaterial))
shadowScene.add(new AmbientLight(0xffffff, 0.5))

for (let index = 0; index < 8; index += 1) {
    const light = new DirectionalLight(0xffffff, 0.3)
    light.castShadow = true
    light.shadow.mapSize.set(512, 512)
    shadowScene.add(light)
}

export const prepareRenderer = (renderer, camera) => {
    if (renderer.__wearformPrepared) return
    renderer.__wearformPrepared = true
    const context = renderer.getContext()
    const parallel = context.getExtension('KHR_parallel_shader_compile')

    // The scene never sets anisotropy above 1. Asking the driver for this
    // extension still stalls the first texture upload on this GPU.
    const originalGetExtension = context.getExtension.bind(context)
    context.getExtension = (name) => {
        if (name === 'EXT_texture_filter_anisotropic' || name === 'WEBKIT_EXT_texture_filter_anisotropic' || name === 'MOZ_EXT_texture_filter_anisotropic') {
            return null
        }
        return originalGetExtension(name)
    }

    let compiling = false
    let ready = false
    let presented = false
    const originalRender = renderer.render.bind(renderer)

    renderer.render = (scene, camera) => {
        if (!ready && !compiling) return
        originalRender(scene, camera)
        if (!presented && ready && renderer.getRenderTarget() === null) {
            presented = true
            performance.mark('shirt-frame')
            state.studioReady = true
        }
    }

    if (!parallel) {
        renderer.warmShaders = async () => {}
        renderer.finishShaderWarmup = () => {
            ready = true
        }
        return
    }

    compiling = true
    renderer.setRenderTarget(shadowTarget)
    const shadowReady = renderer.compileAsync(shadowScene, camera)
    renderer.setRenderTarget(null)
    compiling = false

    renderer.warmShaders = async (scene, camera) => {
        performance.mark('warm-start')
        compiling = true
        // The presenting render hides this group, so the shirt shader has no directional lights.
        const lightGroups = new Set()
        const shadowLights = []
        // AccumulativeShadows replaces traverse() on its light group, so the
        // normal walk never sees these lights. The render walk still does.
        scene.traverseVisible((object) => {
            if (!object.isDirectionalLight || !object.castShadow) return
            shadowLights.push(object)
            object.visible = false
            if (object.parent?.parent) lightGroups.add(object.parent.parent)
        })
        lightGroups.forEach((group) => {
            group.visible = false
        })
        const sceneReady = renderer.compileAsync(scene, camera)
        shadowLights.forEach((light) => {
            light.visible = true
        })
        lightGroups.forEach((group) => {
            group.visible = true
        })
        compiling = false
        performance.mark('warm-linked')
        await Promise.race([
            Promise.all([sceneReady, shadowReady]),
            new Promise((resolve) => {
                window.setTimeout(resolve, 3000)
            }),
        ])
        performance.mark('warm-ready')
    }

    renderer.finishShaderWarmup = () => {
        ready = true
    }
}
