import { useSnapshot } from 'valtio'

import state from '../store'

const Tab = ( {tab, isFilterTab, isActiveTab, handleClick} ) => {

    const snap = useSnapshot(state);

    const activeStyles = isFilterTab && isActiveTab
    ? { backgroundColor: snap.color, opacity: 1, outline: `2px solid ${snap.color}`, outlineOffset: '2px' }
    : { backgroundColor: 'transparent', opacity: 1 }

    const buttonStyles = {
        border: 'none',
        padding: 0,
        margin: 0,
        ...activeStyles,
    }

  return (
    <button
        type="button"
        key={tab.name}
        onClick={handleClick}
        style={buttonStyles}
        aria-label={tab.label}
        aria-pressed={isFilterTab ? Boolean(isActiveTab) : undefined}
        aria-expanded={isFilterTab ? undefined : Boolean(isActiveTab)}
        className={`tab-btn ${isFilterTab ? 'rounded-full galssmorhism' : 'rounded-4'}`}
    >
        <img
            src={tab.icon}
            alt=""
            className={`${isFilterTab ? 'w-2/3 h-2/3' : 'w-/11/12 h-11/12 object-contain'}`}
        />
    </button>
  )
}

export default Tab