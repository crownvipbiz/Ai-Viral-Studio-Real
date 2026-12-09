import React, { memo, useMemo } from 'react';
import { motion, type Variants } from 'motion/react';

type RevealTag = 'h1' | 'h2' | 'h3' | 'p' | 'span';

interface WordRevealProps {
  as?: RevealTag;
  text: string;
  className?: string;
  mode?: 'heading' | 'paragraph';
  delay?: number;
  stagger?: number;
  duration?: number;
  totalDuration?: number;
  resetKey?: string;
}

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

const CONTAINER_VARIANTS: Variants = {
  hidden: {},
  visible: (custom: { stagger: number; delay: number }) => ({
    transition: {
      staggerChildren: custom.stagger,
      delayChildren: custom.delay,
    },
  }),
};

const WORD_VARIANTS: Variants = {
  hidden: {
    opacity: 0,
    y: 10,
  },
  visible: (duration: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration,
      ease: SMOOTH_EASE,
    },
  }),
};

const MOTION_TAGS = {
  h1: motion.h1,
  h2: motion.h2,
  h3: motion.h3,
  p: motion.p,
  span: motion.span,
} as const;

export const WordReveal: React.FC<WordRevealProps> = memo(
  ({
    as = 'p',
    text,
    className = '',
    mode = as === 'p' ? 'paragraph' : 'heading',
    delay = 0,
    stagger,
    duration,
    totalDuration,
    resetKey,
  }) => {
    const words = useMemo(
      () => text.trim().split(/\s+/).filter(Boolean),
      [text],
    );

    const targetTotal =
      totalDuration ?? (mode === 'heading' ? 2.3 : 2.5);
    const resolvedDuration =
      duration ?? Math.min(1.15, Math.max(0.9, targetTotal * 0.46));
    const resolvedStagger =
      stagger ??
      (words.length > 1
        ? Math.max(0.03, (targetTotal - resolvedDuration) / (words.length - 1))
        : 0);
    const MotionTag = MOTION_TAGS[as];

    return (
      <MotionTag
        key={resetKey ? `${resetKey}-${text}` : text}
        aria-label={text}
        className={className}
        variants={CONTAINER_VARIANTS}
        custom={{ stagger: resolvedStagger, delay }}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.06 }}
      >
        {words.map((word, idx) => (
          <React.Fragment key={`${idx}-${word}`}>
            <motion.span
              aria-hidden="true"
              variants={WORD_VARIANTS}
              custom={resolvedDuration}
              className="inline-block"
            >
              {word}
            </motion.span>
            {idx < words.length - 1 ? ' ' : null}
          </React.Fragment>
        ))}
      </MotionTag>
    );
  },
);

WordReveal.displayName = 'WordReveal';
