import CustomButton from './CustomButton'

const AIPicker = ( {prompt, setPrompt, generatingImg, errorMessage, handleSubmit } ) => {


  return (
    <>
        <textarea 
            rows={5}
            value={prompt}
            placeholder='Ask AI...'
            onChange={(e) => setPrompt(e.target.value)}
            className='aipicker-textarea'
        />
        {errorMessage ? (
            <p className='text-xs text-gray-500'>{errorMessage}</p>
        ) : null}
        <div className='flex flex-wrap gap-3'>
            {generatingImg ? (
                <CustomButton
                    type='outline'
                    title='Asking AI...'
                    customStyles='text-xs'

                />
            ) : (
                <>
                    <CustomButton 
                        type='outline'
                        title='AI Logo'
                        customStyles='text-xs'
                        handleClick={() => handleSubmit('logo')}
                    />
                    <CustomButton 
                        type='filled'
                        title='AI Full'
                        customStyles='text-xs'
                        handleClick={() => handleSubmit('full')}
                    />
                </>
            ) }

        </div>
    </>
  )
}

export default AIPicker