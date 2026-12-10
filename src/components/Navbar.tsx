import { useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { ArrowUpRight, Menu, Phone, X } from 'lucide-react';
import { VeyaLogo } from './VeyaLogo';

interface NavbarProps {
  currentPath: string;
  onNavigatePath: (path: string) => void;
}

const NAV_LINKS: { path: string; label: string }[] = [
  { path: '/', label: 'Home' },
  { path: '/destinations', label: 'Getaways' },
  { path: '/routes', label: 'How it works' },
  { path: '/about', label: 'About us' },
  { path: '/faqs', label: 'FAQs' },
];

export function Navbar({ currentPath, onNavigatePath }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  const handleNavClick = (path: string) => {
    setMobileOpen(false);
    onNavigatePath(path);
  };

  const isPathActive = (linkPath: string) => {
    if (linkPath === '/') return currentPath === '/';
    return currentPath === linkPath || currentPath.startsWith(`${linkPath}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#79aba1]/20 bg-gradient-to-b from-[#132622] to-[#1d322d]">
      {/* Top Contact Utility Header */}
      <div className="border-b border-[#79aba1]/15 bg-[#0e221f] text-[#e2e6cf]">
        <div className="mx-auto flex h-9 max-w-[1320px] items-center justify-between gap-4 px-5 sm:px-8">
          <span className="hidden truncate text-[11px] font-medium text-[#e2e6cf]/75 sm:inline">
            Veya Escapes · Return Transport from Johannesburg
          </span>
          <div className="flex w-full items-center justify-between gap-4 sm:w-auto sm:justify-end">
            <a
              href="tel:080000000"
              className="inline-flex items-center gap-1.5 font-mono-tabular text-xs font-semibold text-[#e2e6cf] whitespace-nowrap transition-colors hover:text-[#79aba1] focus-visible:outline-2 focus-visible:outline-[#79aba1]"
            >
              <Phone className="h-3.5 w-3.5 text-[#79aba1]" aria-hidden="true" />
              <span>080000000</span>
            </a>

            <a
              href="https://wa.me/2780000000"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#79aba1] px-2.5 py-1 text-[11px] font-bold text-[#182824] whitespace-nowrap transition-colors hover:bg-[#8ec0b6] focus-visible:outline-2 focus-visible:outline-[#79aba1]"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              >
                <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2Zm5.79 14.07c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.91-1.26-4.81-4.2-4.96-4.39-.14-.2-1.18-1.57-1.18-3 0-1.43.75-2.13 1.02-2.42.27-.29.59-.36.79-.36h.56c.18 0 .43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.32.02.52-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.76 1.26 1.64 2.04 1.13 1.01 2.08 1.32 2.37 1.47.29.15.46.12.63-.07.17-.2.74-.86.94-1.16.2-.29.39-.24.66-.14.27.1 1.71.81 2.01.95.29.15.49.22.56.34.07.12.07.7-.17 1.38Z" />
              </svg>
              <span>WhatsApp Us</span>
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Single clean crest + wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('/');
          }}
          aria-label="Veya Escapes Home"
          className="rounded-md whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#79aba1]"
        >
          <VeyaLogo variant="header" />
        </a>

        {/* Zone 2: 5 concise single-line page links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_LINKS.map((item) => {
            const isActive = isPathActive(item.path);
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.path);
                }}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#79aba1] ${
                  isActive
                    ? 'text-[#f3f5ea]'
                    : 'text-[#e2e6cf]/75 hover:text-[#f3f5ea]'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-gold-underline"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#79aba1]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <motion.a
            href="/enquire"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('/enquire');
            }}
            className="hidden min-h-10 items-center gap-2 rounded-lg bg-[#79aba1] px-4 py-2 text-xs font-bold text-[#182824] whitespace-nowrap shrink-0 transition-colors hover:bg-[#8ec0b6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#79aba1] sm:inline-flex"
          >
            <span>Plan Escape</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </motion.a>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#83969e]/40 text-[#e2e6cf] transition-colors hover:bg-[#314b45] md:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Scroll-linked progress hairline */}
      <motion.div
        style={{ scaleX }}
        className="h-[2px] w-full origin-left bg-[#79aba1]"
        aria-hidden="true"
      />

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="border-t border-[#79aba1]/15 bg-gradient-to-b from-[#182c28] to-[#213732] px-5 pb-6 pt-4 md:hidden"
          >
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.path);
                  }}
                  className={`flex min-h-11 items-center rounded-lg px-3 text-base font-medium transition-colors ${
                    isPathActive(item.path)
                      ? 'bg-[#314b45] text-[#79aba1]'
                      : 'text-[#e2e6cf]/80 hover:bg-[#314b45]/60 hover:text-[#f3f5ea]'
                  }`}
                >
                  {item.label}
                </a>
              ))}
              <a
                href="/enquire"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick('/enquire');
                }}
                className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#79aba1] px-4 py-2.5 text-sm font-bold text-[#182824]"
              >
                <span>Plan Escape</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
