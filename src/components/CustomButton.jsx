import state from '../store'
import { useSnapshot } from 'valtio'
import { getContrastingColor } from '../config/helpers'

const CustomButton = ({ type, title, customStyles, handleClick, disabled = false, busy = false }) => {

    const snap = useSnapshot(state);

    const generateStyles = (type) => {
        if(type === 'filled')
        {
            return { backgroundColor: snap.color, color: getContrastingColor(snap.color) }
        }
        else if (type === "outline")
        {
            return { borderWidth: '1px', borderColor: snap.color, color: snap.color }    
        }
    }

    const stateClassName = busy
        ? 'cursor-wait'
        : disabled
            ? 'cursor-not-allowed opacity-40'
            : ''

  return (
    <button
        type="button"
        className={`px-2 py-1.5 flex-1 inline-flex items-center justify-center gap-1.5 rounded-md ${stateClassName} ${customStyles}`}
        style={generateStyles(type)}
        onClick={handleClick}
        disabled={disabled}
        aria-busy={busy || undefined}
    >
        {busy ? <span className="ai-spinner" aria-hidden="true" /> : null}
        {title}
    </button>
  )
}

export default CustomButton