import CustomButton from './CustomButton'
import { MAX_PROMPT_LENGTH, readGenerationPrompt } from '../config/prompt'

const AIPicker = ({ prompt, setPrompt, generating, generatingMode, errorMessage, handleSubmit }) => {
    const canGenerate = Boolean(readGenerationPrompt(prompt))
    const isTooLong = prompt.trim().length > MAX_PROMPT_LENGTH
    const statusText = generating
        ? 'Generating your design...'
        : errorMessage || (isTooLong ? 'Use 1,000 characters or fewer.' : '')

    const handleKeyDown = (event) => {
        if (event.key !== 'Enter' || !generating) return
        event.preventDefault()
    }

    return (
        <div
            className="flex h-full min-h-0 flex-1 flex-col gap-3"
            aria-busy={generating || undefined}
            onKeyDown={handleKeyDown}
        >
            <textarea
                rows={5}
                value={prompt}
                placeholder="Ask AI..."
                disabled={generating}
                onChange={(event) => setPrompt(event.target.value)}
                className="aipicker-textarea disabled:cursor-not-allowed disabled:opacity-60"
                aria-label="Design prompt"
            />
            <p className="ai-picker-status text-xs leading-4 text-neutral-500" role="status" aria-live="polite">
                {statusText}
            </p>
            <div className="flex flex-nowrap gap-2">
                <CustomButton
                    type="outline"
                    title={generatingMode === 'logo' ? 'Generating...' : 'AI Logo'}
                    busy={generatingMode === 'logo'}
                    disabled={!canGenerate || generating}
                    customStyles="ai-generate-button text-xs"
                    handleClick={() => handleSubmit('logo')}
                />
                <CustomButton
                    type="filled"
                    title={generatingMode === 'full' ? 'Generating...' : 'AI Full'}
                    busy={generatingMode === 'full'}
                    disabled={!canGenerate || generating}
                    customStyles="ai-generate-button text-xs"
                    handleClick={() => handleSubmit('full')}
                />
            </div>
        </div>
    )
}

export default AIPicker
