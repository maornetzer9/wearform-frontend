import assert from 'node:assert/strict'
import test from 'node:test'

import { createGenerationFlight } from './generationFlight.js'
import { readGenerationPrompt } from './prompt.js'

test('a prompt is usable only after trimming and within the limit', () => {
    assert.equal(readGenerationPrompt(''), '')
    assert.equal(readGenerationPrompt('   '), '')
    assert.equal(readGenerationPrompt('  a red star  '), 'a red star')
    assert.equal(readGenerationPrompt('x'.repeat(1000)), 'x'.repeat(1000))
    assert.equal(readGenerationPrompt('x'.repeat(1001)), '')
    assert.equal(readGenerationPrompt(12), '')
})

test('only one generation can be in flight', () => {
    const flight = createGenerationFlight()

    const first = flight.begin('logo')
    const second = flight.begin('full')

    assert.equal(first > 0, true)
    assert.equal(second, 0)
    assert.equal(flight.active, true)
    assert.equal(flight.mode, 'logo')
    assert.equal(flight.finish(second), false)
    assert.equal(flight.active, true)
    assert.equal(flight.finish(first), true)
    assert.equal(flight.active, false)
})

test('a newer edit of the same decal drops the in-flight response', () => {
    const flight = createGenerationFlight()
    const requestId = flight.begin('logo')

    assert.equal(flight.abandon('full'), false)
    assert.equal(flight.matches(requestId), true)
    assert.equal(flight.abandon('logo'), true)
    assert.equal(flight.matches(requestId), false)
    assert.equal(flight.finish(requestId), false)
    assert.equal(flight.active, false)
    assert.equal(flight.begin('full') > 0, true)
})
