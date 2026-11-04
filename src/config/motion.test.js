import assert from 'node:assert/strict'
import test from 'node:test'

import {
    introDelay,
    introSequenceDuration,
    introShirtTransition,
    introStagger,
    introStep,
    introStepDuration,
    introTravel,
} from './motion.js'

test('the intro entrance stays within the premium timing', () => {
    assert.equal(introSequenceDuration, introDelay + introStagger * 4 + introStepDuration)
    assert.ok(introSequenceDuration >= 0.8)
    assert.ok(introSequenceDuration <= 1)
    assert.ok(introTravel >= 8 && introTravel <= 12)
    assert.equal(introStep.hidden.y, introTravel)
    assert.equal(introStep.hidden.x, undefined)
    assert.equal(introStep.show.y, 0)
    assert.equal(introStep.show.opacity, 1)
    assert.equal(introShirtTransition.delay + introShirtTransition.duration, introSequenceDuration)
    assert.equal(introShirtTransition.delay, introDelay)
})
