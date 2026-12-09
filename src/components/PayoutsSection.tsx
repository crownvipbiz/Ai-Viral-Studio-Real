import React, { memo, useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Maximize2, X } from 'lucide-react';
import { PAYOUT_SCREENSHOTS, PayoutItem } from '../data/courseData';
import { Language, TranslationContent } from '../data/translations';
import { WordReveal } from './WordReveal';

interface PayoutsSectionProps {
  language: Language;
  t: TranslationContent;
}

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

export const PayoutsSection: React.FC<PayoutsSectionProps> = memo(({ language, t }) => {
  const [selectedPayout, setSelectedPayout] = useState<PayoutItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!selectedPayout) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedPayout(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPayout]);

  const handleImageError = useCallback((id: string) => {
    setFailedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  }, []);

  const closeModal = useCallback(() => {
    setSelectedPayout(null);
  }, []);

  return (
    <section id="payouts" className="border-b border-zinc-200 bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <WordReveal
            as="p"
            mode="heading"
            resetKey={language}
            text={t.payouts.kicker}
            className="font-script text-[24px] text-left not-italic font-bold text-[#d00826]"
          />
          <WordReveal
            as="h2"
            mode="heading"
            delay={0.2}
            resetKey={language}
            text={t.payouts.title}
            className="mt-1.5 font-display not-italic text-[25px] font-extrabold tracking-tight text-zinc-800"
          />
        </div>

        {/* Monthly Payout Screenshot Cards */}
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PAYOUT_SCREENSHOTS.map((item, idx) => {
            const isBroken = failedImages[item.id];

            return (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 24, scale: 0.965 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{
                  duration: 2.1,
                  delay: Math.min((idx % 4) * 0.18, 0.54),
                  ease: SMOOTH_EASE,
                }}
                className="smooth-card flex flex-col justify-between rounded-2xl border border-zinc-200 bg-zinc-50 p-4 hover:-translate-y-1.5 hover:border-green-500 hover:shadow-lg hover:shadow-green-200/45"
              >
                <div>
                  {/* 3:4 Screenshot Container with Zoom Button */}
                  <button
                    type="button"
                    onClick={() => setSelectedPayout(item)}
                    className="group relative block aspect-[3/4] w-full overflow-hidden rounded-xl border border-zinc-300 bg-zinc-200 text-left transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
                    aria-label={`${item.monthLabel[language]} - ${t.payouts.zoomHint}`}
                  >
                    {!isBroken ? (
                      <img
                        src={item.imageSrc}
                        alt={`${item.monthLabel[language]} TikTok Creator Rewards ${item.amountUsd}`}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        onError={() => handleImageError(item.id)}
                        className="h-full w-full object-cover transition-transform duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-zinc-100 to-zinc-200 p-4 text-center">
                        <span className="font-display text-2xl font-extrabold text-green-700 tabular-nums">
                          {item.amountUsd}
                        </span>
                        <span className="mt-1 text-xs font-semibold text-amber-700">
                          {item.amountPkr}
                        </span>
                        <span className="mt-2 text-xs text-zinc-600">
                          {item.monthLabel[language]}
                        </span>
                      </div>
                    )}

                    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-zinc-700/95 via-zinc-700/55 to-transparent px-3 py-2.5 text-xs text-white">
                      <span className="truncate font-medium tracking-[0.01em]">
                        {item.statusText[language]}
                      </span>
                      <Maximize2 className="h-3.5 w-3.5 shrink-0 text-yellow-300 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110" />
                    </div>
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Animated Fullscreen Zoom Modal (Grey backdrop, zero black) */}
      <AnimatePresence>
        {selectedPayout && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-700/75 p-4 backdrop-blur-sm"
            onClick={closeModal}
            role="dialog"
            aria-modal="true"
            aria-label={selectedPayout.monthLabel[language]}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.35, ease: SMOOTH_EASE }}
              className="relative w-full max-w-md overflow-hidden rounded-2xl border border-zinc-300 bg-white p-4 shadow-2xl shadow-zinc-600/30"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label={t.payouts.closePreview}
                  className="smooth-control inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-zinc-300 bg-zinc-100 text-zinc-700 hover:border-red-500 hover:text-red-600 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="aspect-[3/4] w-full overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100">
                <img
                  src={selectedPayout.imageSrc}
                  alt={selectedPayout.monthLabel[language]}
                  referrerPolicy="no-referrer"
                  decoding="async"
                  className="h-full w-full object-contain"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
});

PayoutsSection.displayName = 'PayoutsSection';
