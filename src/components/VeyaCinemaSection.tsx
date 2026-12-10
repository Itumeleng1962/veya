import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

interface VeyaCinemaSectionProps {
  onSelectDestination: (slug: string) => void;
}

const FLAGSHIP_VIDEO_SRC = '/src/assets/media/veya-south-africa-reel.mp4';
const FLAGSHIP_POSTER_SRC = '/src/assets/media/veya-reel-poster.jpg';
const VIDEO_LOGO_CUTOFF_SECONDS = 20.8;

const VIDEO_CHAPTERS = [
  { label: 'Arrival', slug: 'knysna', time: 0.2 },
  { label: 'Knysna', slug: 'knysna', time: 2.8 },
  { label: 'Panorama', slug: 'graskop', time: 5.5 },
  { label: 'Drakensberg', slug: 'drakensberg', time: 8.2 },
  { label: 'Dinokeng', slug: 'dinokeng', time: 11.0 },
  { label: 'Clarens', slug: 'clarens', time: 13.7 },
  { label: 'Jeffreys Bay', slug: 'jeffreys-bay', time: 16.4 },
  { label: 'Augrabies', slug: 'augrabies', time: 19.2 },
];

export function VeyaCinemaSection({ onSelectDestination }: VeyaCinemaSectionProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [activeChapterSlug, setActiveChapterSlug] = useState('knysna');

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;

    vid.muted = true;
    void vid.play().catch(() => {});

    let rafId = 0;
    const monitorLoop = () => {
      if (vid.currentTime >= VIDEO_LOGO_CUTOFF_SECONDS) {
        vid.currentTime = 0;
        if (vid.paused) {
          void vid.play().catch(() => {});
        }
      }
      rafId = window.requestAnimationFrame(monitorLoop);
    };

    rafId = window.requestAnimationFrame(monitorLoop);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleSeekChapter = (time: number, slug: string) => {
    setActiveChapterSlug(slug);
    const vid = videoRef.current;
    if (!vid) return;
    vid.currentTime = time;
    vid.muted = true;
    void vid.play().catch(() => {});
  };

  return (
    <section className="veya-band-deep relative overflow-hidden py-20 text-[#E1FAD6] sm:py-24">
      <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono-tabular text-xs font-medium tracking-wider text-[#C4E057]">
              GETAWAY SHOWREEL
            </p>
            <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.06] tracking-[-0.03em] text-white">
              See the journey before you pack.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#E1FAD6]/85 sm:text-base">
              Watch South Africa’s coastal cliffs, escarpment canyons, and bushveld lodges
              unfold in our South Africa showreel.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onSelectDestination(activeChapterSlug)}
            className="inline-flex min-h-10 items-center gap-1.5 self-start rounded-xl border border-[#C4E057]/40 bg-[#13260B] px-4 py-2 text-xs font-semibold text-[#C4E057] whitespace-nowrap transition-colors hover:border-[#C4E057] hover:bg-[#1A3110]"
          >
            <span>Explore Featured Stop</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-10 overflow-hidden rounded-2xl border border-[#E1FAD6]/20 bg-[#13260B] shadow-[0_24px_64px_-20px_rgba(10,27,3,0.9)]">
          <div className="relative aspect-video w-full overflow-hidden bg-[#0A1B03]">
            <video
              ref={videoRef}
              src={FLAGSHIP_VIDEO_SRC}
              poster={FLAGSHIP_POSTER_SRC}
              autoPlay
              muted
              loop
              playsInline
              controlsList="nodownload"
              disablePictureInPicture
              onContextMenu={(e) => e.preventDefault()}
              onCanPlay={() => {
                const vid = videoRef.current;
                if (vid && vid.paused) {
                  void vid.play().catch(() => {});
                }
              }}
              onTimeUpdate={() => {
                const vid = videoRef.current;
                if (vid && vid.currentTime >= VIDEO_LOGO_CUTOFF_SECONDS) {
                  vid.currentTime = 0;
                }
              }}
              className="h-full w-full object-cover"
            />

            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-[#0A1B03]/65 to-transparent px-5 py-4">
              <span className="font-mono-tabular text-[11px] tracking-wider text-white">
                VEYA ESCAPES SHOWREEL · 9 PROVINCES
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E1FAD6]/15 bg-[#13260B] px-5 py-4">
            <div className="flex flex-wrap items-center gap-2">
              {VIDEO_CHAPTERS.map((chap) => (
                <button
                  key={chap.label}
                  type="button"
                  onClick={() => handleSeekChapter(chap.time, chap.slug)}
                  className="min-h-9 rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] px-3 py-1.5 text-xs font-medium text-[#E1FAD6] whitespace-nowrap transition-colors hover:border-[#C4E057] hover:text-[#C4E057]"
                >
                  {chap.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
