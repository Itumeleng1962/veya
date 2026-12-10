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
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[radial-gradient(circle_at_50%_42%,rgba(121,171,161,0.12),transparent_62%),linear-gradient(180deg,#0d221f_0%,#172c28_55%,#203430_100%)] px-6 py-8 text-[#e2e6cf] sm:px-10 sm:py-10"
        >
          <div className="flex items-center justify-between text-xs text-[#e2e6cf]/70">
            <span className="font-mono-tabular tracking-wider">
              SOUTH AFRICA · 9 PROVINCES
            </span>
            <button
              type="button"
              onClick={() => setVisible(false)}
              className="min-h-10 rounded-lg px-3 text-xs font-medium text-[#e2e6cf]/85 transition-colors hover:text-[#79aba1] focus-visible:outline-2 focus-visible:outline-[#79aba1]"
            >
              Skip intro
            </button>
          </div>

          <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
            <VeyaLogo variant="preloader" />
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.85 }}
              transition={{ delay: 0.22, duration: 0.45 }}
              className="mt-4 text-sm text-[#e2e6cf]/80"
            >
              3–5 night getaways · Return transport from Johannesburg
            </motion.p>
          </div>

          <div className="flex items-end justify-between border-t border-[#83969e]/30 pt-5">
            <span className="text-xs text-[#83969e]">Preparing atlas</span>
            <span className="font-mono-tabular text-3xl font-medium text-[#79aba1] sm:text-4xl">
              {String(progress).padStart(2, '0')}%
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
