export function closeEditorPanel(panel) {
    if (!panel.tab) return panel
    return { tab: '', version: panel.version }
}

// AnimatePresence mode="wait" never finishes an exit if that same key is
// opened again before the animation ends. A new version keeps each open unique.
export function selectEditorTab(panel, clickedTab) {
    if (panel.tab === clickedTab) return closeEditorPanel(panel)
    return { tab: clickedTab, version: panel.version + 1 }
}

export function editorPanelKey(panel) {
    if (!panel.tab) return ''
    return `${panel.tab}:${panel.version}`
}
