export const defaultShirtEditing = {
    color: '#EFBD48',
    isLogoTexture: true,
    isFullTexture: true,
}

export function isApparelControlSelected(tabName, selection) {
    if (tabName === 'logoShirt') return selection.isLogoTexture
    if (tabName === 'stylishShirt') return selection.isFullTexture
    return false
}

export const shirtColorLockMessage = "Logo colors can't be edited. Select the shirt to change its color."

export function isShirtColorEditingEnabled(selection) {
    return selection.isFullTexture
}

export function shirtColorAfterEdit(selection, nextColor) {
    if (!isShirtColorEditingEnabled(selection)) return selection.color
    return nextColor
}

export function toggleApparelDecal(selection, tabName) {
    if (tabName === 'logoShirt') {
        return {
            isLogoTexture: !selection.isLogoTexture,
            isFullTexture: selection.isFullTexture,
        }
    }

    if (tabName === 'stylishShirt') {
        return {
            isLogoTexture: selection.isLogoTexture,
            isFullTexture: !selection.isFullTexture,
        }
    }

    return {
        isLogoTexture: selection.isLogoTexture,
        isFullTexture: selection.isFullTexture,
    }
}
