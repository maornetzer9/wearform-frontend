import assert from 'node:assert/strict'
import test from 'node:test'

import {
    defaultShirtEditing,
    isApparelControlSelected,
    toggleApparelDecal,
} from './shirtEditing.js'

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
