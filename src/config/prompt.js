export const MAX_PROMPT_LENGTH = 1000

export function readGenerationPrompt(prompt) {
    if (typeof prompt !== 'string') return ''

    const trimmed = prompt.trim()
    if (!trimmed || trimmed.length > MAX_PROMPT_LENGTH) return ''

    return trimmed
}
