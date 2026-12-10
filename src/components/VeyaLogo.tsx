import { motion } from 'motion/react';

export const VEYA_LOGO_SRC = '/assets/images/veya-logo.png';

interface VeyaLogoProps {
  variant?: 'header' | 'footer' | 'preloader' | 'outro';
  className?: string;
}

export function VeyaCrest({
  size = 160,
  animated = false,
  className = '',
}: {
  size?: number;
  animated?: boolean;
  className?: string;
}) {
  const content = (
    <span
      style={{ width: size }}
      className="inline-block overflow-hidden rounded-xl border border-[#79aba1]/30 bg-[#0d221f] shadow-sm"
    >
      <img
        src={VEYA_LOGO_SRC}
        alt="Veya Escapes"
        referrerPolicy="no-referrer"
        className="block h-auto w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.02]"
      />
    </span>
  );

  if (animated) {
    return (
      <motion.span
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className={`relative inline-flex items-center justify-center ${className}`}
      >
        {content}
      </motion.span>
    );
  }

  return <span className={`inline-flex items-center ${className}`}>{content}</span>;
}

export function VeyaLogo({ variant = 'header', className = '' }: VeyaLogoProps) {
  if (variant === 'preloader') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        className={`relative flex flex-col items-center text-center ${className}`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-60 w-[85%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#79aba1]/20 blur-3xl"
        />
        <div className="relative z-10 w-[min(88vw,500px)] overflow-hidden rounded-2xl border border-[#79aba1]/30 bg-[#0d221f] shadow-2xl">
          <img
            src={VEYA_LOGO_SRC}
            alt="Veya Escapes — Explore, Experience, Escape"
            referrerPolicy="no-referrer"
            className="block h-auto w-full object-contain"
          />
        </div>
      </motion.div>
    );
  }

  if (variant === 'outro') {
    return (
      <div
        className={`relative flex h-full w-full flex-col items-center justify-end overflow-hidden bg-[#1e302c] ${className}`}
      >
        <img
          src={VEYA_LOGO_SRC}
          alt="Veya Escapes — Explore, Experience, Escape"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#1e302c]/90 to-transparent"
        />
        <p className="relative z-10 pb-3 font-mono-tabular text-[11px] font-medium tracking-[0.18em] text-[#e2e6cf]/90 sm:pb-4 sm:text-xs">
          SOUTH AFRICA · 9 PROVINCES · RETURN TRANSPORT FROM JOHANNESBURG
        </p>
      </div>
    );
  }

  if (variant === 'footer') {
    return (
      <span
        className={`group inline-block w-[240px] overflow-hidden rounded-xl border border-[#79aba1]/30 bg-[#0d221f] shadow-md transition-transform duration-300 ease-out hover:scale-[1.02] sm:w-[268px] ${className}`}
      >
        <img
          src={VEYA_LOGO_SRC}
          alt="Veya Escapes — Explore, Experience, Escape"
          referrerPolicy="no-referrer"
          className="block h-auto w-full object-contain"
        />
      </span>
    );
  }

  // Header variant
  return (
    <span
      className={`group inline-flex h-[48px] items-center overflow-hidden rounded-lg border border-[#79aba1]/30 bg-[#0d221f] shadow-sm transition-transform duration-300 ease-out hover:border-[#79aba1]/65 sm:h-[52px] shrink-0 ${className}`}
    >
      <img
        src={VEYA_LOGO_SRC}
        alt="Veya Escapes"
        referrerPolicy="no-referrer"
        className="block h-full w-auto object-contain transition-transform duration-300 ease-out group-hover:scale-[1.03]"
      />
    </span>
  );
}
