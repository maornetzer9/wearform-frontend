import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useSnapshot } from 'valtio';
import state from '../store';
import CustomButton from '../components/CustomButton.jsx';
import { introEase, introGroup, introSequence, introStep } from '../config/motion';

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

const Home = () => {

    const snap = useSnapshot(state);
    const reduceMotion = useReducedMotion() || reducedMotionQuery.matches;
    const step = reduceMotion ? undefined : introStep
    const group = reduceMotion ? undefined : introGroup
    const sequence = reduceMotion
        ? { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0 } } }
        : introSequence

  return (
    <AnimatePresence>
        {snap.intro && (
            <motion.section
                className="home"
                aria-label="WEARFORM"
                initial="hidden"
                animate={snap.studioReady ? 'show' : 'hidden'}
                exit={{ opacity: 0, transition: { duration: reduceMotion ? 0.01 : 0.4, ease: introEase } }}
                variants={sequence}
            >
                <motion.header variants={step}>
                    <p className="brand-kicker">AI-Powered 3D Apparel Studio</p>
                </motion.header>

                <motion.div className="home-content" variants={group}>
                    <motion.h1 className="brand-wordmark" aria-label="WEARFORM" variants={step}>
                        WEAR<span>FORM</span>
                    </motion.h1>

                    <motion.div className="brand-copy" variants={group}>
                        <motion.p className="brand-tagline" variants={step}>Imagine It. Wear It.</motion.p>
                        <motion.p className="brand-description" variants={step}>
                            Design your own apparel with AI-powered creativity and real-time 3D customization.
                            <strong> From your first idea to your final design.</strong>
                        </motion.p>
                        <motion.div className="w-fit" variants={step}>
                            <CustomButton
                                type="filled"
                                title="Start Designing →"
                                handleClick={() => state.intro = false}
                                customStyles="brand-cta w-fit px-6 py-3 text-sm font-semibold tracking-wide"
                            />
                        </motion.div>
                    </motion.div>
                </motion.div>
            </motion.section>
        )}
    </AnimatePresence>
  )
}

export default Home
