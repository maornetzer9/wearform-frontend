import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, MotionConfig, useIsPresent, useReducedMotion } from 'framer-motion'
import { useSnapshot } from 'valtio'

import config from '../config/config';
import state from '../store'

import { reader } from '../config/helpers';
import { EditorTabs, FilterTabs, DecalTypes } from '../config/constants'
import { editorPanelAnimation, fadeAnimation, slideAnimation } from '../config/motion'
import { AIPicker, ColorPicker, FilePicker, CustomButton, Tab } from '../components'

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

    const [ file, setFile ] = useState('')
    const [ prompt, setPrompt ] = useState('')
    const [ generatingImg, setGeneratingImg ] = useState(false)
    const [ aiError, setAiError ] = useState('')
    const [ activeEditorTab, setActiveEditorTab ] = useState("")
    const [ activeFilterTab, setActiveFilterTab ] = useState({logoShirt: true, stylishShirt: false});
    const editorRef = useRef(null);
    const panelVisibleRef = useRef(false);
    const leaveAfterPanelRef = useRef(false);
    const backendUrl = import.meta.env.DEV
        ? config.development.backendUrl
        : config.production.backendUrl

    const handleEditorTab = (tabName) => {
        setActiveEditorTab((currentTab) => (currentTab === tabName ? "" : tabName));
    }

    useEffect(() => {
        if (snap.intro) setActiveEditorTab("");
    }, [snap.intro]);

    useEffect(() => {
        if (!activeEditorTab) return undefined;

        const handlePointerDown = (event) => {
            if (editorRef.current?.contains(event.target)) return;
            setActiveEditorTab("");
        };

        const handleKeyDown = (event) => {
            if (event.key !== "Escape") return;
            setActiveEditorTab("");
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
            setActiveEditorTab("")
            return
        }

        state.intro = true
    }

    const renderEditorPanel = () => {
        switch (activeEditorTab) {
            case "colorpicker":
                return <ColorPicker />
            case "filepicker":
                return (
                    <FilePicker
                        file={file}
                        setFile={setFile}
                        readFile={readFile}
                    />
                )
            case "aipicker":
                return (
                    <AIPicker
                        prompt={prompt}
                        setPrompt={setPrompt}
                        generatingImg={generatingImg}
                        errorMessage={aiError}
                        handleSubmit={handleSubmit}
                    />
                )
            default:
                return null
        }
    }

    const handleSubmit = async (type)=> {
        if(!prompt.trim()) return alert('Please enter prompt');

        setAiError('');

        if (!backendUrl) {
            setAiError('Image generation is unavailable right now.');
            return;
        }

        setGeneratingImg(true);

        try
        {
            const method = 'POST'
            const headers = {"Content-Type":'application/json'};
            const body = JSON.stringify({ prompt, mode: type });

            const response = await fetch(backendUrl , { method, headers, body });
            const responseResult = await response.json().catch(() => ({}));

            if (response.status === 503) {
                setAiError('Image generation is unavailable right now.');
                return;
            }

            if (response.status === 429) {
                setAiError('Too many requests. Please wait and try again.');
                return;
            }

            if (!response.ok || !responseResult.image) {
                setAiError('Image generation failed. Please try again.');
                return;
            }

            const mediaType = responseResult.mediaType === 'image/jpeg' ? 'image/jpeg' : 'image/png';
            handleDecals(type, `data:${mediaType};base64,${responseResult.image}`);
            setActiveEditorTab("");
        }
        catch
        {
            console.error('Image request failed');
            setAiError('Image generation failed. Please try again.');
        }
        finally
        {
            setGeneratingImg(false);
        }
    }

    const handleDecals = (type, result) => {
        const decalType = DecalTypes[type];

        state[decalType.stateProperty] = result;
        if(!activeFilterTab[decalType.filterTab])
        {
            handleActiveFilterTab(decalType.filterTab)
        }
    }


    const handleActiveFilterTab = (tabName) => {
        switch(tabName)
        {
            case "logoShirt"    : state.isLogoTexture = !activeFilterTab[tabName];
            break;
            case "stylishShirt" : state.isFullTexture = !activeFilterTab[tabName];
            break;
            default: 
            state.isLogoTexture = true; 
            state.isFullTexture = false; 
        }

        //  after setting the state, activeFilterTab is updated
        setActiveFilterTab((prevState) => {
            return {
                ...prevState,
                [tabName]: !prevState[tabName]
            }
        })
    }

    const readFile = (type) => {
        if (!(file instanceof Blob)) {
            alert('Please select an image file.');
            return;
        }

        reader(file)
        .then((result) => {
            handleDecals(type, result);
            setActiveEditorTab("")
        })
        .catch(() => {
            alert('Could not read the selected file.');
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
                                            key={activeEditorTab}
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
                                    isActiveTab={activeFilterTab[tab.name]}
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