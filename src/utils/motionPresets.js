export const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];
export const EASE_STROKE = [0.33, 1, 0.68, 1];

export const SPRING_SNAPPY = {
  type: 'spring',
  stiffness: 400,
  damping: 26,
  mass: 0.85,
};

export const SPRING_ENTRY = {
  type: 'spring',
  stiffness: 220,
  damping: 24,
  mass: 0.9,
};

export const SPRING_GENTLE = {
  type: 'spring',
  stiffness: 260,
  damping: 22,
};

export const pageContainerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

// Fixed entrance delays coordinate the larger page sections while keeping
// each section in normal document flow (so the layout never jumps).
export const entranceStageVariants = (delay = 0) => ({
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { ...SPRING_ENTRY, delay },
  },
});

export const headerEntryVariants = {
  hidden: { opacity: 0, y: -24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { ...SPRING_ENTRY, delay: 0.04 },
  },
};

export const logoPopVariants = {
  hidden: { opacity: 0, scale: 0.45, rotate: -18 },
  visible: {
    opacity: 1,
    scale: 1,
    rotate: 0,
    transition: {
      type: 'spring',
      stiffness: 260,
      damping: 20,
      delay: 0.1,
    },
  },
};

export const titleEntryVariants = {
  hidden: { opacity: 0, x: -16 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      ...SPRING_ENTRY,
      delay: 0.15,
    },
  },
};

export const panelEntryVariants = {
  hidden: { opacity: 0, y: 26, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: SPRING_ENTRY,
  },
};

export const cellEntryVariants = {
  hidden: { opacity: 0, scale: 0.72, y: 12 },
  visible: (index) => ({
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 280,
      damping: 22,
      delay: 0.5 + index * 0.04,
    },
  }),
};
