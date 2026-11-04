import { useEffect, useRef, useState } from 'react'
import { SketchPicker } from 'react-color'
import { useSnapshot } from 'valtio'

import {
    isShirtColorEditingEnabled,
    shirtColorAfterEdit,
    shirtColorLockMessage,
} from '../config/shirtEditing'
import state from '../store'

const ColorPicker = () => {
    const snap = useSnapshot(state)
    const canEditShirtColor = isShirtColorEditingEnabled(snap)
    const pickerRef = useRef(null)
    const surfaceRef = useRef(null)
    const [isTouchHintPinned, setIsTouchHintPinned] = useState(false)

    if (canEditShirtColor && isTouchHintPinned) {
        setIsTouchHintPinned(false)
    }

    useEffect(() => {
        const surface = surfaceRef.current
        if (!surface) return
        surface.inert = !canEditShirtColor
    }, [canEditShirtColor])

    useEffect(() => {
        if (canEditShirtColor || !isTouchHintPinned) return undefined

        const dismiss = (event) => {
            if (pickerRef.current?.contains(event.target)) return
            setIsTouchHintPinned(false)
        }

        document.addEventListener('pointerdown', dismiss)
        return () => document.removeEventListener('pointerdown', dismiss)
    }, [canEditShirtColor, isTouchHintPinned])

    const pinTouchHint = (event) => {
        if (canEditShirtColor || event.pointerType !== 'touch') return
        setIsTouchHintPinned(true)
    }

    return (
        <div
            ref={pickerRef}
            className={isTouchHintPinned && !canEditShirtColor ? 'color-picker-lock is-pinned' : 'color-picker-lock'}
            aria-disabled={canEditShirtColor ? undefined : true}
            aria-describedby={canEditShirtColor ? undefined : 'shirt-color-lock'}
            tabIndex={canEditShirtColor ? undefined : 0}
            onPointerDown={pinTouchHint}
        >
            {!canEditShirtColor && (
                <p id="shirt-color-lock" className="color-lock-tooltip" role="tooltip">
                    {shirtColorLockMessage}
                </p>
            )}
            <div
                ref={surfaceRef}
                style={canEditShirtColor ? undefined : { pointerEvents: 'none' }}
            >
                <SketchPicker
                    color={snap.color}
                    disableAlpha
                    onChange={(color) => {
                        state.color = shirtColorAfterEdit(state, color.hex)
                    }}
                />
            </div>
        </div>
    )
}

export default ColorPicker
