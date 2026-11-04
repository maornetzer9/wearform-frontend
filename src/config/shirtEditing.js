export const defaultShirtEditing = {
    color: '#EFBD48',
    isLogoTexture: true,
    isFullTexture: false,
}

export function isApparelControlSelected(tabName, selection) {
    if (tabName === 'logoShirt') return selection.isLogoTexture
    if (tabName === 'stylishShirt') return selection.isFullTexture
    return false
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
