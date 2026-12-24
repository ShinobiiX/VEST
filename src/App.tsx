import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cadastreState } from './utils/scrollState';
import { AppRoute, navigateTo, parseRoute } from './utils/router';
import { useExperienceProfile } from './hooks/useExperienceProfile';
import { SurveyCursor } from './components/ui/SurveyCursor';
import { Navbar } from './components/sections/Navbar';
import { HeroSection } from './components/sections/HeroSection';
import { ProblemVisionSection } from './components/sections/ProblemVisionSection';
import { ProofChamberSection } from './components/sections/ProofChamberSection';
import { EcosystemStackSection } from './components/sections/EcosystemStackSection';
import { MarketplaceHorizontalSection } from './components/sections/MarketplaceHorizontalSection';
import { TokenomicsSection } from './components/sections/TokenomicsSection';
import { RoadmapSection } from './components/sections/RoadmapSection';
import { TeamSection } from './components/sections/TeamSection';
import { ClosingSection } from './components/sections/ClosingSection';
import { PropertiesPage } from './pages/PropertiesPage';
import { PropertyDetailPage } from './pages/PropertyDetailPage';

gsap.registerPlugin(ScrollTrigger);

export const App: React.FC = () => {
  const profile = useExperienceProfile();
  const lenisRef = useRef<Lenis | null>(null);
  const [route, setRoute] = useState<AppRoute>(() =>
    parseRoute(window.location.pathname, window.location.hash)
  );

  // Sync route state with browser history
  useEffect(() => {
    const sync = () => {
      const next = parseRoute(window.location.pathname, window.location.hash);
      setRoute(next);
      // Clean ScrollTrigger pins when switching routes so no ghost pin-spacers linger
      ScrollTrigger.refresh();
    };
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  // Reveal landing page chapters as they enter the viewport.
  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>('main section');
    if (profile.reducedMotion || !('IntersectionObserver' in window)) {
      sections.forEach((section) => section.classList.add('section-revealed'));
      return;
    }

    sections.forEach((section) => section.classList.add('section-reveal'));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('section-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [route.page, profile.reducedMotion]);

  // Scroll to top smoothly on marketplace route changes
  useEffect(() => {
    if (route.page === 'home' && route.hash) {
      const id = route.hash.replace('#', '');
      window.setTimeout(() => {
        const target = document.getElementById(id);
        if (!target) return;
        if (lenisRef.current) {
          lenisRef.current.scrollTo(target, { offset: -56, duration: 0.9 });
        } else {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 120);
      return;
    }

    if (route.page !== 'home') {
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    }

    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    ScrollTrigger.refresh();
  }, [route]);

  useEffect(() => {
    let lastScrollY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      cadastreState.scrollProgress = h > 0 ? Math.min(1, Math.max(0, y / h)) : 0;
      const delta = Math.abs(y - lastScrollY);
      lastScrollY = y;
      cadastreState.scrollVelocity = Math.min(1.5, delta / 45);
    };

    const onMouseMove = (e: MouseEvent) => {
      cadastreState.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      cadastreState.mouseY = (e.clientY / window.innerHeight) * 2 - 1;
    };

    if (!profile.reducedMotion) {
      const lenis = new Lenis({
        duration: 1.1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.5,
      });
      lenisRef.current = lenis;
      lenis.on('scroll', () => {
        ScrollTrigger.update();
        onScroll();
      });

      const raf = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      window.addEventListener('mousemove', onMouseMove, { passive: true });
      onScroll();

      return () => {
        gsap.ticker.remove(raf);
        window.removeEventListener('mousemove', onMouseMove);
        lenis.destroy();
        lenisRef.current = null;
      };
    } else {
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
      return () => window.removeEventListener('scroll', onScroll);
    }
  }, [profile.reducedMotion]);

  const handleNavigate = useCallback(
    (href: string) => {
      // Direct route navigation (/properties or /properties/:slug or /)
      if (href.startsWith('/')) {
        navigateTo(href);
        return;
      }

      const id = href.replace('#', '');
      // If currently on a marketplace subpage, return to landing page with hash target
      if (route.page !== 'home') {
        navigateTo(`/${href}`);
        return;
      }

      const target = document.getElementById(id);
      if (!target) return;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { offset: -56, duration: 1.0 });
      } else {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [route.page]
  );

  const handleOpenMarketplace = useCallback(() => {
    window.location.assign('/properties');
  }, []);

  const handleViewProperty = useCallback((slug: string) => {
    navigateTo(`/properties/${encodeURIComponent(slug)}`);
  }, []);

  const handleGoHome = useCallback(() => {
    navigateTo('/');
  }, []);

  const pageKey =
    route.page === 'property-detail'
      ? `property-${route.slug}`
      : route.page;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col relative bg-void text-ice-white overflow-x-clip">
        {/* Precision Survey Crosshair Cursor (desktop fine pointers only) */}
        <SurveyCursor />

        {/* Razor-Sharp Architectural Header */}
        <Navbar
          onNavigate={handleNavigate}
          currentPage={route.page}
        />

        {/* Animated Page Transition Shell */}
        <AnimatePresence mode="wait">
          {route.page === 'home' && (
            <motion.main
              key={pageKey}
              initial={{ opacity: 0.92 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24 }}
              className="flex-1 relative z-10"
            >
              <HeroSection onNavigate={handleNavigate} reducedMotion={profile.reducedMotion} />
              <ProblemVisionSection reducedMotion={profile.reducedMotion} />
              <ProofChamberSection />
              <EcosystemStackSection reducedMotion={profile.reducedMotion} />
              <MarketplaceHorizontalSection
                reducedMotion={profile.reducedMotion}
                onOpenMarketplace={handleOpenMarketplace}
                onViewProperty={handleViewProperty}
              />
              <TokenomicsSection />
              <RoadmapSection />
              <TeamSection />
              <ClosingSection onNavigate={handleNavigate} />
            </motion.main>
          )}

          {route.page === 'properties' && (
            <motion.main
              key={pageKey}
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="flex-1 relative z-10"
            >
              <PropertiesPage
                onViewProperty={handleViewProperty}
                onGoHome={handleGoHome}
              />
            </motion.main>
          )}

          {route.page === 'property-detail' && (
            <motion.main
              key={pageKey}
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="flex-1 relative z-10"
            >
              <PropertyDetailPage
                slug={route.slug}
                onBackToMarketplace={handleOpenMarketplace}
                onViewProperty={handleViewProperty}
                onGoHome={handleGoHome}
              />
            </motion.main>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
};

export default App;
