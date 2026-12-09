import React, { memo, useCallback, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, MessageCircle, ShoppingBag } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/courseData';
import { Language, TranslationContent } from '../data/translations';
import { trackGumroadClick, trackWhatsAppClick } from '../services/analyticsService';
import { WordReveal } from './WordReveal';

interface DualRegionCheckoutProps {
  language: Language;
  t: TranslationContent;
  highlightedRegion: 'pakistan' | 'international';
  onRegionFilterChange: (region: 'pakistan' | 'international') => void;
}

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

export const DualRegionCheckout: React.FC<DualRegionCheckoutProps> = memo(({
  language,
  t,
  highlightedRegion,
  onRegionFilterChange,
}) => {
  // Pakistan Form State
  const [pkName, setPkName] = useState('');
  const [pkHandle, setPkHandle] = useState('');
  const [pkPhoneError, setPkPhoneError] = useState(false);

  // International Form State
  const [intlName, setIntlName] = useState('');
  const [intlCountry, setIntlCountry] = useState('');

  const pkPhoneInputRef = useRef<HTMLInputElement | null>(null);

  const pkWhatsAppHref = useMemo(
    () =>
      buildWhatsAppUrl({
        region: 'PAKISTAN',
        language,
        name: pkName,
        handle: pkHandle,
      }),
    [language, pkName, pkHandle],
  );

  const validatePkPhone = useCallback(() => {
    if (!pkHandle.trim()) {
      setPkPhoneError(true);
      pkPhoneInputRef.current?.focus();
      return false;
    }
    return true;
  }, [pkHandle]);

  return (
    <section id="enroll" className="border-b border-zinc-200 bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-6">
          <div className="max-w-2xl">
            <WordReveal
              as="p"
              mode="heading"
              resetKey={language}
              text={t.checkout.kicker}
              className="font-['Style_Script','Noto_Sans_Devanagari',cursive] text-[26px] font-normal text-red-600"
            />
            <WordReveal
              as="h2"
              mode="heading"
              delay={0.2}
              resetKey={language}
              text={t.checkout.title}
              className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-zinc-800 sm:text-3xl"
            />
            <WordReveal
              as="p"
              mode="paragraph"
              delay={0.3}
              resetKey={language}
              text={t.checkout.subtitle}
              className="mt-2 italic text-[15px] leading-relaxed tracking-[0.01em] text-zinc-600"
            />
          </div>

          {/* Interactive Region Filter / Highlight Control */}
          <div
            role="group"
            aria-label="Region Filter"
            className="mx-auto flex w-full max-w-3xl items-center justify-center gap-3 rounded-xl border border-zinc-300 bg-zinc-100 p-1.5 sm:gap-4"
          >
            <button
              type="button"
              onClick={() => onRegionFilterChange('pakistan')}
              aria-pressed={highlightedRegion === 'pakistan'}
              className={`smooth-control min-h-[42px] flex-1 whitespace-nowrap rounded-lg px-4 py-2 text-center text-xs font-medium active:scale-95 sm:text-sm ${
                highlightedRegion === 'pakistan'
                  ? 'bg-green-600 text-white font-semibold'
                  : 'text-zinc-600 hover:text-zinc-800'
              }`}
            >
              {t.checkout.filterPakistan}
            </button>
            <span
              aria-hidden="true"
              className="shrink-0 select-none text-sm font-bold text-zinc-400"
            >
              -
            </span>
            <button
              type="button"
              onClick={() => onRegionFilterChange('international')}
              aria-pressed={highlightedRegion === 'international'}
              className={`smooth-control min-h-[42px] flex-1 whitespace-nowrap rounded-lg px-4 py-2 text-center text-xs font-medium active:scale-95 sm:text-sm ${
                highlightedRegion === 'international'
                  ? 'bg-amber-400 text-zinc-800 font-semibold'
                  : 'text-zinc-600 hover:text-zinc-800'
              }`}
            >
              {t.checkout.filterInternational}
            </button>
          </div>
        </div>

        {/* Single Active Region Checkout Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.06 }}
          transition={{ duration: 2.1, delay: 0.18, ease: SMOOTH_EASE }}
          className="mx-auto mt-8 w-full max-w-3xl"
        >
          <AnimatePresence mode="wait">
            {highlightedRegion === 'pakistan' ? (
              <motion.article
                key="pakistan-card"
                id="pakistan-card"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.36, ease: SMOOTH_EASE }}
                className="smooth-card flex flex-col justify-between rounded-2xl border border-green-500 bg-zinc-50 p-6 hover:-translate-y-1 hover:shadow-lg hover:shadow-green-200/40 sm:p-7"
              >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-script text-lg font-bold text-green-700 sm:text-xl">
                  {t.checkout.pakistan.badge}
                </span>
                <span className="text-xs font-medium text-zinc-500">
                  {t.checkout.pakistan.priceLabel}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-zinc-200 pb-5">
                <div>
                  <WordReveal
                    as="h3"
                    mode="heading"
                    delay={0.06}
                    resetKey={language}
                    text={t.checkout.pakistan.title}
                    className="font-display text-xl font-extrabold text-zinc-800 sm:text-2xl"
                  />
                  <WordReveal
                    as="p"
                    mode="paragraph"
                    delay={0.12}
                    resetKey={language}
                    text={t.checkout.pakistan.subtitle}
                    className="mt-1 text-xs leading-relaxed text-zinc-600 sm:text-sm"
                  />
                </div>
                <div className="text-left sm:text-right">
                  <div className="font-display text-2xl font-extrabold text-green-700 tabular-nums sm:text-3xl">
                    {t.checkout.pakistan.priceValue}
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium text-zinc-500">
                    {t.checkout.pakistan.priceNote}
                  </div>
                </div>
              </div>

              <WordReveal
                as="p"
                mode="paragraph"
                delay={0.16}
                resetKey={language}
                text={t.checkout.pakistan.paymentMethods}
                className="mt-4 text-xs font-semibold tracking-wide text-zinc-700"
              />

              <ul className="mt-4 space-y-2.5">
                {t.checkout.pakistan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-sm leading-relaxed text-zinc-700">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-green-600" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              {/* Pakistan Quick Details Inputs */}
              <div className="mt-6 space-y-3.5 border-t border-zinc-200 pt-5">
                <div>
                  <label
                    htmlFor="pk-name"
                    className="block text-xs font-semibold tracking-wide text-zinc-700"
                  >
                    {t.checkout.pakistan.nameLabel}
                  </label>
                  <input
                    id="pk-name"
                    type="text"
                    value={pkName}
                    onChange={(e) => setPkName(e.target.value)}
                    placeholder={t.checkout.pakistan.namePlaceholder}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-base sm:text-sm text-zinc-800 placeholder:text-zinc-400 transition-colors duration-300 focus:border-green-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="pk-handle"
                    className="block text-xs font-semibold tracking-wide text-zinc-700"
                  >
                    {t.checkout.pakistan.handleLabel}{' '}
                    <span className="text-red-600" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <input
                    ref={pkPhoneInputRef}
                    id="pk-handle"
                    type="tel"
                    required
                    aria-required="true"
                    aria-invalid={pkPhoneError ? 'true' : undefined}
                    value={pkHandle}
                    onChange={(e) => {
                      setPkHandle(e.target.value);
                      if (pkPhoneError && e.target.value.trim()) {
                        setPkPhoneError(false);
                      }
                    }}
                    placeholder={t.checkout.pakistan.handlePlaceholder}
                    className={`mt-1.5 min-h-[44px] w-full rounded-xl border bg-white px-3.5 py-2 text-base sm:text-sm text-zinc-800 placeholder:text-zinc-400 transition-colors duration-300 focus:outline-none ${
                      pkPhoneError
                        ? 'border-red-500 focus:border-red-600'
                        : 'border-zinc-300 focus:border-green-600'
                    }`}
                  />
                  {pkPhoneError && (
                    <p className="mt-1 text-[11px] font-medium text-red-600">
                      {language === 'hindi'
                        ? 'कृपया अपना WhatsApp नंबर दर्ज करें'
                        : language === 'english'
                          ? 'Please enter your WhatsApp phone number'
                          : 'Meherbani apna WhatsApp phone number darj karein'}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <a
                href={pkWhatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  if (!validatePkPhone()) {
                    e.preventDefault();
                    return;
                  }
                  void trackWhatsAppClick();
                }}
                className="cta-glow-green inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold tracking-[0.015em] text-white hover:-translate-y-0.5 hover:bg-green-700 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400"
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap italic text-center text-[15px]">
                  {t.checkout.pakistan.ctaButton}
                </span>
              </a>
            </div>
          </motion.article>
            ) : (
              <motion.article
                key="international-card"
                id="international-card"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.36, ease: SMOOTH_EASE }}
                className="smooth-card flex flex-col justify-between rounded-2xl border border-amber-400 bg-zinc-50 p-6 hover:-translate-y-1 hover:shadow-lg hover:shadow-amber-200/45 sm:p-7"
              >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-script text-lg font-bold text-amber-700 sm:text-xl">
                  {t.checkout.international.badge}
                </span>
                <span className="text-xs font-medium text-zinc-500">
                  {t.checkout.international.priceLabel}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-zinc-200 pb-5">
                <div>
                  <WordReveal
                    as="h3"
                    mode="heading"
                    delay={0.1}
                    resetKey={language}
                    text={t.checkout.international.title}
                    className="font-display text-xl font-extrabold text-zinc-800 sm:text-2xl"
                  />
                </div>
                <div className="text-left sm:text-right">
                  <div className="font-display text-2xl font-extrabold text-amber-700 tabular-nums sm:text-3xl">
                    {t.checkout.international.priceValue}
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium text-zinc-500">
                    {t.checkout.international.priceNote}
                  </div>
                </div>
              </div>

              <WordReveal
                as="p"
                mode="paragraph"
                delay={0.2}
                resetKey={language}
                text={t.checkout.international.paymentMethods}
                className="mt-4 text-xs font-semibold tracking-wide text-zinc-700"
              />

              <ul className="mt-4 space-y-2.5">
                {t.checkout.international.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-sm leading-relaxed text-zinc-700">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-amber-600" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              {/* International Quick Details Inputs */}
              <div className="mt-6 space-y-3.5 border-t border-zinc-200 pt-5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="intl-name"
                      className="block text-xs font-semibold tracking-wide text-zinc-700"
                    >
                      {t.checkout.international.nameLabel}
                    </label>
                    <input
                      id="intl-name"
                      type="text"
                      value={intlName}
                      onChange={(e) => setIntlName(e.target.value)}
                      placeholder={t.checkout.international.namePlaceholder}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-base sm:text-sm text-zinc-800 placeholder:text-zinc-400 transition-colors duration-300 focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="intl-country"
                      className="block text-xs font-semibold tracking-wide text-zinc-700"
                    >
                      {t.checkout.international.countryLabel}
                    </label>
                    <input
                      id="intl-country"
                      type="text"
                      value={intlCountry}
                      onChange={(e) => setIntlCountry(e.target.value)}
                      placeholder={t.checkout.international.countryPlaceholder}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-base sm:text-sm text-zinc-800 placeholder:text-zinc-400 transition-colors duration-300 focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                </div>

              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <a
                href="https://aiviralstudiocourse.gumroad.com/l/AiViralStudio?_gl=1*o3fg3h*_ga*MjA4NzU1NTAwMC4xNzk2NDYyMjk0*_ga_6LJN6D94N6*czE3OTY2NTAzNjYkbzQkZzEkdDE3OTY2NTExMzEkajUzJGwwJGgw"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  void trackGumroadClick(intlCountry.trim() || undefined);
                }}
                className="cta-glow-amber inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 px-5 py-3 text-sm font-semibold tracking-[0.015em] text-zinc-800 hover:-translate-y-0.5 hover:from-amber-300 hover:to-yellow-300 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              >
                <ShoppingBag className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap">{t.checkout.international.ctaButton}</span>
              </a>
            </div>
          </motion.article>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
});

DualRegionCheckout.displayName = 'DualRegionCheckout';
