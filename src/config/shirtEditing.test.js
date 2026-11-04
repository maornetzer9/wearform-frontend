import assert from 'node:assert/strict'
import test from 'node:test'

import {
    defaultShirtEditing,
    isApparelControlSelected,
    isShirtColorEditingEnabled,
    shirtColorAfterEdit,
    shirtColorLockMessage,
    toggleApparelDecal,
} from './shirtEditing.js'

const withToggle = (selection, tabName) => ({
    ...selection,
    ...toggleApparelDecal(selection, tabName),
})

test('both shirt controls start selected without a full-shirt image', () => {
    assert.equal(defaultShirtEditing.color, '#EFBD48')
    assert.equal(isApparelControlSelected('logoShirt', defaultShirtEditing), true)
    assert.equal(isApparelControlSelected('stylishShirt', defaultShirtEditing), true)
    assert.equal(defaultShirtEditing.isLogoTexture, true)
    assert.equal(defaultShirtEditing.isFullTexture, true)
})

test('logo and full-print toggles stay independent of each other and the color', () => {
    const withoutLogo = toggleApparelDecal(defaultShirtEditing, 'logoShirt')
    assert.equal(withoutLogo.isLogoTexture, false)
    assert.equal(withoutLogo.isFullTexture, true)

    const withoutFullPrint = toggleApparelDecal(defaultShirtEditing, 'stylishShirt')
    assert.equal(withoutFullPrint.isLogoTexture, true)
    assert.equal(withoutFullPrint.isFullTexture, false)

    const unchanged = toggleApparelDecal(defaultShirtEditing, 'color')
    assert.deepEqual(unchanged, {
        isLogoTexture: true,
        isFullTexture: true,
    })
    assert.equal(defaultShirtEditing.color, '#EFBD48')
})

test('shirt color changes only while the shirt control is selected', () => {
    assert.equal(isShirtColorEditingEnabled(defaultShirtEditing), true)
    assert.equal(shirtColorAfterEdit(defaultShirtEditing, '#4A90E2'), '#4A90E2')

    const colored = { ...defaultShirtEditing, color: '#4A90E2' }
    const deselected = withToggle(colored, 'stylishShirt')
    assert.equal(deselected.color, '#4A90E2')
    assert.equal(isShirtColorEditingEnabled(deselected), false)
    assert.equal(shirtColorAfterEdit(deselected, '#417505'), '#4A90E2')

    const reselected = withToggle(deselected, 'stylishShirt')
    assert.equal(reselected.color, '#4A90E2')
    assert.equal(isShirtColorEditingEnabled(reselected), true)
    assert.equal(shirtColorAfterEdit(reselected, '#417505'), '#417505')
})

test('a locked shirt explains that its color cannot be edited', () => {
    assert.equal(
        shirtColorLockMessage,
        "Logo colors can't be edited. Select the shirt to change its color.",
    )
    assert.equal(isShirtColorEditingEnabled(defaultShirtEditing), true)
    assert.equal(isShirtColorEditingEnabled({ ...defaultShirtEditing, isFullTexture: false }), false)
})

test('logo toggles stay independent of shirt color editing', () => {
    const colored = { ...defaultShirtEditing, color: '#4A90E2' }
    const withoutLogo = withToggle(colored, 'logoShirt')

    assert.equal(withoutLogo.color, '#4A90E2')
    assert.equal(withoutLogo.isLogoTexture, false)
    assert.equal(withoutLogo.isFullTexture, true)
    assert.equal(shirtColorAfterEdit(withoutLogo, '#417505'), '#417505')

    const restored = withToggle({ ...withoutLogo, color: '#417505' }, 'logoShirt')
    assert.equal(restored.color, '#417505')
    assert.equal(restored.isLogoTexture, true)
    assert.equal(isShirtColorEditingEnabled(restored), true)
})
