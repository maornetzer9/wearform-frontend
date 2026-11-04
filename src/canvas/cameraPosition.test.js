import assert from 'node:assert/strict'
import test from 'node:test'

import { shirtCameraPosition } from './cameraPosition.js'

test('wide screens keep the original intro and editor cameras', () => {
    assert.deepEqual(shirtCameraPosition(1280, 800, true), [-0.4, 0, 2])
    assert.deepEqual(shirtCameraPosition(1440, 900, true), [-0.4, 0, 2])
    assert.deepEqual(shirtCameraPosition(1920, 1080, true), [-0.4, 0, 2])
    assert.deepEqual(shirtCameraPosition(1440, 900, false), [0, 0, 2])
    assert.deepEqual(shirtCameraPosition(1280, 800, false), [0, 0, 2])
    assert.deepEqual(shirtCameraPosition(1920, 1080, false), [0, 0, 2])
})

test('a 1024 intro keeps the shirt clear of the description', () => {
    assert.deepEqual(shirtCameraPosition(1024, 768, true), [-0.17, 0.09, 2])
    assert.deepEqual(shirtCameraPosition(1024, 800, true), [-0.17, 0.09, 2])
    assert.deepEqual(shirtCameraPosition(800, 600, true), [-0.08, 0.09, 2])
})

test('narrow screens frame the shirt from the center', () => {
    const portrait = shirtCameraPosition(768, 1024, true)
    const mobile = shirtCameraPosition(390, 844, true)
    const editor = shirtCameraPosition(390, 844, false)

    assert.equal(portrait[0], 0)
    assert.equal(mobile[0], 0)
    assert.equal(editor[0], -0.16)
    assert.ok(mobile[1] > 0.25)
    assert.ok(portrait[2] > 2)
    assert.ok(mobile[2] > portrait[2])
})
