import React from 'react';
import dynamic from 'next/dynamic';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { IntroLoader } from '@/components/ui/IntroLoader';
import { ScrollProgress } from '@/components/ui/ScrollProgress';
import { SectionTransitionOverlay } from '@/components/ui/SectionTransitionOverlay';
import { FloatingActions } from '@/components/ui/FloatingActions';
import { LazySection } from '@/components/ui/LazySection';
import { SectionDivider } from '@/components/doodles/SectionDivider';
import { Navbar } from '@/components/sections/Navbar';
import { Hero } from '@/components/sections/Hero';
import { DoubleMarquee } from '@/components/sections/DoubleMarquee';
import { OurStory } from '@/components/sections/OurStory';

// Code-split client-only decorative overlays
const CustomCursor = dynamic(
  () => import('@/components/ui/CustomCursor').then((m) => m.CustomCursor),
  { ssr: false }
);
const AmbientEffectsCanvas = dynamic(
  () => import('@/components/ui/AmbientEffectsCanvas').then((m) => m.AmbientEffectsCanvas),
  { ssr: false }
);
const GrainOverlay = dynamic(
  () => import('@/components/ui/GrainOverlay').then((m) => m.GrainOverlay),
  { ssr: false }
);
const ScrollPathLine = dynamic(
  () => import('@/components/ui/ScrollPathLine').then((m) => m.ScrollPathLine),
  { ssr: false }
);
const KonamiEasterEgg = dynamic(
  () => import('@/components/ui/KonamiEasterEgg').then((m) => m.KonamiEasterEgg),
  { ssr: false }
);
const PerfHUD = dynamic(
  () => import('@/components/ui/PerfHUD').then((m) => m.PerfHUD),
  { ssr: false }
);

// Lazy-load heavy below-the-fold sections with fixed-height placeholders
const CraftSequence = dynamic(() =>
  import('@/components/sections/CraftSequence').then((m) => m.CraftSequence)
);
const SignatureDishes = dynamic(() =>
  import('@/components/sections/SignatureDishes').then((m) => m.SignatureDishes)
);
const FullMenu = dynamic(() =>
  import('@/components/sections/FullMenu').then((m) => m.FullMenu)
);
const NameWall = dynamic(() =>
  import('@/components/sections/NameWall').then((m) => m.NameWall)
);
const ChefsSpecial = dynamic(() =>
  import('@/components/sections/ChefsSpecial').then((m) => m.ChefsSpecial)
);
const GalleryPlayground = dynamic(() =>
  import('@/components/sections/GalleryPlayground').then((m) => m.GalleryPlayground)
);
const Reviews = dynamic(() =>
  import('@/components/sections/Reviews').then((m) => m.Reviews)
);
const Reservation = dynamic(() =>
  import('@/components/sections/Reservation').then((m) => m.Reservation)
);
const FaqSection = dynamic(() =>
  import('@/components/sections/FaqSection').then((m) => m.FaqSection)
);
const VisitUs = dynamic(() =>
  import('@/components/sections/VisitUs').then((m) => m.VisitUs)
);
const Footer = dynamic(() =>
  import('@/components/sections/Footer').then((m) => m.Footer)
);

export default function HomePage() {
  const { features } = RESTAURANT_CONFIG;

  return (
    <>
      <IntroLoader />
      <CustomCursor />
      <ScrollProgress />
      <AmbientEffectsCanvas />
      <GrainOverlay />
      <ScrollPathLine />
      <KonamiEasterEgg />
      <SectionTransitionOverlay />
      <FloatingActions />
      <PerfHUD />

      <Navbar />

      <main id="main-content">
        <Hero />
        <DoubleMarquee />
        <OurStory />

        {features.craftSteps && (
          <div id="craft">
            <SectionDivider fillClass="text-surface" bgClass="bg-bg" />
            <CraftSequence />
            <SectionDivider fillClass="text-bg" bgClass="bg-surface" />
          </div>
        )}

        {features.signatureDishes && <SignatureDishes />}

        {features.fullMenu && (
          <LazySection id="menu" minHeight="780px">
            <SectionDivider fillClass="text-surface" bgClass="bg-bg" />
            <FullMenu />
            <SectionDivider fillClass="text-bg" bgClass="bg-surface" />
          </LazySection>
        )}

        {features.nameWall && (
          <LazySection minHeight="520px">
            <NameWall />
          </LazySection>
        )}

        {features.chefsSpecial && (
          <LazySection minHeight="640px">
            <ChefsSpecial />
          </LazySection>
        )}

        {features.gallery && (
          <LazySection id="gallery" minHeight="820px">
            <GalleryPlayground />
          </LazySection>
        )}

        {features.reviews && (
          <LazySection minHeight="620px">
            <Reviews />
          </LazySection>
        )}

        {features.reservation && (
          <LazySection id="reserve" minHeight="640px">
            <SectionDivider fillClass="text-surface" bgClass="bg-bg" />
            <Reservation />
            <SectionDivider fillClass="text-bg" bgClass="bg-surface" />
          </LazySection>
        )}

        {features.faq && (
          <LazySection id="faq" minHeight="540px">
            <FaqSection />
          </LazySection>
        )}

        {features.visitUs && (
          <LazySection id="visit" minHeight="640px">
            <SectionDivider fillClass="text-surface" bgClass="bg-bg" />
            <VisitUs />
          </LazySection>
        )}
      </main>

      {features.footer && (
        <LazySection minHeight="420px">
          <Footer />
        </LazySection>
      )}
    </>
  );
}
