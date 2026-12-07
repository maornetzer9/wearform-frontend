export const uploadMessages = {
    missing: 'Please select an image file.',
    empty: 'The selected file is empty.',
    unsupported: 'Please choose a PNG, JPEG, or WebP image.',
    unreadable: 'Could not read the selected file.',
}

export function selectedUploadFile(fileList) {
    const file = fileList?.[0]
    return file instanceof Blob ? file : null
}

// An empty change is what a file-input reset emits. Keep the file already stored.
export function fileAfterInputChange(currentFile, fileList) {
    return selectedUploadFile(fileList) ?? currentFile ?? null
}

export function uploadFileLabel(file) {
    if (file instanceof Blob && file.name) return file.name
    return 'No file selected'
}

export function imageFileError(file) {
    if (!(file instanceof Blob)) return uploadMessages.missing
    if (file.size === 0) return uploadMessages.empty
    if (file.type && !file.type.startsWith('image/')) return uploadMessages.unsupported
    if (file.type === 'image/svg+xml') return uploadMessages.unsupported
    return ''
}

export function uploadTextureSize(width, height, maxSize = 2048) {
    const safeWidth = Number(width) || 0
    const safeHeight = Number(height) || 0
    if (safeWidth < 1 || safeHeight < 1) return null
    const largestSide = Math.max(safeWidth, safeHeight)
    if (largestSide <= maxSize) return { width: safeWidth, height: safeHeight }
    const scale = maxSize / largestSide
    return {
        width: Math.max(1, Math.round(safeWidth * scale)),
        height: Math.max(1, Math.round(safeHeight * scale)),
    }
}

export function loadUploadImage(source) {
    return new Promise((resolve, reject) => {
        if (typeof source !== 'string' || !source.startsWith('data:image/')) {
            reject(new Error(uploadMessages.unreadable))
            return
        }

        const image = new Image()
        image.onload = () => {
            const size = uploadTextureSize(image.naturalWidth, image.naturalHeight)
            const canvas = document.createElement('canvas')
            const context = size ? canvas.getContext('2d') : null
            if (!size || !context) {
                reject(new Error(uploadMessages.unreadable))
                return
            }

            canvas.width = size.width
            canvas.height = size.height
            context.drawImage(image, 0, 0, size.width, size.height)
            try {
                resolve(canvas.toDataURL('image/png'))
            } catch {
                reject(new Error(uploadMessages.unreadable))
            }
        }
        image.onerror = () => reject(new Error(uploadMessages.unreadable))
        image.src = source
    })
}

export function createUploadSequence() {
    let current = 0
    return {
        start() {
            current += 1
            return current
        },
        isCurrent(id) {
            return id === current
        },
    }
}

export function decalAfterUpload(selection, type, image) {
    if ((type !== 'logo' && type !== 'full') || typeof image !== 'string' || !image.startsWith('data:image/')) {
        return selection
    }

    if (type === 'logo') {
        return {
            ...selection,
            logoDecal: image,
            isLogoTexture: true,
        }
    }

    return {
        ...selection,
        fullDecal: image,
        isFullTexture: true,
    }
}
