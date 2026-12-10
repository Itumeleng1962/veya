import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  Minus,
  Plus,
} from 'lucide-react';
import { DESTINATIONS, formatRands, type Destination } from '../data/destinations';
import { DestinationMedia } from '../components/DestinationMedia';
import { RealRouteMap } from '../components/RealRouteMap';

interface DestinationDetailPageProps {
  slug: string;
  initialTravellers?: number;
  initialPreferredDate?: string;
  onBackToDestinations: () => void;
  onSelectDestination: (slug: string) => void;
  onEnquire: (payload: {
    destinationSlug: string;
    travellers: number;
    preferredDate: string;
  }) => void;
}

export function DestinationDetailPage({
  slug,
  initialTravellers,
  initialPreferredDate,
  onBackToDestinations,
  onSelectDestination,
  onEnquire,
}: DestinationDetailPageProps) {
  const destination: Destination =
    DESTINATIONS.find((d) => d.slug === slug) ?? DESTINATIONS[0];

  const [travellers, setTravellers] = useState(initialTravellers ?? 2);
  const [preferredDate, setPreferredDate] = useState(initialPreferredDate ?? '');

  useEffect(() => {
    setTravellers(initialTravellers ?? 2);
    setPreferredDate(initialPreferredDate ?? '');
  }, [slug, initialTravellers, initialPreferredDate]);

  const minDate = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const related = DESTINATIONS.filter((d) => d.slug !== destination.slug)
    .sort((a, b) => Math.abs(a.price - destination.price) - Math.abs(b.price - destination.price))
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-[#162925] text-[#e2e6cf]">
      {/* Monumental Photographic Hero */}
      <section className="relative h-[58vh] min-h-[420px] w-full overflow-hidden bg-[#243a35] text-[#e2e6cf]">
        <DestinationMedia
          src={destination.image}
          alt={destination.name}
          subtitle={destination.province}
          priority
          className="h-full w-full"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#243a35] via-transparent to-[#0d221f]/40"
          aria-hidden="true"
        />

        <div className="absolute inset-0 mx-auto flex max-w-[1320px] flex-col justify-between px-5 py-8 sm:px-8 sm:py-12">
          <div>
            <button
              type="button"
              onClick={onBackToDestinations}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#83969e]/50 bg-[#182c28] px-3.5 py-2 text-xs font-semibold text-[#e2e6cf] transition-colors hover:border-[#79aba1] hover:text-[#79aba1]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>All Destinations</span>
            </button>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-xs text-[#79aba1]">
              <span>{destination.province}</span>
              <span aria-hidden="true">·</span>
              <span>{destination.nights} nights</span>
              <span aria-hidden="true">·</span>
              <span>Free return transport from Johannesburg</span>
            </div>
            <h1 className="mt-3 font-display text-[clamp(2.4rem,5vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.035em] text-[#f3f5ea]">
              {destination.name}
            </h1>
            <p className="mt-3 max-w-2xl text-base text-[#e2e6cf]/90 sm:text-lg">
              {destination.subtitle}
            </p>
          </div>
        </div>
      </section>

      {/* Main Content + Sticky Estimator */}
      <section className="veya-band-dark py-16 sm:py-20">
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12">
          {/* Left Narrative, Itinerary & Live Route Map */}
          <div className="space-y-12 lg:col-span-7">
            <div>
              <p className="font-mono-tabular text-xs font-medium tracking-wider text-[#79aba1]">
                {destination.kicker.toUpperCase()}
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-[#f3f5ea]">
                Everything set for your escape.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#e2e6cf]/80">
                {destination.description}
              </p>
            </div>

            <div className="border-t border-[#83969e]/25 pt-8">
              <h3 className="font-display text-xl font-semibold text-[#f3f5ea]">
                Escape highlights
              </h3>
              <ul className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {destination.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-[#e2e6cf]/85"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#79aba1]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-[#83969e]/25 pt-8">
              <h3 className="font-display text-xl font-semibold text-[#f3f5ea]">
                Sample itinerary
              </h3>
              <ol className="mt-5 space-y-5">
                <li className="flex gap-5">
                  <span className="font-mono-tabular text-xs font-semibold text-[#79aba1]">
                    DAY 01
                  </span>
                  <p className="text-sm leading-relaxed text-[#e2e6cf]/80">
                    Meet at the confirmed Johannesburg pickup point, travel to{' '}
                    {destination.place}, check in and settle into your accommodation.
                  </p>
                </li>
                <li className="flex gap-5">
                  <span className="font-mono-tabular text-xs font-semibold text-[#79aba1]">
                    DAYS 02–0{destination.nights}
                  </span>
                  <p className="text-sm leading-relaxed text-[#e2e6cf]/80">
                    Unhurried days to relax and explore {destination.place}. Optional
                    experiences include {destination.optional.join(', ').toLowerCase()}.
                  </p>
                </li>
                <li className="flex gap-5">
                  <span className="font-mono-tabular text-xs font-semibold text-[#79aba1]">
                    DAY 0{destination.nights + 1}
                  </span>
                  <p className="text-sm leading-relaxed text-[#e2e6cf]/80">
                    Check out, meet your driver and travel back to the agreed Johannesburg
                    drop-off point.
                  </p>
                </li>
              </ol>
            </div>

            {/* Real Google Map with Route from Johannesburg */}
            <div className="border-t border-[#83969e]/25 pt-8">
              <h3 className="font-display text-xl font-semibold text-[#f3f5ea]">
                Real driving route from Johannesburg
              </h3>
              <p className="mt-2 mb-5 text-sm text-[#e2e6cf]/75">
                Inspect the live road trajectory, distance and estimated driving duration
                between Johannesburg and {destination.place}.
              </p>
              <RealRouteMap
                selectedDestination={destination}
                showAllDestinations={false}
                heightClass="h-[380px] sm:h-[420px]"
              />
            </div>
          </div>

          {/* Right Sticky Estimator Card */}
          <aside className="lg:col-span-5">
            <div className="veya-card-dark sticky top-32 rounded-2xl border border-[#79aba1]/25 p-7">
              <div className="border-b border-[#83969e]/25 pb-5">
                <span className="text-xs font-medium text-[#e2e6cf]/70">
                  Estimated base rate
                </span>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-mono-tabular text-4xl font-medium text-[#79aba1]">
                    {formatRands(destination.price)}
                  </span>
                  <span className="text-xs text-[#e2e6cf]/70">/ person sharing</span>
                </div>
              </div>

              <div className="mt-6">
                <label className="block text-xs font-semibold text-[#e2e6cf]/90">
                  Number of travellers
                </label>
                <div className="mt-2 flex items-center justify-between rounded-xl border border-[#83969e]/30 bg-[#1e302c] p-1.5">
                  <button
                    type="button"
                    aria-label="Decrease travellers"
                    onClick={() => setTravellers((prev) => Math.max(2, prev - 1))}
                    className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#314b45] text-[#e2e6cf] transition-colors hover:text-[#79aba1]"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="font-mono-tabular text-sm font-semibold text-[#e2e6cf]">
                    {travellers} travellers
                  </span>
                  <button
                    type="button"
                    aria-label="Increase travellers"
                    onClick={() => setTravellers((prev) => Math.min(20, prev + 1))}
                    className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#314b45] text-[#e2e6cf] transition-colors hover:text-[#79aba1]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="detail-date"
                  className="block text-xs font-semibold text-[#e2e6cf]/90"
                >
                  Preferred departure date
                </label>
                <div className="relative mt-2">
                  <Calendar
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#83969e]"
                    aria-hidden="true"
                  />
                  <input
                    id="detail-date"
                    type="date"
                    min={minDate}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#83969e]/30 bg-[#1e302c] pl-10 pr-3 text-sm text-[#e2e6cf] focus:border-[#79aba1] focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-6 flex items-baseline justify-between border-t border-[#83969e]/25 pt-5">
                <span className="text-xs font-medium text-[#e2e6cf]/70">
                  Estimated group total
                </span>
                <motion.span
                  key={travellers}
                  initial={{ opacity: 0.6, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className="font-mono-tabular text-2xl font-medium text-[#f3f5ea]"
                >
                  {formatRands(destination.price * travellers)}
                </motion.span>
              </div>

              <p className="mt-2 text-xs text-[#e2e6cf]/65">
                Includes {destination.nights} nights accommodation + free return
                transport from Johannesburg.
              </p>

              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                onClick={() =>
                  onEnquire({
                    destinationSlug: destination.slug,
                    travellers,
                    preferredDate,
                  })
                }
                className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#79aba1] px-5 py-3 text-sm font-bold text-[#182824] transition-colors hover:bg-[#8ec0b6]"
              >
                <span>Enquire About This Getaway</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </motion.button>
            </div>
          </aside>
        </div>
      </section>

      {/* Related Escapes */}
      <section className="veya-band-deep border-t border-[#79aba1]/15 py-16 sm:py-20">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <h2 className="font-display text-2xl font-bold text-[#f3f5ea] sm:text-3xl">
            Other provinces to explore
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {related.map((item) => (
              <article
                key={item.slug}
                onClick={() => onSelectDestination(item.slug)}
                className="veya-card-dark group cursor-pointer overflow-hidden rounded-2xl border border-[#79aba1]/20 transition-all hover:border-[#79aba1]/65"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.05]">
                    <DestinationMedia
                      src={item.image}
                      alt={item.name}
                      subtitle={item.province}
                      className="h-full w-full"
                    />
                  </div>
                </div>
                <div className="p-5">
                  <div className="font-mono-tabular text-xs text-[#79aba1]">
                    {item.province} · {item.nights} nights
                  </div>
                  <h3 className="mt-1.5 font-display text-lg font-semibold text-[#f3f5ea] group-hover:text-[#79aba1]">
                    {item.name}
                  </h3>
                  <div className="mt-3 font-mono-tabular text-sm font-medium text-[#e2e6cf]/85">
                    From {formatRands(item.price)} pp
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
