import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { OFFICIAL_ACCOUNTS } from '../data/courseData';
import { TranslationContent } from '../data/translations';
import { WordReveal } from './WordReveal';

interface OfficialAccountsCarouselProps {
  t: TranslationContent;
}

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

const getPlatformColor = (platform: string) => {
  if (platform === 'TikTok') return 'text-red-600';
  if (platform === 'Instagram') return 'text-amber-700';
  return 'text-green-700';
};

export const OfficialAccountsCarousel: React.FC<OfficialAccountsCarouselProps> = memo(({ t }) => {
  const railRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const scrollToCard = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(OFFICIAL_ACCOUNTS.length - 1, index));
    setActiveIndex(clamped);
    const rail = railRef.current;
    if (!rail) return;
    const child = rail.children[clamped] as HTMLElement | undefined;
    if (child) {
      rail.scrollTo({
        left: child.offsetLeft - 16,
        behavior: 'smooth',
      });
    }
  }, []);

  // Zero-scroll-listener active card tracking via IntersectionObserver
  useEffect(() => {
    const rail = railRef.current;
    if (!rail || typeof IntersectionObserver === 'undefined') return;

    const children = Array.from(rail.children);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            const idx = children.indexOf(entry.target as Element);
            if (idx !== -1) {
              setActiveIndex((prev) => (prev !== idx ? idx : prev));
            }
          }
        }
      },
      { root: rail, threshold: 0.6 },
    );

    children.forEach((child) => observer.observe(child));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="accounts" className="border-b border-zinc-200 bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <WordReveal
              as="p"
              mode="heading"
              totalDuration={2.6}
              text={t.accounts.kicker}
              className="font-script text-[21px] font-bold text-[#e00707]"
            />
            <WordReveal
              as="h2"
              mode="heading"
              delay={0.2}
              totalDuration={2.5}
              text={t.accounts.title}
              className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-zinc-800 sm:text-3xl"
            />
            <WordReveal
              as="p"
              mode="paragraph"
              delay={0.28}
              totalDuration={2.5}
              text={t.accounts.subtitle}
              className="mt-2 max-w-2xl font-display text-[16px] italic leading-relaxed tracking-[0.01em] text-zinc-600"
            />
          </div>

          {/* Interactive Carousel Controls */}
          <div className="flex items-center gap-2 self-start sm:self-end">
            <button
              type="button"
              onClick={() => scrollToCard(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="Previous account"
              className="smooth-control inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-zinc-300 bg-zinc-100 text-zinc-700 hover:scale-105 hover:border-amber-400 hover:bg-amber-50 hover:text-amber-800 active:scale-95 disabled:opacity-40 disabled:hover:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollToCard(activeIndex + 1)}
              disabled={activeIndex >= OFFICIAL_ACCOUNTS.length - 1}
              aria-label="Next account"
              className="smooth-control inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-zinc-300 bg-zinc-100 text-zinc-700 hover:scale-105 hover:border-amber-400 hover:bg-amber-50 hover:text-amber-800 active:scale-95 disabled:opacity-40 disabled:hover:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Horizontal Touch-Friendly Snap Carousel */}
        <div
          ref={railRef}
          className="no-scrollbar mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 pt-1"
        >
          {OFFICIAL_ACCOUNTS.map((account, idx) => (
            <motion.article
              key={account.id}
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{
                duration: 2.1,
                delay: Math.min(idx * 0.18, 0.72),
                ease: SMOOTH_EASE,
              }}
              className="smooth-card group flex w-[276px] shrink-0 snap-start flex-col justify-between rounded-2xl border border-zinc-200 bg-zinc-50 p-5 hover:-translate-y-1.5 hover:border-amber-400 hover:shadow-lg hover:shadow-amber-200/45 sm:w-[300px]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                  <span
                    className={`font-editorial italic font-bold tracking-wide text-sm ${getPlatformColor(
                      account.platform,
                    )}`}
                  >
                    {account.platform}
                  </span>
                  <span className="tabular-nums font-medium text-zinc-500">
                    0{idx + 1} / 0{OFFICIAL_ACCOUNTS.length}
                  </span>
                </div>

                <h3 className="mt-3 truncate font-display text-lg font-bold tracking-tight text-zinc-800">
                  {account.handle}
                </h3>

                <div className="mt-5 grid grid-cols-2 gap-3 border-t border-zinc-200 pt-4">
                  <div>
                    <div className="text-[11px] font-medium tracking-wide text-zinc-500">
                      {t.accounts.followersLabel}
                    </div>
                    <div className="mt-0.5 font-display text-base font-extrabold text-zinc-800 tabular-nums">
                      {account.followers}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-medium tracking-wide text-zinc-500">
                      {t.accounts.viewsLabel}
                    </div>
                    <div className="mt-0.5 font-display text-base font-extrabold text-green-700 tabular-nums">
                      {account.views}
                    </div>
                  </div>
                </div>
              </div>

              <a
                href={account.url}
                target="_blank"
                rel="noopener noreferrer"
                className="smooth-control mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold tracking-[0.015em] text-zinc-700 hover:border-amber-400 hover:bg-yellow-100 hover:text-zinc-800 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              >
                <span className="whitespace-nowrap">{t.accounts.visitPage}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </motion.article>
          ))}
        </div>

        {/* GPU-Composited Carousel Dot Indicators (uses transform scaleX, never width) */}
        <div className="mt-4 flex items-center justify-center gap-1.5 sm:justify-start">
          {OFFICIAL_ACCOUNTS.map((acc, idx) => {
            const isActive = activeIndex === idx;
            return (
              <button
                key={acc.id}
                type="button"
                onClick={() => scrollToCard(idx)}
                aria-label={`Go to ${acc.handle}`}
                className="flex h-6 items-center px-0.5 focus-visible:outline-none"
              >
                <span
                  className={`block h-1.5 w-6 origin-center rounded-full transition-transform duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isActive
                      ? 'scale-x-100 bg-red-600'
                      : 'scale-x-[0.35] bg-zinc-300 hover:bg-zinc-400'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
});

OfficialAccountsCarousel.displayName = 'OfficialAccountsCarousel';
