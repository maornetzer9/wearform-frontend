import { SketchPicker } from 'react-color'
import { useSnapshot } from 'valtio'

import { isShirtColorEditingEnabled, shirtColorAfterEdit } from '../config/shirtEditing'
import state from '../store'

const ColorPicker = () => {
    const snap = useSnapshot(state)
    const canEditShirtColor = isShirtColorEditingEnabled(snap)

    return (
        <div aria-disabled={!canEditShirtColor}>
            <div style={canEditShirtColor ? undefined : { pointerEvents: 'none' }}>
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