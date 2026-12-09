import React, { memo } from 'react';
import { motion } from 'motion/react';
import { MessageCircle } from 'lucide-react';
import { Language, TranslationContent } from '../data/translations';
import { trackWhatsAppClick } from '../services/analyticsService';
import { WordReveal } from './WordReveal';

interface WhatsAppSupportSectionProps {
  language: Language;
  t: TranslationContent;
}

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

export const WhatsAppSupportSection: React.FC<WhatsAppSupportSectionProps> = memo(
  ({ language, t }) => {
    return (
      <section
        id="whatsapp-support"
        className="border-b border-zinc-200 bg-white py-10 sm:py-14"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.06 }}
            transition={{ duration: 2.1, ease: SMOOTH_EASE }}
            className="smooth-card mx-auto max-w-xl rounded-2xl border border-green-500/40 bg-zinc-50 px-5 py-6 text-center hover:-translate-y-0.5 hover:shadow-lg hover:shadow-green-200/35 sm:px-7 sm:py-7"
          >
            <WordReveal
              as="h2"
              mode="heading"
              totalDuration={2.2}
              resetKey={language}
              text={t.support.title}
              className="font-script text-3xl font-bold text-green-700 sm:text-4xl"
            />

            <WordReveal
              as="p"
              mode="paragraph"
              totalDuration={2.3}
              delay={0.2}
              resetKey={language}
              text={t.support.description}
              className="mx-auto mt-2.5 max-w-md font-[system-ui] font-bold italic text-[17px] leading-relaxed text-zinc-700"
            />

            <div className="mt-6 flex justify-center">
              <a
                href="https://wa.link/1hi3v9"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  void trackWhatsAppClick();
                }}
                className="cta-glow-green inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl bg-green-600 px-6 py-3 text-base font-semibold tracking-wide text-white tabular-nums hover:-translate-y-0.5 hover:bg-green-700 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400"
              >
                <MessageCircle className="h-5 w-5 shrink-0" />
                <span className="font-[system-ui] font-bold italic text-[14px] tracking-wider">
                  Support Here
                </span>
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    );
  },
);

WhatsAppSupportSection.displayName = 'WhatsAppSupportSection';
