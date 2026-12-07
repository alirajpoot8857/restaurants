'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { useOpenStatus } from '@/hooks/useOpenStatus';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import { useThemeMode } from '@/components/providers/ThemeProvider';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { SplitFlapText } from '@/components/ui/SplitFlapText';
import { MOTION_EASINGS } from '@/lib/motion';
import { subscribeScroll } from '@/lib/perf/runtimeStore';

const NAV_LINKS = [
  { id: 'story', label: 'Story', href: '#story', enabled: RESTAURANT_CONFIG.features.story },
  { id: 'signatures', label: 'Signatures', href: '#signatures', enabled: RESTAURANT_CONFIG.features.signatureDishes },
  { id: 'menu', label: 'Menu', href: '#menu', enabled: RESTAURANT_CONFIG.features.fullMenu },
  { id: 'gallery', label: 'Gallery', href: '#gallery', enabled: RESTAURANT_CONFIG.features.gallery },
  { id: 'visit', label: 'Visit', href: '#visit', enabled: RESTAURANT_CONFIG.features.visitUs },
].filter((item) => item.enabled);

/**
 * Isolated 1s-tick component so status updates never re-render the parent Navbar.
 */
const OpenStatusPill = React.memo(function OpenStatusPill({
  scrolled,
  compact = false,
}: {
  scrolled: boolean;
  compact?: boolean;
}) {
  const openStatus = useOpenStatus();
  const statusDotColor =
    openStatus.state === 'open'
      ? 'bg-secondary'
      : openStatus.state === 'closes-soon'
      ? 'bg-accent'
      : 'bg-primary';

  if (compact) {
    return (
      <div className="flex items-center gap-2 text-sm text-bg/80">
        <span className={`h-2.5 w-2.5 rounded-full ${statusDotColor}`} aria-hidden="true" />
        <span>
          {openStatus.mounted ? `${openStatus.headline} · ${openStatus.detail}` : ''}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`hidden lg:inline-flex items-center gap-2 rounded-pill px-3 py-1 text-xs font-medium border ${
        scrolled
          ? 'border-borderc bg-surface/85 text-ink'
          : 'border-white/25 bg-black/35 text-white'
      }`}
    >
      <span className={`h-2 w-2 rounded-full ${statusDotColor}`} aria-hidden="true" />
      <SplitFlapText text={openStatus.mounted ? openStatus.headline : '...'} />
      {openStatus.mounted && (
        <span className="opacity-75">· {openStatus.detail}</span>
      )}
    </div>
  );
});

export const Navbar = React.memo(function Navbar() {
  const tier = useMotionTierContext();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<string>(NAV_LINKS[0]?.id ?? 'story');
  const [logoClicks, setLogoClicks] = useState(0);
  const [logoSpinning, setLogoSpinning] = useState(false);

  const lastYRef = useRef(0);
  const scrolledRef = useRef(false);
  const hiddenRef = useRef(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);
  const openBtnRef = useRef<HTMLButtonElement>(null);

  const { scrollToTarget, lockScroll, unlockScroll } = useSmoothScroll();
  const { mode, canToggle, toggleMode } = useThemeMode();

  // Subscribe to single shared scrollStore; only call setState when boolean thresholds cross
  useEffect(() => {
    return subscribeScroll((st) => {
      const y = st.y;
      const nextScrolled = y > 32;
      if (nextScrolled !== scrolledRef.current) {
        scrolledRef.current = nextScrolled;
        setScrolled(nextScrolled);
      }

      let nextHidden = hiddenRef.current;
      if (y > 140 && y > lastYRef.current + 6) {
        nextHidden = true;
      } else if (y < lastYRef.current - 6 || y <= 80) {
        nextHidden = false;
      }
      if (nextHidden !== hiddenRef.current) {
        hiddenRef.current = nextHidden;
        setHidden(nextHidden);
      }
      lastYRef.current = y;
    });
  }, []);

  useEffect(() => {
    const sections = NAV_LINKS.map((l) => ({
      id: l.id,
      el: document.querySelector<HTMLElement>(l.href),
    })).filter((item): item is { id: string; el: HTMLElement } => Boolean(item.el));

    if (sections.length === 0) return;

    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const found = sections.find((s) => s.el === entry.target);
            if (found) setActiveNav(found.id);
          }
        }
      },
      { rootMargin: '-40% 0px -45% 0px', threshold: 0.01 }
    );

    sections.forEach((s) => obs.observe(s.el));
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (menuOpen) {
      lockScroll('mobile-menu');
    } else {
      unlockScroll('mobile-menu');
    }
    return () => unlockScroll('mobile-menu');
  }, [menuOpen, lockScroll, unlockScroll]);

  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        openBtnRef.current?.focus();
        return;
      }
      if (e.key === 'Tab' && menuContainerRef.current) {
        const focusables = menuContainerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const closeBtn = menuContainerRef.current?.querySelector<HTMLButtonElement>('button');
    closeBtn?.focus();

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  const handleNavClick = (href: string) => {
    setMenuOpen(false);
    scrollToTarget(href);
  };

  const handleLogoClick = () => {
    scrollToTarget(0);
    const next = logoClicks + 1;
    if (next >= 5) {
      setLogoClicks(0);
      setLogoSpinning(true);
      window.setTimeout(() => setLogoSpinning(false), 900);
    } else {
      setLogoClicks(next);
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-[60] transition-all duration-300 ${
          hidden && !menuOpen ? '-translate-y-full' : 'translate-y-0'
        } ${
          scrolled
            ? 'bg-bg/85 backdrop-blur-md border-b border-borderc/70 shadow-sm'
            : 'bg-transparent text-white'
        }`}
      >
        <div className="mx-auto flex h-16 md:h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <m.button
              type="button"
              onClick={handleLogoClick}
              animate={
                logoSpinning && tier !== 'reduced'
                  ? { rotate: [0, 360, 345, 368, 360], scale: [1, 1.15, 0.95, 1.05, 1] }
                  : { rotate: 0, scale: 1 }
              }
              transition={{ duration: 0.8 }}
              className={`font-display text-xl sm:text-2xl font-bold tracking-tight truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm ${
                scrolled ? 'text-ink' : 'text-white'
              }`}
            >
              {RESTAURANT_CONFIG.name}
            </m.button>

            <OpenStatusPill scrolled={scrolled} />
          </div>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-2">
            {NAV_LINKS.map((link) => {
              const isActive = activeNav === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveNav(link.id);
                    handleNavClick(link.href);
                  }}
                  className={`group relative px-3.5 py-1.5 text-sm font-medium rounded-pill transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    scrolled ? 'text-ink hover:text-primary' : 'text-white/90 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <m.span
                      layoutId="navbar-active-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className={`absolute inset-0 rounded-pill -z-0 ${
                        scrolled ? 'bg-surface border border-borderc' : 'bg-white/15'
                      }`}
                    />
                  )}
                  <span className="relative z-10 inline-flex overflow-hidden">
                    <span className="inline-block transition-transform duration-300 group-hover:-translate-y-full">
                      {link.label}
                    </span>
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 inline-block translate-y-full transition-transform duration-300 group-hover:translate-y-0"
                    >
                      {link.label}
                    </span>
                  </span>
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            {canToggle && (
              <button
                type="button"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  toggleMode({
                    x: Math.round(rect.left + rect.width / 2),
                    y: Math.round(rect.top + rect.height / 2),
                  });
                }}
                aria-label={`Switch to ${mode === 'light' ? 'dark' : 'light'} theme`}
                className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  scrolled
                    ? 'border-borderc bg-surface text-ink hover:bg-primary hover:text-white'
                    : 'border-white/25 bg-black/30 text-white hover:bg-white/20'
                }`}
              >
                {mode === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              </button>
            )}

            {RESTAURANT_CONFIG.features.reservation && (
              <MagneticButton
                onClick={() => handleNavClick('#reserve')}
                className="hidden sm:inline-flex rounded-button bg-primary px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-md hover:brightness-110"
              >
                {RESTAURANT_CONFIG.uiLabels.reserveCta}
              </MagneticButton>
            )}

            <button
              ref={openBtnRef}
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              className={`md:hidden relative z-[80] flex h-10 w-10 items-center justify-center rounded-full border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                menuOpen
                  ? 'border-bg/30 bg-bg/10 text-bg'
                  : scrolled
                  ? 'border-borderc bg-surface text-ink'
                  : 'border-white/30 bg-black/35 text-white'
              }`}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
                <m.path
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  animate={menuOpen ? { d: 'M6 6 L18 18' } : { d: 'M4 7 L20 7' }}
                  transition={{ duration: 0.28 }}
                />
                <m.path
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  animate={menuOpen ? { opacity: 0 } : { opacity: 1 }}
                  d="M4 12 L20 12"
                  transition={{ duration: 0.18 }}
                />
                <m.path
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  animate={menuOpen ? { d: 'M6 18 L18 6' } : { d: 'M4 17 L20 17' }}
                  transition={{ duration: 0.28 }}
                />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <m.div
            ref={menuContainerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={
              tier === 'reduced'
                ? { opacity: 0 }
                : { opacity: 1, clipPath: 'circle(0% at 92% 4%)' }
            }
            animate={
              tier === 'reduced'
                ? { opacity: 1 }
                : { opacity: 1, clipPath: 'circle(150% at 92% 4%)' }
            }
            exit={
              tier === 'reduced'
                ? { opacity: 0 }
                : { opacity: 0, clipPath: 'circle(0% at 92% 4%)' }
            }
            transition={{ duration: 0.5, ease: MOTION_EASINGS.editorial }}
            className="fixed inset-0 z-[75] flex flex-col justify-between bg-ink text-bg px-6 py-6 overflow-y-auto"
          >
            <div className="flex items-center justify-between pr-12">
              <span className="font-display text-2xl font-bold text-bg">
                {RESTAURANT_CONFIG.name}
              </span>
            </div>

            <nav aria-label="Mobile links" className="my-8 flex flex-col gap-4">
              {NAV_LINKS.map((link, idx) => (
                <m.a
                  key={link.id}
                  href={link.href}
                  initial={tier === 'reduced' ? false : { opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    delay: 0.08 + idx * 0.06,
                    duration: 0.4,
                    ease: MOTION_EASINGS.editorial,
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(link.href);
                  }}
                  className="group flex items-baseline gap-4 border-b border-bg/15 pb-3"
                >
                  <span className="font-script text-2xl text-accent">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="font-display text-4xl font-bold tracking-tight text-bg group-hover:text-accent transition-colors">
                    {link.label}
                  </span>
                </m.a>
              ))}
            </nav>

            <div className="flex flex-col gap-4 border-t border-bg/15 pt-5">
              <OpenStatusPill scrolled={false} compact />
              <div className="flex flex-wrap items-center gap-4 text-xs uppercase tracking-widest text-bg/70">
                <a
                  href={RESTAURANT_CONFIG.contact.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-accent"
                >
                  Instagram
                </a>
                <a
                  href={RESTAURANT_CONFIG.contact.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-accent"
                >
                  Facebook
                </a>
                <a href={`tel:${RESTAURANT_CONFIG.contact.phone}`} className="hover:text-accent">
                  {RESTAURANT_CONFIG.contact.phone}
                </a>
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
});
