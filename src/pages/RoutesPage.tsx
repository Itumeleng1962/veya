import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import {
  DESTINATIONS,
  EDITORIAL_IMAGES,
  formatRands,
  type Destination,
} from '../data/destinations';
import { DestinationMedia } from '../components/DestinationMedia';
import { RealRouteMap } from '../components/RealRouteMap';

interface RoutesPageProps {
  onOpenDestinationPage: (slug: string) => void;
  onStartEnquiry: () => void;
}

const STEPS = [
  {
    number: '01',
    title: 'Choose your province & route',
    detail:
      'Pick any 3–5 night escape across South Africa. Every package estimate bundles accommodation and return road transport.',
  },
  {
    number: '02',
    title: 'Confirm dates & written quote',
    detail:
      'Submit your headcount and preferred departure window. We confirm exact property rooms, vehicle logistics and pricing in writing.',
  },
  {
    number: '03',
    title: 'Meet in Johannesburg & depart',
    detail:
      'Arrive at the confirmed Johannesburg pickup point. Zero separate shuttle bookings—simply pack and enjoy the drive.',
  },
];

export function RoutesPage({
  onOpenDestinationPage,
  onStartEnquiry,
}: RoutesPageProps) {
  const [selectedDest, setSelectedDest] = useState<Destination>(DESTINATIONS[0]);

  return (
    <div className="min-h-screen bg-[#0A1B03] text-[#E1FAD6]">
      {/* Page Intro Banner */}
      <section className="relative overflow-hidden bg-[#13260B] py-16 text-white sm:py-24">
        <div className="pointer-events-none absolute inset-0">
          <DestinationMedia
            src={EDITORIAL_IMAGES.coastalDrive}
            alt="South African scenic highway"
            priority
            className="h-full w-full"
          />
        </div>
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0A1B03]/75 via-[#0A1B03]/35 to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#13260B] to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8">
          <p className="font-mono-tabular text-xs font-medium tracking-wider text-[#C4E057]">
            ROUTES &amp; HOW IT WORKS
          </p>
          <h1 className="mt-3 font-display text-[clamp(2.4rem,5vw,4.25rem)] font-bold leading-[1.03] tracking-[-0.035em] text-white drop-shadow-[0_2px_12px_rgba(10,27,3,0.75)]">
            Live South African road routes.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#E1FAD6] drop-shadow-[0_1px_8px_rgba(10,27,3,0.75)] sm:text-lg">
            Select any of our provincial destinations below to inspect the real
            driving route, road distance, and estimated journey time from Johannesburg.
          </p>
        </div>
      </section>

      {/* Interactive Real Google Map Explorer */}
      <section className="veya-band-dark py-14 sm:py-20">
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-8 px-5 sm:px-8 lg:grid-cols-12">
          {/* Left Selectable Route List */}
          <div className="space-y-2.5 lg:col-span-4">
            <h2 className="font-display text-lg font-semibold text-white">
              Select a destination route
            </h2>
            <div className="mt-4 space-y-2">
              {DESTINATIONS.map((dest) => {
                const isActive = dest.slug === selectedDest.slug;
                return (
                  <button
                    key={dest.slug}
                    type="button"
                    onClick={() => setSelectedDest(dest)}
                    className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors ${
                      isActive
                        ? 'border-[#C4E057] bg-[#C4E057] text-[#0A1B03] shadow-[0_8px_24px_-10px_rgba(196,224,87,0.6)]'
                        : 'veya-card-dark border-[#E1FAD6]/15 text-[#E1FAD6] hover:border-[#C4E057]/60'
                    }`}
                  >
                    <div>
                      <div
                        className={`font-mono-tabular text-[11px] ${
                          isActive ? 'text-[#0A1B03]/80' : 'text-[#C4E057]'
                        }`}
                      >
                        {dest.province} · {dest.nights} nights
                      </div>
                      <div className="mt-0.5 text-sm font-semibold">{dest.name}</div>
                    </div>
                    <span className="font-mono-tabular text-xs font-medium">
                      {formatRands(dest.price)}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onOpenDestinationPage(selectedDest.slug)}
              className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#C4E057] px-4 py-2.5 text-xs font-bold text-[#0A1B03] transition-colors hover:bg-[#D2EB70]"
            >
              <span>Inspect {selectedDest.place} Details</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Right Map */}
          <div className="lg:col-span-8">
            <RealRouteMap
              selectedDestination={selectedDest}
              showAllDestinations={true}
              onSelectDestination={setSelectedDest}
              onOpenDestinationPage={onOpenDestinationPage}
              heightClass="h-[460px] lg:h-[600px]"
            />
          </div>
        </div>
      </section>

      <div className="veya-seam-dark-to-cream h-14 sm:h-20" aria-hidden="true" />

      {/* 3-Step Process on White & Mint */}
      <section className="veya-band-cream py-16 text-[#0A1B03] sm:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="font-mono-tabular text-xs font-medium tracking-wider text-[#3F5535]">
              THREE SIMPLE STEPS
            </p>
            <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#0A1B03]">
              Accommodation and return transport, unified.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {STEPS.map((step, idx) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="veya-card-cream rounded-2xl border border-[#0A1B03]/12 p-7"
              >
                <span className="inline-block rounded-full bg-[#E1FAD6] px-2.5 py-0.5 font-mono-tabular text-xs font-semibold text-[#0A1B03]">
                  {step.number}
                </span>
                <h3 className="mt-3 font-display text-xl font-semibold text-[#0A1B03]">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#3F5535]">
                  {step.detail}
                </p>
              </motion.div>
            ))}
          </div>

          <div className="mt-10">
            <button
              type="button"
              onClick={onStartEnquiry}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#0A1B03] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#1A3110]"
            >
              <span>Plan Your Departure</span>
              <ArrowUpRight className="h-4 w-4 text-[#C4E057]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      <div className="veya-seam-cream-to-deep h-14 sm:h-20" aria-hidden="true" />
    </div>
  );
}
