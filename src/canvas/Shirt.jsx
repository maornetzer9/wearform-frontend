import { easing } from 'maath'
import { useSnapshot } from 'valtio'
import { useFrame, useLoader } from '@react-three/fiber'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { Decal, useTexture } from '@react-three/drei'

import state, { blankDecal } from '../store'


const Shirt = () => {

    const snap = useSnapshot(state);
    const { nodes, materials } = useLoader(GLTFLoader, '/shirt_baked.glb')

    const logoTexture = useTexture(snap.logoDecal);
    const fullTexture = useTexture(snap.fullDecal);
    const hasLogoDecal = snap.isLogoTexture && snap.logoDecal !== blankDecal;
    const hasFullDecal = snap.isFullTexture && snap.fullDecal !== blankDecal;

    useFrame((state, delta) => easing.dampC(materials.lambert1.color, snap.color, 0.25, delta))

  return (
    <group>
        <mesh
            castShadow
            geometry={nodes.T_Shirt_male.geometry}
            material={materials.lambert1}
            material-roughness={1}
            dispose={null}
        >
            {hasFullDecal && (
                <Decal 
                    position={[0,0,0]}
                    rotation={[0,0,0]}
                    scale={1}
                    map={fullTexture}
                    depthTest={false}
                     depthWrite={true}
                />
            )}
            {hasLogoDecal && (
                <Decal 
                    position={[0,0.04,0.15]}
                    rotation={[0,0,0]}
                    scale={0.15}
                    map={logoTexture}
                    depthTest={false}
                    depthWrite={true}
                />
            )}
        </mesh>
    </group>
  )
}

export default Shirt