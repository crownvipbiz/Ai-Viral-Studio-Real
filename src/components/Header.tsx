import React, { memo } from 'react';
import { Language, TranslationContent } from '../data/translations';

interface HeaderProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  t: TranslationContent;
}

const LANGUAGE_OPTIONS: Array<{ id: Language; label: string }> = [
  { id: 'urdu', label: 'Urdu' },
  { id: 'hindi', label: 'Hindi' },
  { id: 'english', label: 'English' },
];

export const Header: React.FC<HeaderProps> = memo(({ language, onLanguageChange, t }) => {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/90 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:gap-6 sm:px-6">
        {/* Stylish Brand Wordmark */}
        <a
          href="#top"
          className="smooth-control group shrink-0 whitespace-nowrap font-display text-base font-extrabold tracking-tight text-zinc-800 active:scale-[0.98] sm:text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded"
        >
          <span>{t.brandName}</span>
          <span
            aria-hidden="true"
            className="ml-1.5 inline-block font-script text-lg font-bold text-red-600 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.15] sm:text-xl"
          >
            ✦
          </span>
        </a>

        {/* Desktop Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-6 text-sm font-medium tracking-[0.01em] text-zinc-600 lg:flex"
        >
          <a
            href="#accounts"
            className="smooth-control shrink-0 whitespace-nowrap hover:-translate-y-0.5 hover:text-red-600"
          >
            {t.nav.accounts}
          </a>
          <a
            href="#payouts"
            className="smooth-control shrink-0 whitespace-nowrap hover:-translate-y-0.5 hover:text-red-600"
          >
            {t.nav.payouts}
          </a>
        </nav>

        {/* Language Switcher + Primary Action */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center rounded-lg border border-zinc-300 bg-zinc-100 p-0.5"
          >
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = language === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onLanguageChange(opt.id)}
                  aria-pressed={active}
                  className={`smooth-control min-h-[36px] sm:min-h-[34px] shrink-0 whitespace-nowrap rounded-md px-2 sm:px-2.5 py-1 text-xs font-medium tracking-[0.01em] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                    active
                      ? 'bg-amber-400 text-zinc-800 font-semibold shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-800'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <a
            href="#enroll"
            className="cta-glow-red hidden min-h-[40px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold tracking-[0.015em] text-white hover:-translate-y-0.5 hover:bg-red-700 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 sm:inline-flex"
          >
            {t.headerCta}
          </a>
        </div>
      </div>
    </header>
  );
});

Header.displayName = 'Header';
