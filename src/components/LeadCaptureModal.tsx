import React, { memo, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ChevronDown,
  Globe,
  MapPin,
  Phone,
  User,
} from 'lucide-react';
import {
  COUNTRY_OPTIONS,
  submitVisitorLead,
} from '../services/analyticsService';
import type { TranslationContent } from '../data/translations';

interface LeadCaptureModalProps {
  isOpen: boolean;
  t: TranslationContent;
  onComplete: () => void;
}

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

export const LeadCaptureModal: React.FC<LeadCaptureModalProps> = memo(
  ({ isOpen, t, onComplete }) => {
    const [fullName, setFullName] = useState('');
    const [selectedDialCode, setSelectedDialCode] = useState('+92');
    const [phoneLocal, setPhoneLocal] = useState('');
    const [selectedCountry, setSelectedCountry] = useState('');
    const [customCountry, setCustomCountry] = useState('');
    const [city, setCity] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState<{
      fullName?: string;
      whatsapp?: string;
      country?: string;
      city?: string;
    }>({});

    useEffect(() => {
      if (!isOpen || typeof document === 'undefined') return;
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = previousOverflow;
      };
    }, [isOpen]);

    const handleCountryChange = (value: string) => {
      setSelectedCountry(value);
      if (value && value !== 'Other') {
        const matched = COUNTRY_OPTIONS.find((c) => c.name === value);
        if (matched) {
          setSelectedDialCode(matched.dialCode);
        }
      } else if (value === 'Other') {
        setSelectedDialCode('');
      }
      if (errors.country && value) {
        setErrors((prev) => ({ ...prev, country: undefined }));
      }
    };

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (submitting) return;

      const nextErrors: {
        fullName?: string;
        whatsapp?: string;
        country?: string;
        city?: string;
      } = {};

      const cleanName = fullName.trim();
      const resolvedCountry =
        selectedCountry === 'Other'
          ? customCountry.trim()
          : selectedCountry.trim();
      const cleanCity = city.trim();
      const dialDigits = selectedDialCode.replace(/[^\d]/g, '');
      const cleanDial = dialDigits ? `+${dialDigits}` : '';
      const rawPhone = phoneLocal.trim();
      const localDigits = rawPhone.replace(/[^\d]/g, '');

      if (cleanName.length < 2) {
        nextErrors.fullName = t.leadModal.errors.fullNameRequired;
      }

      if (!localDigits) {
        nextErrors.whatsapp = t.leadModal.errors.whatsappRequired;
      } else {
        const totalDigits = `${dialDigits}${localDigits}`;
        if (!dialDigits || localDigits.length < 6 || totalDigits.length < 7 || totalDigits.length > 15) {
          nextErrors.whatsapp = t.leadModal.errors.whatsappInvalid;
        }
      }

      if (resolvedCountry.length < 2) {
        nextErrors.country = t.leadModal.errors.countryRequired;
      }

      if (cleanCity.length < 2) {
        nextErrors.city = t.leadModal.errors.cityRequired;
      }

      if (Object.keys(nextErrors).length > 0) {
        setErrors(nextErrors);
        return;
      }

      const formattedNumber = cleanDial ? `${cleanDial} ${rawPhone}` : rawPhone;

      setSubmitting(true);
      try {
        await Promise.race([
          submitVisitorLead({
            fullName: cleanName,
            country: resolvedCountry,
            city: cleanCity,
            whatsappNumber: formattedNumber,
          }),
          new Promise<void>((resolve) => setTimeout(resolve, 2500)),
        ]);
      } finally {
        setSubmitting(false);
        onComplete();
        if (typeof window !== 'undefined' && window.scrollY > 40) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    };

    return (
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="lead-capture-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lead-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: SMOOTH_EASE }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-800/45 p-4 backdrop-blur-xs"
          >
            <motion.div
              key="lead-capture-card"
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.32, ease: SMOOTH_EASE }}
              className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-5 shadow-xl shadow-zinc-400/20 sm:p-7"
            >
              {/* Red & Golden Top Accent Bar */}
              <div className="h-1 w-16 rounded-full bg-gradient-to-r from-red-600 via-amber-400 to-yellow-400" />

              <p className="mt-4 font-script text-xl font-bold text-red-600">
                {t.leadModal.kicker}
              </p>

              <h2
                id="lead-modal-title"
                className="mt-1 font-display text-2xl font-extrabold tracking-tight text-zinc-800"
              >
                {t.leadModal.title}
              </h2>

              <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 sm:text-sm">
                {t.leadModal.subtitle}
              </p>

              <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-3.5">
                {/* 1. Full Name */}
                <div>
                  <label
                    htmlFor="lead-fullname"
                    className="block text-xs font-semibold tracking-wide text-zinc-700"
                  >
                    {t.leadModal.fullNameLabel}{' '}
                    <span className="text-red-600" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <div className="relative mt-1.5">
                    <User
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
                    />
                    <input
                      id="lead-fullname"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (errors.fullName && e.target.value.trim().length >= 2) {
                          setErrors((prev) => ({ ...prev, fullName: undefined }));
                        }
                      }}
                      placeholder={t.leadModal.fullNamePlaceholder}
                      aria-invalid={errors.fullName ? 'true' : undefined}
                      className={`min-h-[44px] w-full rounded-xl border bg-white pl-9 pr-3.5 py-2 text-base sm:text-sm text-zinc-800 placeholder:text-zinc-400 transition-colors focus:outline-none ${
                        errors.fullName
                          ? 'border-red-500 focus:border-red-600'
                          : 'border-zinc-300 focus:border-amber-500'
                      }`}
                    />
                  </div>
                  {errors.fullName && (
                    <p className="mt-1 text-[11px] font-medium text-red-600">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                {/* 2. WhatsApp Phone Number */}
                <div>
                  <label
                    htmlFor="lead-whatsapp"
                    className="block text-xs font-semibold tracking-wide text-zinc-700"
                  >
                    {t.leadModal.whatsappLabel}{' '}
                    <span className="text-red-600" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <div className="mt-1.5 flex items-stretch gap-2">
                    <input
                      type="text"
                      aria-label="Country dial code"
                      placeholder="+92"
                      value={selectedDialCode}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/[^\d]/g, '').slice(0, 4);
                        setSelectedDialCode(digits ? `+${digits}` : '');
                        if (errors.whatsapp && digits && phoneLocal.trim()) {
                          setErrors((prev) => ({ ...prev, whatsapp: undefined }));
                        }
                      }}
                      className="min-h-[44px] w-20 shrink-0 rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 text-center font-mono text-base sm:text-sm font-semibold text-zinc-700 placeholder:text-zinc-400 tabular-nums focus:border-amber-500 focus:outline-none"
                    />
                    <div className="relative flex-1">
                      <Phone
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
                      />
                      <input
                        id="lead-whatsapp"
                        type="tel"
                        autoComplete="tel-national"
                        value={phoneLocal}
                        onChange={(e) => {
                          const cleanedPhone = e.target.value.replace(/[^\d\s-]/g, '');
                          setPhoneLocal(cleanedPhone);
                          if (errors.whatsapp && cleanedPhone.trim()) {
                            setErrors((prev) => ({ ...prev, whatsapp: undefined }));
                          }
                        }}
                        placeholder={t.leadModal.whatsappPlaceholder}
                        aria-invalid={errors.whatsapp ? 'true' : undefined}
                        className={`min-h-[44px] w-full rounded-xl border bg-white pl-9 pr-3.5 py-2 text-base sm:text-sm text-zinc-800 placeholder:text-zinc-400 tabular-nums transition-colors focus:outline-none ${
                          errors.whatsapp
                            ? 'border-red-500 focus:border-red-600'
                            : 'border-zinc-300 focus:border-amber-500'
                        }`}
                      />
                    </div>
                  </div>
                  {errors.whatsapp && (
                    <p className="mt-1 text-[11px] font-medium text-red-600">
                      {errors.whatsapp}
                    </p>
                  )}
                </div>

                {/* 3. Country Dropdown Selector (+ Other) */}
                <div>
                  <label
                    htmlFor="lead-country-select"
                    className="block text-xs font-semibold tracking-wide text-zinc-700"
                  >
                    {t.leadModal.countryLabel}{' '}
                    <span className="text-red-600" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <div className="relative mt-1.5">
                    <Globe
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
                    />
                    <select
                      id="lead-country-select"
                      value={selectedCountry}
                      onChange={(e) => handleCountryChange(e.target.value)}
                      aria-invalid={errors.country ? 'true' : undefined}
                      className={`min-h-[44px] w-full appearance-none rounded-xl border bg-white pl-9 pr-9 py-2 text-base sm:text-sm transition-colors focus:outline-none ${
                        selectedCountry ? 'text-zinc-800' : 'text-zinc-400'
                      } ${
                        errors.country
                          ? 'border-red-500 focus:border-red-600'
                          : 'border-zinc-300 focus:border-amber-500'
                      }`}
                    >
                      <option value="">{t.leadModal.countryPlaceholder}</option>
                      {COUNTRY_OPTIONS.map((opt) => (
                        <option key={opt.name} value={opt.name} className="text-zinc-800">
                          {opt.name} ({opt.dialCode})
                        </option>
                      ))}
                      <option value="Other" className="text-zinc-800">
                        {t.leadModal.otherCountryOption}
                      </option>
                    </select>
                    <ChevronDown
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
                    />
                  </div>

                  {selectedCountry === 'Other' && (
                    <input
                      type="text"
                      aria-label="Custom country name"
                      value={customCountry}
                      onChange={(e) => {
                        setCustomCountry(e.target.value);
                        if (errors.country && e.target.value.trim().length >= 2) {
                          setErrors((prev) => ({ ...prev, country: undefined }));
                        }
                      }}
                      placeholder={t.leadModal.customCountryPlaceholder}
                      className="mt-2 min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-base sm:text-sm text-zinc-800 placeholder:text-zinc-400 transition-colors focus:border-amber-500 focus:outline-none"
                    />
                  )}

                  {errors.country && (
                    <p className="mt-1 text-[11px] font-medium text-red-600">
                      {errors.country}
                    </p>
                  )}
                </div>

                {/* 4. City Text Input */}
                <div>
                  <label
                    htmlFor="lead-city"
                    className="block text-xs font-semibold tracking-wide text-zinc-700"
                  >
                    {t.leadModal.cityLabel}{' '}
                    <span className="text-red-600" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <div className="relative mt-1.5">
                    <MapPin
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
                    />
                    <input
                      id="lead-city"
                      type="text"
                      autoComplete="address-level2"
                      value={city}
                      onChange={(e) => {
                        setCity(e.target.value);
                        if (errors.city && e.target.value.trim().length >= 2) {
                          setErrors((prev) => ({ ...prev, city: undefined }));
                        }
                      }}
                      placeholder={t.leadModal.cityPlaceholder}
                      aria-invalid={errors.city ? 'true' : undefined}
                      className={`min-h-[44px] w-full rounded-xl border bg-white pl-9 pr-3.5 py-2 text-base sm:text-sm text-zinc-800 placeholder:text-zinc-400 transition-colors focus:outline-none ${
                        errors.city
                          ? 'border-red-500 focus:border-red-600'
                          : 'border-zinc-300 focus:border-amber-500'
                      }`}
                    />
                  </div>
                  {errors.city && (
                    <p className="mt-1 text-[11px] font-medium text-red-600">
                      {errors.city}
                    </p>
                  )}
                </div>

                {/* Primary CTA */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="cta-glow-red mt-2 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold tracking-wide text-white hover:-translate-y-0.5 hover:bg-red-700 active:scale-[0.98] disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <span>
                    {submitting ? 'Saving...' : t.leadModal.ctaButton}
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  },
);

LeadCaptureModal.displayName = 'LeadCaptureModal';
