import { useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, Center } from '@react-three/drei'
import { motion, useReducedMotion } from 'framer-motion'
import { useSnapshot } from 'valtio'

import state from '../store'
import Shirt from './Shirt'
import BackDrop from './BackDrop'
import CameraRig from './CameraRig'
import { shirtCameraPosition } from './cameraPosition'
import { prepareRenderer } from './prepareRenderer'
import { introShirtTransition, introTravel } from '../config/motion'

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

const CanvasModel = () => {
    const snap = useSnapshot(state)
    const reduceMotion = useReducedMotion() || reducedMotionQuery.matches
    const hidden = { opacity: 0, y: reduceMotion ? 0 : introTravel }

    useEffect(() => () => {
        state.studioReady = false
    }, [])

    return (
    <motion.div
        data-entrance="shirt"
        className="absolute inset-0"
        initial={hidden}
        animate={snap.studioReady ? { opacity: 1, y: 0 } : hidden}
        transition={snap.studioReady && !reduceMotion ? introShirtTransition : { duration: 0 }}
    >
    <Canvas
        shadows
        camera={{ position: shirtCameraPosition(window.innerWidth, window.innerHeight, true), fov: 25 }}
        className='w-full max-w-full h-full'
        onCreated={({ gl, camera }) => {
            prepareRenderer(gl, camera)
            const [x, y, z] = shirtCameraPosition(window.innerWidth, window.innerHeight, true)
            // The canvas aims a new camera at the origin. That cancels the side offset.
            camera.rotation.set(0, 0, 0)
            camera.position.set(x, y, z)
        }}
    >
        <ambientLight intensity={0.5} />
        <Environment preset='city' />
        <CameraRig>
            <BackDrop />
            <Center>
                <Shirt />
            </Center>
        </CameraRig>
    </Canvas>
    </motion.div>
    )
}

export default CanvasModel
