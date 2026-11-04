export const transition = { type: "spring", duration: 0.8 };

export const slideAnimation = (direction) => {
  return {
    initial: {
      x: direction === "left" ? -100 : direction === "right" ? 100 : 0,
      y: direction === "up" ? 100 : direction === "down" ? -100 : 0,
      opacity: 0,
      transition: { ...transition, delay: 0.5 },
    },
    animate: {
      x: 0,
      y: 0,
      opacity: 1,
      transition: { ...transition, delay: 0 },
    },
    exit: {
      x: direction === "left" ? -100 : direction === "right" ? 100 : 0,
      y: direction === "up" ? 100 : direction === "down" ? -100 : 0,
      transition: { ...transition, delay: 0 },
    },
  };
};

export const fadeAnimation = {
  initial: {
    opacity: 0,
    transition: { ...transition, delay: 0.5 },
  },
  animate: {
    opacity: 1,
    transition: { ...transition, delay: 0 },
  },
  exit: {
    opacity: 0,
    transition: { ...transition, delay: 0 },
  },
};

export const introEase = [0.22, 1, 0.36, 1]
export const introStagger = 0.08
export const introDelay = 0.05
export const introStepDuration = 0.45
export const introTravel = 10
export const introSequenceDuration = introDelay + introStagger * 4 + introStepDuration

// The shirt uses the same ease and travel as the copy, across the whole sequence.
export const introShirtTransition = {
    delay: introDelay,
    duration: introSequenceDuration - introDelay,
    ease: introEase,
}

const introStepTransition = { duration: introStepDuration, ease: introEase }

export const introSequence = {
  hidden: {},
  show: {
    transition: { staggerChildren: introStagger, delayChildren: introDelay },
  },
}

export const introGroup = {
  hidden: {},
  show: {
    transition: { staggerChildren: introStagger },
  },
}

export const introStep = {
  hidden: { opacity: 0, y: introTravel },
  show: { opacity: 1, y: 0, transition: introStepTransition },
}

const editorPanelTransition = { duration: 0.25, ease: [0.22, 1, 0.36, 1] };

export const editorPanelAnimation = {
  initial: { opacity: 0, x: -12, scale: 0.96 },
  animate: { opacity: 1, x: 0, scale: 1 },
  exit: { opacity: 0, x: -12, scale: 0.96 },
  transition: editorPanelTransition,
};
