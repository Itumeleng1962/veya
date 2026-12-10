import { useCallback, useEffect, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { HeroSection, type HeroSearchCriteria } from './components/HeroSection';
import { VeyaCinemaSection } from './components/VeyaCinemaSection';
import { EditorialPreloader } from './components/EditorialPreloader';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { DestinationsPage } from './pages/DestinationsPage';
import { DestinationDetailPage } from './pages/DestinationDetailPage';
import { RoutesPage } from './pages/RoutesPage';
import { AboutPage } from './pages/AboutPage';
import { FaqsPage } from './pages/FaqsPage';
import { EnquirePage, type EnquiryPrefill } from './pages/EnquirePage';

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();

function normalizePath(rawPath: string): string {
  const cleaned = rawPath.replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned;
}

export default function App() {
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePath(window.location.pathname),
  );
  const [provinceFilter, setProvinceFilter] = useState<string>('');
  const [heroSearch, setHeroSearch] = useState<HeroSearchCriteria | null>(null);
  const [enquiryPrefill, setEnquiryPrefill] = useState<EnquiryPrefill | null>(null);
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigatePath = useCallback((nextPath: string) => {
    const normalized = normalizePath(nextPath);
    if (normalized !== '/destinations') {
      setProvinceFilter('');
    }
    if (window.location.pathname !== normalized) {
      window.history.pushState({}, '', normalized);
    }
    setCurrentPath(normalized);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleQuickFilterProvince = useCallback((province: string) => {
    setProvinceFilter(province);
    setHeroSearch(null);
    if (window.location.pathname !== '/destinations') {
      window.history.pushState({}, '', '/destinations');
    }
    setCurrentPath('/destinations');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleHeroSearch = useCallback(
    (criteria: HeroSearchCriteria) => {
      setHeroSearch(criteria);
      setProvinceFilter('');
      if (window.location.pathname !== '/destinations') {
        window.history.pushState({}, '', '/destinations');
      }
      setCurrentPath('/destinations');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [],
  );

  const handleEnquireFromDestination = useCallback(
    (payload: EnquiryPrefill) => {
      setEnquiryPrefill(payload);
      navigatePath('/enquire');
    },
    [navigatePath],
  );

  const renderPage = () => {
    if (currentPath === '/') {
      return (
        <HomePage
          ready={preloaderDone}
          initialSearch={heroSearch}
          onNavigatePath={navigatePath}
          onHeroSearch={handleHeroSearch}
        />
      );
    }

    if (currentPath === '/destinations') {
      return (
        <DestinationsPage
          initialProvince={provinceFilter}
          searchCriteria={heroSearch}
          onClearSearch={() => setHeroSearch(null)}
          onSelectDestination={(slug) => navigatePath(`/destinations/${slug}`)}
        />
      );
    }

    if (currentPath.startsWith('/destinations/')) {
      const slug = currentPath.slice('/destinations/'.length);
      return (
        <DestinationDetailPage
          slug={slug}
          initialTravellers={
            heroSearch ? Math.max(2, heroSearch.adults + heroSearch.children) : undefined
          }
          initialPreferredDate={heroSearch?.checkIn || undefined}
          onBackToDestinations={() => navigatePath('/destinations')}
          onSelectDestination={(nextSlug) => navigatePath(`/destinations/${nextSlug}`)}
          onEnquire={handleEnquireFromDestination}
        />
      );
    }

    if (currentPath === '/routes') {
      return (
        <RoutesPage
          onOpenDestinationPage={(slug) => navigatePath(`/destinations/${slug}`)}
          onStartEnquiry={() => navigatePath('/enquire')}
        />
      );
    }

    if (currentPath === '/about') {
      return <AboutPage onNavigatePath={navigatePath} />;
    }

    if (currentPath === '/faqs') {
      return <FaqsPage onNavigatePath={navigatePath} />;
    }

    if (currentPath === '/enquire') {
      return (
        <EnquirePage
          prefill={enquiryPrefill}
          heroSearch={heroSearch}
          onOpenDestinationPage={(slug) => navigatePath(`/destinations/${slug}`)}
        />
      );
    }

    return (
      <HomePage
        ready={preloaderDone}
        initialSearch={heroSearch}
        onNavigatePath={navigatePath}
        onHeroSearch={handleHeroSearch}
      />
    );
  };

  const appContent = (
    <div className="min-h-screen bg-[#283e39] text-[#e2e6cf]">
      <EditorialPreloader onComplete={() => setPreloaderDone(true)} />

      {MAPS_API_KEY && quotaExceeded && (
        <div className="sticky top-0 z-50 border-b border-[#83969e]/40 bg-[#e2e6cf] px-4 py-2.5 text-center text-xs text-[#283e39] shadow-sm md:text-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/documentation/javascript/error-messages"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#1e302c] underline hover:text-[#283e39]"
            >
              Google Maps documentation
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Navbar currentPath={currentPath} onNavigatePath={navigatePath} />

      <main>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPath}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer
        onNavigatePath={navigatePath}
        onQuickFilterProvince={handleQuickFilterProvince}
      />
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      {MAPS_API_KEY ? (
        <APIProvider apiKey={MAPS_API_KEY} language="en" region="ZA">
          {appContent}
        </APIProvider>
      ) : (
        appContent
      )}
    </MotionConfig>
  );
}
