/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ADMIN_HASH, ADMIN_ROUTES } from './config/adminConfig';
import { Language, TRANSLATIONS } from './data/translations';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { OfficialAccountsCarousel } from './components/OfficialAccountsCarousel';
import { PayoutsSection } from './components/PayoutsSection';
import { DualRegionCheckout } from './components/DualRegionCheckout';
import { WhatsAppSupportSection } from './components/WhatsAppSupportSection';
import { FooterAndStickyBar } from './components/FooterAndStickyBar';
import { LeadCaptureModal } from './components/LeadCaptureModal';
import {
  hasVisitorSubmittedLead,
  recordInitialVisit,
} from './services/analyticsService';

const AdminPortal = lazy(() =>
  import('./components/AdminPortal').then((m) => ({ default: m.AdminPortal })),
);

function isAdminLocation(): boolean {
  if (typeof window === 'undefined') return false;
  const normalizedPath = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  return (
    ADMIN_ROUTES.some((route) => normalizedPath === route) ||
    hash === ADMIN_HASH
  );
}

export default function App() {
  const [language, setLanguage] = useState<Language>('urdu');
  const [highlightedRegion, setHighlightedRegion] = useState<'pakistan' | 'international'>('pakistan');
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => isAdminLocation());
  const [adminVisitNonce, setAdminVisitNonce] = useState<number>(0);
  const [showLeadModal, setShowLeadModal] = useState<boolean>(
    () => !isAdminLocation() && !hasVisitorSubmittedLead(),
  );

  const visitTrackedRef = useRef(false);
  const t = TRANSLATIONS[language];

  useEffect(() => {
    const langCode = language === 'hindi' ? 'hi' : language === 'urdu' ? 'ur' : 'en';
    document.documentElement.lang = langCode;
  }, [language]);

  useEffect(() => {
    const syncRoute = () => {
      const admin = isAdminLocation();
      setIsAdminRoute(admin);
      if (admin) {
        setShowLeadModal(false);
      } else if (!hasVisitorSubmittedLead()) {
        setShowLeadModal(true);
      }
    };

    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  useEffect(() => {
    if (isAdminRoute || visitTrackedRef.current) return;
    visitTrackedRef.current = true;
    void recordInitialVisit();
  }, [isAdminRoute]);

  const handleOpenAdmin = useCallback(() => {
    try {
      window.history.pushState(null, '', '/admin');
    } catch {
      window.location.hash = ADMIN_HASH;
    }
    setShowLeadModal(false);
    setAdminVisitNonce((n) => n + 1);
    setIsAdminRoute(true);
  }, []);

  const handleExitAdmin = useCallback(() => {
    try {
      window.history.pushState(null, '', '/');
    } catch {
      window.location.hash = '';
    }
    setIsAdminRoute(false);
    setShowLeadModal(!hasVisitorSubmittedLead());
  }, []);

  if (isAdminRoute) {
    return (
      <MotionConfig reducedMotion="user">
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-sm font-medium text-zinc-500">
              Loading Admin Portal...
            </div>
          }
        >
          <AdminPortal key={adminVisitNonce} onExitAdmin={handleExitAdmin} />
        </Suspense>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-zinc-700">
        <Header language={language} onLanguageChange={setLanguage} t={t} />

        <main>
          <HeroSection
            language={language}
            t={t}
            isVideoUnlocked={!showLeadModal}
          />
          <OfficialAccountsCarousel t={t} />
          <PayoutsSection language={language} t={t} />
          <DualRegionCheckout
            language={language}
            t={t}
            highlightedRegion={highlightedRegion}
            onRegionFilterChange={setHighlightedRegion}
          />
          <WhatsAppSupportSection language={language} t={t} />
        </main>

        <FooterAndStickyBar
          language={language}
          t={t}
          onOpenAdmin={handleOpenAdmin}
        />

        <LeadCaptureModal
          isOpen={showLeadModal}
          t={t}
          onComplete={() => setShowLeadModal(false)}
        />
      </div>
    </MotionConfig>
  );
}
