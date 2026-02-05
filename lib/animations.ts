import { Variants, Transition } from "motion/react";

export const ease = {
  premium: [0.22, 1, 0.36, 1] as const,
  expo: [0.77, 0, 0.175, 1] as const,
  smooth: [0.4, 0, 0.2, 1] as const,
  snappy: [0.25, 0.1, 0.25, 1] as const,
};

export const spring = {
  smooth: { type: "spring" as const, stiffness: 200, damping: 24 },
  snappy: { type: "spring" as const, stiffness: 400, damping: 25 },
  gentle: { type: "spring" as const, stiffness: 100, damping: 20 },
  bouncy: { type: "spring" as const, stiffness: 300, damping: 20 },
};

export const fadeUpBlur: Variants = {
  hidden: {
    opacity: 0,
    y: 30,
    filter: "blur(10px)",
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.8,
      ease: ease.premium,
    },
  },
};

export const fadeUp: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: ease.premium,
    },
  },
};

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

export const staggerContainerFast: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.1,
    },
  },
};

export const staggerItemBlur: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
    filter: "blur(8px)",
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.5,
      ease: ease.premium,
    },
  },
};

export const staggerItem: Variants = {
  hidden: {
    opacity: 0,
    y: 15,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: ease.premium,
    },
  },
};

export const slideUp: Variants = {
  hidden: {
    y: "100%",
    opacity: 0,
  },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.7,
      ease: ease.expo,
    },
  },
};

export const scaleUp: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.9,
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.6,
      ease: ease.premium,
    },
  },
};

export const charContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.03,
      delayChildren: 0.1,
    },
  },
};

export const charItem: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
    filter: "blur(4px)",
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.4,
      ease: ease.snappy,
    },
  },
};

export const wordContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.15,
    },
  },
};

export const wordItem: Variants = {
  hidden: {
    opacity: 0,
    y: 15,
    filter: "blur(4px)",
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.5,
      ease: ease.premium,
    },
  },
};

export const viewport = {
  default: { once: false, amount: 0.5 },
  half: { once: false, amount: 0.6 },
  center: { once: false, amount: 0.7 },
  minimal: { once: false, amount: 0.3 },
};

export const transition = {
  fast: { duration: 0.3, ease: ease.snappy } as Transition,
  default: { duration: 0.6, ease: ease.premium } as Transition,
  slow: { duration: 0.8, ease: ease.premium } as Transition,
  dramatic: { duration: 1.2, ease: ease.expo } as Transition,
};

export const hoverScale = {
  scale: 1.05,
  transition: { type: "spring", stiffness: 400, damping: 20 },
};

export const hoverLift = {
  y: -5,
  transition: { type: "spring", stiffness: 400, damping: 20 },
};
