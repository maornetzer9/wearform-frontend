import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, MotionConfig, useIsPresent, useReducedMotion } from 'framer-motion'
import { useSnapshot } from 'valtio'

import config from '../config/config';
import state from '../store'

import { reader } from '../config/helpers';
import {
    createUploadSequence,
    decalAfterUpload,
    fileAfterInputChange,
    imageFileError,
    loadUploadImage,
    selectedUploadFile,
    uploadMessages,
} from '../config/imageUpload';
import { closeEditorPanel, editorPanelKey, selectEditorTab } from '../config/editorPanel';
import { createGenerationFlight } from '../config/generationFlight';
import { readGenerationPrompt } from '../config/prompt';
import { EditorTabs, FilterTabs } from '../config/constants'
import { isApparelControlSelected, toggleApparelDecal } from '../config/shirtEditing'
import { editorPanelAnimation, fadeAnimation, slideAnimation } from '../config/motion'
import { AIPicker, FilePicker, CustomButton, Tab } from '../components'

const ColorPicker = lazy(() => import('../components/ColorPicker'))

const editorPanelClassName = {
    colorpicker: 'absolute left-full ml-3 origin-left',
    filepicker: 'filepicker-container origin-left',
    aipicker: 'aipicker-container origin-left',
}

const reducedPanelAnimation = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
}

const EditorPanel = ({ className, children, panelName, panelVisibleRef }) => {
    const isPresent = useIsPresent()
    const prefersReducedMotion = useReducedMotion()

    useEffect(() => {
        panelVisibleRef.current = true
    }, [panelVisibleRef])

    return (
        <motion.div
            {...(prefersReducedMotion ? reducedPanelAnimation : editorPanelAnimation)}
            className={className}
            data-editor-panel={panelName}
            aria-hidden={isPresent ? undefined : true}
            style={{ pointerEvents: 'auto' }}
            onPointerDown={(event) => {
                if (!isPresent) event.stopPropagation()
            }}
        >
            {!isPresent && (
                <div
                    className="absolute inset-0 z-10"
                    onPointerDown={(event) => event.stopPropagation()}
                />
            )}
            <div style={{ display: 'contents', pointerEvents: isPresent ? 'auto' : 'none' }}>
                {children}
            </div>
        </motion.div>
    )
}

const Customizer = () => {

    const snap = useSnapshot(state)

    const [ file, setFile ] = useState(null)
    const [ uploadError, setUploadError ] = useState('')
    const [ prompt, setPrompt ] = useState('')
    const [ generatingImg, setGeneratingImg ] = useState(false)
    const [ generatingMode, setGeneratingMode ] = useState('')
    const [ aiError, setAiError ] = useState('')
    const [ editorPanel, setEditorPanel ] = useState({ tab: '', version: 0 })
    const activeEditorTab = editorPanel.tab
    const editorRef = useRef(null);
    const panelVisibleRef = useRef(false);
    const leaveAfterPanelRef = useRef(false);
    const flightRef = useRef(createGenerationFlight());
    const uploadSequenceRef = useRef(createUploadSequence());
    const mountedRef = useRef(true);
    const backendUrl = import.meta.env.DEV
        ? config.development.backendUrl
        : config.production.backendUrl

    const handleEditorTab = (tabName) => {
        setEditorPanel((current) => selectEditorTab(current, tabName))
    }

    const closeEditorTab = () => {
        setEditorPanel((current) => closeEditorPanel(current))
    }

    useEffect(() => {
        mountedRef.current = true
        return () => {
            mountedRef.current = false
        }
    }, []);

    useEffect(() => {
        if (snap.intro) setEditorPanel((current) => closeEditorPanel(current))
    }, [snap.intro]);

    useEffect(() => {
        const preloadColorPicker = () => {
            import('../components/ColorPicker')
        }
        if (typeof window.requestIdleCallback === 'function') {
            const idleId = window.requestIdleCallback(preloadColorPicker)
            return () => window.cancelIdleCallback(idleId)
        }
        const timeoutId = window.setTimeout(preloadColorPicker, 400)
        return () => window.clearTimeout(timeoutId)
    }, []);

    useEffect(() => {
        if (!activeEditorTab) return undefined;

        const handlePointerDown = (event) => {
            if (editorRef.current?.contains(event.target)) return;
            setEditorPanel((current) => closeEditorPanel(current));
        };

        const handleKeyDown = (event) => {
            if (event.key !== "Escape") return;
            setEditorPanel((current) => closeEditorPanel(current));
        };

        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [activeEditorTab]);

    const handlePanelExitComplete = () => {
        panelVisibleRef.current = false

        if (!leaveAfterPanelRef.current) return

        leaveAfterPanelRef.current = false
        state.intro = true
    }

    const handleGoBack = () => {
        if (activeEditorTab || panelVisibleRef.current) {
            leaveAfterPanelRef.current = true
            closeEditorTab()
            return
        }

        state.intro = true
    }

    const renderEditorPanel = () => {
        switch (activeEditorTab) {
            case "colorpicker":
                return (
                    <Suspense fallback={<div className="color-picker-fallback glassmorphism" role="status" aria-live="polite" aria-label="Loading color picker" />}>
                        <ColorPicker />
                    </Suspense>
                )
            case "filepicker":
                return (
                    <FilePicker
                        file={file}
                        error={uploadError}
                        onFileChange={onFileChange}
                        readFile={readFile}
                    />
                )
            case "aipicker":
                return (
                    <AIPicker
                        prompt={prompt}
                        setPrompt={setPrompt}
                        generating={generatingImg}
                        generatingMode={generatingMode}
                        errorMessage={aiError}
                        handleSubmit={handleSubmit}
                    />
                )
            default:
                return null
        }
    }

    const stopGenerationUi = () => {
        if (!mountedRef.current) return
        setGeneratingImg(false)
        setGeneratingMode('')
    }

    const handleSubmit = async (type) => {
        const flight = flightRef.current
        if (flight.active) return

        const submittedPrompt = readGenerationPrompt(prompt)
        if (!submittedPrompt || (type !== 'logo' && type !== 'full')) return

        if (!backendUrl) {
            setAiError('Image generation is unavailable right now.')
            return
        }

        const requestId = flight.begin(type)
        if (!requestId) return

        setGeneratingMode(type)
        setGeneratingImg(true)
        setAiError('')

        try {
            const response = await fetch(backendUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt: submittedPrompt, mode: type }),
            })
            const responseResult = await response.json().catch(() => ({}))

            if (!flight.matches(requestId)) return

            const failureMessage = response.status === 503
                ? 'Image generation is unavailable right now.'
                : response.status === 429
                    ? 'Too many requests. Please wait and try again.'
                    : (!response.ok || !responseResult.image)
                        ? 'Image generation failed. Please try again.'
                        : ''

            if (failureMessage) {
                if (mountedRef.current) setAiError(failureMessage)
                return
            }

            const mediaType = responseResult.mediaType === 'image/jpeg' ? 'image/jpeg' : 'image/png'
            handleDecals(type, `data:${mediaType};base64,${responseResult.image}`)
            if (!mountedRef.current) return
            setPrompt('')
            setAiError('')
            closeEditorTab()
        } catch {
            if (flight.matches(requestId) && mountedRef.current) {
                setAiError('Image generation failed. Please try again.')
            }
        } finally {
            if (flight.finish(requestId)) stopGenerationUi()
        }
    }

    const handleDecals = (type, result) => {
        const next = decalAfterUpload({
            color: state.color,
            isLogoTexture: state.isLogoTexture,
            isFullTexture: state.isFullTexture,
            logoDecal: state.logoDecal,
            fullDecal: state.fullDecal,
        }, type, result)
        if (next === state) return

        state.logoDecal = next.logoDecal
        state.fullDecal = next.fullDecal
        state.isLogoTexture = next.isLogoTexture
        state.isFullTexture = next.isFullTexture
    }

    const onFileChange = (event) => {
        const input = event.currentTarget
        const nextFile = selectedUploadFile(input.files)
        if (!nextFile) return

        setFile(fileAfterInputChange(file, input.files))
        setUploadError('')
        input.value = ''
    }


    const handleActiveFilterTab = (tabName) => {
        const next = toggleApparelDecal(state, tabName)
        state.isLogoTexture = next.isLogoTexture
        state.isFullTexture = next.isFullTexture
    }

    const readFile = (type) => {
        const requestId = uploadSequenceRef.current.start()
        const selected = file
        const validationError = imageFileError(selected)
        if (validationError) {
            setUploadError(validationError)
            return
        }

        setUploadError('')
        reader(selected)
        .then((result) => loadUploadImage(result))
        .then((result) => {
            if (!mountedRef.current || !uploadSequenceRef.current.isCurrent(requestId)) return
            if (flightRef.current.abandon(type)) stopGenerationUi()
            handleDecals(type, result);
            closeEditorTab()
        })
        .catch(() => {
            if (!mountedRef.current || !uploadSequenceRef.current.isCurrent(requestId)) return
            setUploadError(uploadMessages.unreadable)
        })
    }


  return (
    <AnimatePresence>
        {!snap.intro && (
            <>
                <motion.div 
                    key="custom"
                    {...slideAnimation('left')}
                    className='absolute top-0 left-0 z-10'
                >
                    <div className='flex items-center min-h-screen'>
                        <div ref={editorRef} className='editortabs-container tabs'>
                            {EditorTabs.map((tab) => {
                                return (
                                    <Tab
                                        key={tab.name}
                                        tab={tab}
                                        isActiveTab={activeEditorTab === tab.name}
                                        handleClick={() => handleEditorTab(tab.name)}
                                    />
                                ) 
                            })}

                            <MotionConfig reducedMotion="user">
                                <AnimatePresence
                                    mode="wait"
                                    initial={false}
                                    onExitComplete={handlePanelExitComplete}
                                >
                                    {activeEditorTab && (
                                        <EditorPanel
                                            key={editorPanelKey(editorPanel)}
                                            className={editorPanelClassName[activeEditorTab]}
                                            panelName={activeEditorTab}
                                            panelVisibleRef={panelVisibleRef}
                                        >
                                            {renderEditorPanel()}
                                        </EditorPanel>
                                    )}
                                </AnimatePresence>
                            </MotionConfig>
                        </div>
                    </div>
                </motion.div>

                <motion.div 
                    {...fadeAnimation}
                    className='absolute z-10 top-5 right-5' 
                >
                    <CustomButton
                        type="filled"
                        title="Go Back"
                        handleClick={handleGoBack}
                        customStyles="w-fit px-4 py-2.5 font-bold text-sm"
                    />
                </motion.div>
                        
                <motion.div 
                    {...slideAnimation('up')}
                    className='filtertabs-container' 
                >
                    {FilterTabs.map((tab) => {
                            return (
                                <Tab
                                    key={tab.name}
                                    tab={tab}
                                    isFilterTab
                                    isActiveTab={isApparelControlSelected(tab.name, snap)}
                                    handleClick={() => handleActiveFilterTab(tab.name)}
                                />
                            ) 
                        })}
                </motion.div>
            </>
        )}
    </AnimatePresence>
  )
}

export default Customizer