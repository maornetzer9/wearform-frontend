import assert from 'node:assert/strict'
import test from 'node:test'

import {
    defaultShirtEditing,
    isApparelControlSelected,
    toggleApparelDecal,
} from './shirtEditing.js'

test('the shirt color control starts selected and the logo stays visible', () => {
    assert.equal(defaultShirtEditing.color, '#EFBD48')
    assert.equal(isApparelControlSelected('logoShirt', defaultShirtEditing), true)
    assert.equal(isApparelControlSelected('stylishShirt', defaultShirtEditing), false)
    assert.equal(defaultShirtEditing.isLogoTexture, true)
    assert.equal(defaultShirtEditing.isFullTexture, false)
})

test('logo and full-print toggles stay independent of each other and the color', () => {
    const withoutLogo = toggleApparelDecal(defaultShirtEditing, 'logoShirt')
    assert.equal(withoutLogo.isLogoTexture, false)
    assert.equal(withoutLogo.isFullTexture, false)

    const withFullPrint = toggleApparelDecal(defaultShirtEditing, 'stylishShirt')
    assert.equal(withFullPrint.isLogoTexture, true)
    assert.equal(withFullPrint.isFullTexture, true)

    const unchanged = toggleApparelDecal(defaultShirtEditing, 'color')
    assert.deepEqual(unchanged, {
        isLogoTexture: true,
        isFullTexture: false,
    })
    assert.equal(defaultShirtEditing.color, '#EFBD48')
})
