import { useLayoutEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import { AccumulativeShadows, RandomizedLight } from '@react-three/drei'


const BackDrop = () => {

    const shadows = useRef();
    const gl = useThree((state) => state.gl)
    const scene = useThree((state) => state.scene)
    const camera = useThree((state) => state.camera)
    const started = useRef(false)

    useLayoutEffect(() => {
        if (started.current || !scene.environment || !gl.warmShaders) return
        started.current = true
        gl.warmShaders(scene, camera).then(() => {
            shadows.current?.reset()
            gl.finishShaderWarmup()
        }).catch(() => {
            gl.finishShaderWarmup()
        })
    }, [camera, gl, scene])

  return (
    <AccumulativeShadows
        ref={shadows}
        temporal
        frames={60}
        alphaTest={0.85}
        scale={10}
        rotation={[Math.PI / 2, 0, 0]}
        position={[0,0, -0.14]}
    >
        <RandomizedLight 
            amount={4}
            radius={9}
            intensity={2.55}
            ambient={0.25}
            position={[5, 5, -10]}
        />
        <RandomizedLight 
            amount={4}
            radius={5}
            intensity={0.55}
            ambient={0.55}
            position={[-5, 5, -9]}
        />
    </AccumulativeShadows>
  )
}

export default BackDrop