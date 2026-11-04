import assert from 'node:assert/strict'
import test from 'node:test'

import { closeEditorPanel, editorPanelKey, selectEditorTab } from './editorPanel.js'

const closedPanel = { tab: '', version: 0 }

function play(clicks) {
    const keys = []
    const panel = clicks.reduce((current, clickedTab) => {
        const next = selectEditorTab(current, clickedTab)
        const key = editorPanelKey(next)
        if (key) keys.push(key)
        return next
    }, closedPanel)

    return { panel, keys }
}

test('clicking the open tab closes it', () => {
    const open = selectEditorTab(closedPanel, 'aipicker')
    const closed = selectEditorTab(open, 'aipicker')

    assert.equal(closed.tab, '')
    assert.equal(editorPanelKey(closed), '')
    assert.equal(closed.version, open.version)
})

test('reopening a tab during its close uses a new key', () => {
    const first = selectEditorTab(closedPanel, 'aipicker')
    const closed = selectEditorTab(first, 'aipicker')
    const reopened = selectEditorTab(closed, 'aipicker')

    assert.equal(reopened.tab, 'aipicker')
    assert.notEqual(editorPanelKey(reopened), editorPanelKey(first))
})

test('switching tabs selects that panel and replaces the key', () => {
    const color = selectEditorTab(closedPanel, 'colorpicker')
    const file = selectEditorTab(color, 'filepicker')
    const ai = selectEditorTab(file, 'aipicker')

    assert.equal(ai.tab, 'aipicker')
    assert.deepEqual(
        [color, file, ai].map(editorPanelKey),
        ['colorpicker:1', 'filepicker:2', 'aipicker:3'],
    )
})

test('rapid open, close, and switch clicks keep the last panel and unique keys', () => {
    const { panel, keys } = play([
        'aipicker',
        'aipicker',
        'aipicker',
        'colorpicker',
        'filepicker',
        'aipicker',
        'aipicker',
    ])

    assert.equal(panel.tab, '')
    assert.deepEqual(keys, [
        'aipicker:1',
        'aipicker:2',
        'colorpicker:3',
        'filepicker:4',
        'aipicker:5',
    ])
    assert.equal(new Set(keys).size, keys.length)
})

test('closing a panel that is already closed does not start a new one', () => {
    assert.equal(closeEditorPanel(closedPanel), closedPanel)
})
