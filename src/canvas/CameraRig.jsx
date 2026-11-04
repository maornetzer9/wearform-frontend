import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { easing } from 'maath'
import { useSnapshot } from 'valtio'

import state from '../store'
import { shirtCameraPosition } from './cameraPosition'

const reducedMotionMedia = window.matchMedia('(prefers-reduced-motion: reduce)')

const CameraRig = ( {children} ) => {

    const group = useRef();
    const placed = useRef(false);
    const snap = useSnapshot(state);

    // Ease the camera after the first frame. The first frame is already framed.
    useFrame((state, delta) => {
        const targetPosition = shirtCameraPosition(window.innerWidth, window.innerHeight, snap.intro)
        const reduceMotion = reducedMotionMedia.matches

        if (!placed.current || reduceMotion) {
            state.camera.rotation.set(0, 0, 0)
            state.camera.position.set(targetPosition[0], targetPosition[1], targetPosition[2])
            placed.current = true
        } else {
            easing.damp3(state.camera.position, targetPosition, 0.25, delta)
        }

        const turn = [state.pointer.y / 10, -state.pointer.x / 5, 0]
        if (reduceMotion) {
            group.current.rotation.set(turn[0], turn[1], turn[2])
        } else {
            easing.dampE(group.current.rotation, turn, 0.25, delta)
        }
    })

   

  return (
    <group ref={group}>
        {children}
    </group>
  )
}

export default CameraRig
