import React, { memo } from 'react';
import { Lock } from 'lucide-react';
import { OFFICIAL_ACCOUNTS } from '../data/courseData';
import { Language, TranslationContent } from '../data/translations';
import { WordReveal } from './WordReveal';

interface FooterAndStickyBarProps {
  language: Language;
  t: TranslationContent;
  onOpenAdmin?: () => void;
}

export const FooterAndStickyBar: React.FC<FooterAndStickyBarProps> = memo(({
  language,
  t,
  onOpenAdmin,
}) => {

  return (
    <footer className="bg-white pb-12 pt-12 sm:pb-14 sm:pt-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-8 border-b border-zinc-200 pb-8 md:flex-row md:items-start">
          <div className="max-w-sm">
            <div className="font-display text-lg font-extrabold tracking-tight text-zinc-800">
              <span>{t.brandName}</span>
              <span className="ml-1.5 font-script text-xl text-red-600" aria-hidden="true">
                ✦
              </span>
            </div>
            <WordReveal
              as="p"
              mode="paragraph"
              delay={0.18}
              resetKey={language}
              text={t.footer.disclaimer}
              className="mt-2 font-sans italic text-[14px] leading-relaxed tracking-[0.01em] text-zinc-600"
            />
          </div>

          <div>
            <WordReveal
              as="h3"
              mode="heading"
              delay={0.15}
              resetKey={language}
              text={t.footer.officialTitle}
              className="font-script text-[22px] font-bold text-amber-700"
            />
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-zinc-600">
              {OFFICIAL_ACCOUNTS.map((acc) => (
                <li key={acc.id}>
                  <a
                    href={acc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="smooth-control inline-block italic hover:-translate-y-0.5 hover:text-red-600"
                  >
                    {acc.handle}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3 text-xs text-zinc-500">
          <WordReveal
            as="p"
            mode="paragraph"
            delay={0.22}
            resetKey={language}
            text={t.footer.copyright}
            className="tracking-[0.01em]"
          />

          {onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              aria-label="Open Admin Portal"
              title="Admin Portal"
              className="smooth-control ml-auto inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-zinc-400 opacity-60 hover:text-zinc-700 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <Lock className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </footer>
  );
});

FooterAndStickyBar.displayName = 'FooterAndStickyBar';
