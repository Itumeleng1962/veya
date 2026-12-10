import { useRef, useState } from 'react';
import { ArrowUpRight, Download, Pause, Play, Volume2, VolumeX } from 'lucide-react';

interface VeyaCinemaSectionProps {
  onSelectDestination: (slug: string) => void;
}

const FLAGSHIP_VIDEO_SRC = '/src/assets/media/veya-south-africa-reel.mp4';
const FLAGSHIP_POSTER_SRC = '/src/assets/media/veya-reel-poster.jpg';

const VIDEO_CHAPTERS = [
  { label: 'Arrival', slug: 'knysna', time: 0.2 },
  { label: 'Knysna', slug: 'knysna', time: 2.8 },
  { label: 'Panorama', slug: 'graskop', time: 5.5 },
  { label: 'Drakensberg', slug: 'drakensberg', time: 8.2 },
  { label: 'Dinokeng', slug: 'dinokeng', time: 11.0 },
  { label: 'Clarens', slug: 'clarens', time: 13.7 },
  { label: 'Jeffreys Bay', slug: 'jeffreys-bay', time: 16.4 },
  { label: 'Augrabies', slug: 'augrabies', time: 19.2 },
  { label: 'Veya Logo', slug: 'knysna', time: 21.8 },
];

export function VeyaCinemaSection({ onSelectDestination }: VeyaCinemaSectionProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoMuted, setVideoMuted] = useState(true);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [activeChapterSlug, setActiveChapterSlug] = useState('knysna');

  const handleSeekChapter = (time: number, slug: string) => {
    setActiveChapterSlug(slug);
    const vid = videoRef.current;
    if (!vid) return;
    vid.currentTime = time;
    void vid.play().catch(() => {});
    setVideoPlaying(true);
  };

  const toggleFlagshipPlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      void vid.play().catch(() => {});
      setVideoPlaying(true);
    } else {
      vid.pause();
      setVideoPlaying(false);
    }
  };

  const toggleFlagshipMute = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setVideoMuted(vid.muted);
  };

  return (
    <section className="veya-band-deep relative overflow-hidden py-20 text-[#e2e6cf] sm:py-24">
      <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono-tabular text-xs font-medium tracking-wider text-[#79aba1]">
              GETAWAY SHOWREEL
            </p>
            <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#f3f5ea]">
              See the journey before you pack.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#e2e6cf]/75 sm:text-base">
              Watch South Africa’s coastal cliffs, escarpment canyons, and bushveld lodges
              unfold in our South Africa showreel.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onSelectDestination(activeChapterSlug)}
            className="inline-flex min-h-10 items-center gap-1.5 self-start rounded-xl border border-[#83969e]/35 bg-[#283e39] px-4 py-2 text-xs font-semibold text-[#79aba1] whitespace-nowrap transition-colors hover:border-[#79aba1] hover:bg-[#314b45]"
          >
            <span>Explore Featured Stop</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-10 overflow-hidden rounded-2xl border border-[#79aba1]/20 bg-[#1a2c28] shadow-[0_24px_64px_-20px_rgba(7,19,17,0.8)]">
          <div className="relative aspect-video w-full overflow-hidden bg-[#132420]">
            <video
              ref={videoRef}
              src={FLAGSHIP_VIDEO_SRC}
              poster={FLAGSHIP_POSTER_SRC}
              autoPlay
              muted={videoMuted}
              loop
              playsInline
              onPlay={() => setVideoPlaying(true)}
              onPause={() => setVideoPlaying(false)}
              className="h-full w-full object-cover"
            />

            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-[#1e302c]/80 to-transparent px-5 py-4">
              <span className="font-mono-tabular text-[11px] tracking-wider text-[#e2e6cf]/90">
                VEYA ESCAPES SHOWREEL · 9 PROVINCES
              </span>
              <div className="pointer-events-auto flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleFlagshipPlay}
                  aria-label={videoPlaying ? 'Pause film' : 'Play film'}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#83969e]/50 bg-[#182c28] px-3 text-xs font-semibold text-[#e2e6cf] transition-colors hover:border-[#79aba1] hover:text-[#79aba1]"
                >
                  {videoPlaying ? (
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{videoPlaying ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  onClick={toggleFlagshipMute}
                  aria-label={videoMuted ? 'Unmute video' : 'Mute video'}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#83969e]/50 bg-[#182c28] text-[#e2e6cf] transition-colors hover:border-[#79aba1] hover:text-[#79aba1]"
                >
                  {videoMuted ? (
                    <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#79aba1]/15 bg-gradient-to-r from-[#243a35] via-[#2a423d] to-[#243a35] px-5 py-4">
            <div className="flex flex-wrap items-center gap-2">
              {VIDEO_CHAPTERS.map((chap) => (
                <button
                  key={chap.label}
                  type="button"
                  onClick={() => handleSeekChapter(chap.time, chap.slug)}
                  className="min-h-9 rounded-lg border border-[#83969e]/35 bg-[#283e39]/80 px-3 py-1.5 text-xs font-medium text-[#e2e6cf]/85 whitespace-nowrap transition-colors hover:border-[#79aba1] hover:text-[#79aba1]"
                >
                  {chap.label}
                </button>
              ))}
            </div>

            <a
              href={FLAGSHIP_VIDEO_SRC}
              download="veya-escapes-south-africa.mp4"
              className="inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold text-[#79aba1] whitespace-nowrap hover:underline"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download Showreel (.mp4)</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
