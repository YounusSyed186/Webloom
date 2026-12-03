'use client';

import React from 'react';
import {
  WebloomSyncStateProvider,
  WebloomThemeProvider,
  useWebloomSyncState,
} from '@/components/landing/reconstruction/webloom-dual-theme-context';
import { WebloomNavbar } from '@/components/landing/reconstruction/navbar';
import { HeroReconstructed } from '@/components/landing/reconstruction/hero';
import { TrustStripReconstructed } from '@/components/landing/reconstruction/trust-strip';
import { WhatYouCanBuildReconstructed } from '@/components/landing/reconstruction/what-you-can-build';
import { DesignsFeelLikeYouReconstructed } from '@/components/landing/reconstruction/designs-feel-like-you';
import { HowItWorksReconstructed } from '@/components/landing/reconstruction/how-it-works';
import { InsightsAndSharingReconstructed } from '@/components/landing/reconstruction/insights-and-sharing';
import { AudienceHomeReconstructed } from '@/components/landing/reconstruction/audience-home';
import { PricingReconstructed } from '@/components/landing/reconstruction/pricing';
import { FAQReconstructed } from '@/components/landing/reconstruction/faq-reconstructed';
import { BottomRibbonReconstructed } from '@/components/landing/reconstruction/bottom-ribbon';
import { WebloomFooter } from '@/components/landing/reconstruction/footer';
import { AuthModal } from '@/components/auth/auth-modal';
import { useApp } from '@/lib/context/app-context';
import { WebloomPreloader } from '@/components/landing/reconstruction/preloader';

function WebloomLandingBody() {
  return (
    <>
      <main className="relative z-[2] w-full flex flex-col items-center">
        <HeroReconstructed />
        <TrustStripReconstructed />
        <WhatYouCanBuildReconstructed />
        <DesignsFeelLikeYouReconstructed />
        <HowItWorksReconstructed />
        <InsightsAndSharingReconstructed />
        <AudienceHomeReconstructed />
        <PricingReconstructed />
        <FAQReconstructed />
        <BottomRibbonReconstructed />
      </main>
      <WebloomFooter />
    </>
  );
}

function WebloomHomeContent() {
  const { isAuthModalOpen, setIsAuthModalOpen, authModalMode } = useApp();
  const { themeMode } = useWebloomSyncState();

  const isDarkMode = themeMode === 'dark';
  const baseTheme = isDarkMode ? 'dark' : 'light';

  return (
    <div
      className={`relative min-h-screen transition-colors duration-200 flex flex-col items-center justify-start overflow-x-hidden ${
        isDarkMode
          ? 'bg-[#161310] text-[#F4EFE6] selection:bg-[#F7DC6F]/20 selection:text-[#F4EFE6]'
          : 'bg-[#FAF6EE] text-[#1F1A16] selection:bg-[#FDE68A] selection:text-[#1F1A16]'
      }`}
    >
      <div className="relative w-full">
        <WebloomThemeProvider theme={baseTheme} isOverlay={false}>
          <WebloomNavbar />
          <div className="relative z-10 w-full">
            <WebloomLandingBody />
          </div>
        </WebloomThemeProvider>
      </div>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
      />
    </div>
  );
}

export default function HomePage() {
  return (
    <WebloomSyncStateProvider>
      <WebloomPreloader>
        <WebloomHomeContent />
      </WebloomPreloader>
    </WebloomSyncStateProvider>
  );
}
