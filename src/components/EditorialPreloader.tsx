import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { VeyaLogo } from './VeyaLogo';

interface EditorialPreloaderProps {
  onComplete: () => void;
}

export function EditorialPreloader({ onComplete }: EditorialPreloaderProps) {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const duration = 900;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - ratio, 3);
      setProgress(Math.round(eased * 100));

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        window.setTimeout(() => setVisible(false), 180);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {visible && (
        <motion.div
          key="editorial-curtain"
          initial={{ y: 0 }}
          exit={{
            y: '-100%',
            transition: { duration: 0.78, ease: [0.16, 1, 0.3, 1] },
          }}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-gradient-to-b from-[#0A1B03] via-[#0F2107] to-[#13260B] px-6 py-8 text-white sm:px-10 sm:py-10"
        >
          <div className="flex items-center justify-between text-xs text-[#E1FAD6]/80">
            <span className="font-mono-tabular tracking-wider">
              SOUTH AFRICA · 9 PROVINCES
            </span>
            <button
              type="button"
              onClick={() => setVisible(false)}
              className="min-h-10 rounded-lg px-3 text-xs font-medium text-[#E1FAD6] transition-colors hover:text-[#C4E057] focus-visible:outline-2 focus-visible:outline-[#C4E057]"
            >
              Skip intro
            </button>
          </div>

          <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
            <VeyaLogo variant="preloader" />
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.9 }}
              transition={{ delay: 0.22, duration: 0.45 }}
              className="mt-4 text-sm text-[#E1FAD6]"
            >
              3–5 night getaways · Return transport from Johannesburg
            </motion.p>
          </div>

          <div className="flex items-end justify-between border-t border-[#E1FAD6]/20 pt-5">
            <span className="text-xs text-[#B6CEA9]">Preparing atlas</span>
            <span className="font-mono-tabular text-3xl font-medium text-[#C4E057] sm:text-4xl">
              {String(progress).padStart(2, '0')}%
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
