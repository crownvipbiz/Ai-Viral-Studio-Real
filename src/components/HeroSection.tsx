import React, { memo, useMemo } from 'react';
import { motion } from 'motion/react';
import { Language, TranslationContent } from '../data/translations';
import { HeroVideoPlayer } from './HeroVideoPlayer';

interface HeroSectionProps {
  language: Language;
  t: TranslationContent;
  isVideoUnlocked?: boolean;
}

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

const splitWords = (text: string): string[] => text.trim().split(/\s+/).filter(Boolean);

export const HeroSection: React.FC<HeroSectionProps> = memo(({ language, t, isVideoUnlocked = true }) => {
  const { prefixWords, highlightWords, suffixWords } = useMemo(
    () => ({
      prefixWords: splitWords(t.hero.headlinePrefix),
      highlightWords: splitWords(t.hero.headlineHighlight),
      suffixWords: splitWords(t.hero.headlineSuffix),
    }),
    [t.hero.headlinePrefix, t.hero.headlineHighlight, t.hero.headlineSuffix],
  );

  const prefixCount = prefixWords.length;
  const highlightCount = highlightWords.length;
  const totalWords = prefixCount + highlightCount + suffixWords.length;

  const wordDuration = 1.15;
  const staggerDelay = (3.0 - wordDuration) / Math.max(totalWords - 1, 1);

  return (
    <section
      id="top"
      className="relative border-b border-zinc-200 bg-white py-10 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-4xl">
          <h1
            key={language}
            aria-label={`${t.hero.headlinePrefix}${t.hero.headlineHighlight}${t.hero.headlineSuffix}`}
            className="max-w-3xl font-display text-[clamp(2rem,4.4vw,3.6rem)] font-extrabold leading-[1.16] tracking-tight text-zinc-800"
          >
            {prefixWords.map((word, idx) => (
              <React.Fragment key={`pre-${idx}`}>
                <motion.span
                  aria-hidden="true"
                  initial={{ opacity: 0, y: 14, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    duration: wordDuration,
                    delay: idx * staggerDelay,
                    ease: SMOOTH_EASE,
                  }}
                  className="inline-block will-change-transform"
                >
                  {word}
                </motion.span>{' '}
              </React.Fragment>
            ))}

            <span aria-hidden="true" className="inline">
              {highlightWords.map((word, idx) => {
                const order = prefixCount + idx;
                return (
                  <React.Fragment key={`hl-${idx}`}>
                    <motion.span
                      initial={{ opacity: 0, y: 14, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{
                        duration: wordDuration,
                        delay: order * staggerDelay,
                        ease: SMOOTH_EASE,
                      }}
                      className="inline-block will-change-transform"
                    >
                      <motion.span
                        animate={{
                          y: [0, -2.5, 0],
                          scale: [1, 1.022, 1],
                        }}
                        transition={{
                          duration: 4.2,
                          delay: 3.05 + idx * 0.14,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                        className="inline-block font-editorial italic font-bold viral-shimmer-text pl-[0.02em] pr-[0.08em] will-change-transform"
                      >
                        {word}
                      </motion.span>
                    </motion.span>{' '}
                  </React.Fragment>
                );
              })}
            </span>

            {suffixWords.map((word, idx) => {
              const order = prefixCount + highlightCount + idx;
              const isLast = idx === suffixWords.length - 1;
              return (
                <React.Fragment key={`suf-${idx}`}>
                  <motion.span
                    aria-hidden="true"
                    initial={{ opacity: 0, y: 14, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      duration: wordDuration,
                      delay: order * staggerDelay,
                      ease: SMOOTH_EASE,
                    }}
                    className="inline-block will-change-transform"
                  >
                    {word}
                  </motion.span>
                  {!isLast ? ' ' : null}
                </React.Fragment>
              );
            })}
          </h1>

          <HeroVideoPlayer language={language} isUnlocked={isVideoUnlocked} />
        </div>
      </div>
    </section>
  );
});

HeroSection.displayName = 'HeroSection';
