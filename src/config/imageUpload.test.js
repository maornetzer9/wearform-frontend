import assert from 'node:assert/strict'
import test from 'node:test'

import { defaultShirtEditing } from './shirtEditing.js'
import {
    createUploadSequence,
    decalAfterUpload,
    fileAfterInputChange,
    imageFileError,
    selectedUploadFile,
    uploadFileLabel,
    uploadMessages,
    uploadTextureSize,
} from './imageUpload.js'

const editing = {
    ...defaultShirtEditing,
    logoDecal: '/wearform-mark.png',
    fullDecal: 'blank',
}

const pngBytes = Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10, 1])
const jpegBytes = Uint8Array.from([255, 216, 255, 217])

test('a valid PNG upload replaces only the chest logo', () => {
    const file = new File([pngBytes], 'mark.png', { type: 'image/png' })
    assert.equal(imageFileError(file), '')
    const image = 'data:image/png;base64,logo'
    const next = decalAfterUpload(editing, 'logo', image)

    assert.equal(next.logoDecal, image)
    assert.equal(next.fullDecal, editing.fullDecal)
    assert.equal(next.isLogoTexture, true)
    assert.equal(next.isFullTexture, editing.isFullTexture)
    assert.equal(next.color, editing.color)
})

test('a valid JPEG upload replaces only the full-shirt design', () => {
    const file = new File([jpegBytes], 'print.jpg', { type: 'image/jpeg' })
    assert.equal(imageFileError(file), '')
    const image = 'data:image/jpeg;base64,full'
    const next = decalAfterUpload(editing, 'full', image)

    assert.equal(next.fullDecal, image)
    assert.equal(next.logoDecal, editing.logoDecal)
    assert.equal(next.isFullTexture, true)
    assert.equal(next.isLogoTexture, editing.isLogoTexture)
    assert.equal(next.color, '#EFBD48')
})

test('invalid, empty, and corrupt uploads keep the previous design', () => {
    const current = decalAfterUpload(editing, 'logo', 'data:image/png;base64,good')
    const text = new File(['hello'], 'notes.txt', { type: 'text/plain' })
    const empty = new File([], 'empty.png', { type: 'image/png' })
    const svg = new File(['<svg></svg>'], 'mark.svg', { type: 'image/svg+xml' })

    assert.equal(imageFileError(text), uploadMessages.unsupported)
    assert.equal(imageFileError(empty), uploadMessages.empty)
    assert.equal(imageFileError(svg), uploadMessages.unsupported)
    assert.equal(imageFileError(null), uploadMessages.missing)
    assert.equal(decalAfterUpload(current, 'logo', 'notes.txt'), current)
    assert.equal(decalAfterUpload(current, 'full', ''), current)
    assert.equal(current.color, editing.color)
    assert.equal(current.logoDecal, 'data:image/png;base64,good')
})

test('a file selection is retained when the input later resets', () => {
    const current = new File([pngBytes], 'mark.png', { type: 'image/png' })
    const selected = fileAfterInputChange(null, { 0: current, length: 1 })
    const afterReset = fileAfterInputChange(selected, { length: 0 })
    const repeated = new File([pngBytes], 'mark.png', { type: 'image/png' })
    const afterRepeat = fileAfterInputChange(afterReset, { 0: repeated, length: 1 })

    assert.equal(selected, current)
    assert.equal(afterReset, current)
    assert.equal(uploadFileLabel(afterReset), 'mark.png')
    assert.equal(afterRepeat, repeated)
    assert.notEqual(afterRepeat, current)
    assert.equal(fileAfterInputChange(current, undefined), current)
})

test('an invalid file is rejected and an input reset keeps that selection', () => {
    const retained = new File([pngBytes], 'mark.png', { type: 'image/png' })
    const text = new File(['hello'], 'notes.txt', { type: 'text/plain' })
    const afterText = fileAfterInputChange(retained, { 0: text, length: 1 })
    const afterEmpty = fileAfterInputChange(afterText, { length: 0 })

    assert.equal(uploadFileLabel(afterText), 'notes.txt')
    assert.equal(imageFileError(afterText), uploadMessages.unsupported)
    assert.equal(afterEmpty, text)
    assert.equal(imageFileError(new File([], 'empty.png', { type: 'image/png' })), uploadMessages.empty)
})

test('an empty file selection does not crash the file label', () => {
    assert.equal(selectedUploadFile(undefined), null)
    assert.equal(selectedUploadFile({ 0: undefined, length: 0 }), null)
    assert.equal(uploadFileLabel(undefined), 'No file selected')
    assert.equal(uploadFileLabel(null), 'No file selected')
    assert.equal(uploadFileLabel(new File([pngBytes], 'mark.png', { type: 'image/png' })), 'mark.png')
})

test('only the latest of two rapid uploads is applied', () => {
    const uploads = createUploadSequence()
    const first = uploads.start()
    const second = uploads.start()
    const firstImage = decalAfterUpload(editing, 'logo', 'data:image/png;base64,first')
    const retained = uploads.isCurrent(first) ? firstImage : editing
    const latest = uploads.isCurrent(second)
        ? decalAfterUpload(retained, 'logo', 'data:image/png;base64,second')
        : retained

    assert.equal(uploads.isCurrent(first), false)
    assert.equal(latest.logoDecal, 'data:image/png;base64,second')
    assert.equal(latest.isFullTexture, editing.isFullTexture)
    assert.equal(latest.color, editing.color)
})

test('oversized uploads are scaled down without changing a small image', () => {
    assert.deepEqual(uploadTextureSize(800, 400), { width: 800, height: 400 })
    assert.deepEqual(uploadTextureSize(4000, 2000), { width: 2048, height: 1024 })
    assert.equal(uploadTextureSize(0, 200), null)
})
