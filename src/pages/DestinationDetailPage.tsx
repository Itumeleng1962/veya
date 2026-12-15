import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Calendar,
  Check,
  Minus,
  Plus,
} from 'lucide-react';
import {
  CUSTOMER_REVIEWS,
  DESTINATIONS,
  formatRands,
  type Destination,
} from '../data/destinations';
import { DestinationMedia } from '../components/DestinationMedia';
import { RealRouteMap } from '../components/RealRouteMap';
import { useAuth } from '../context/AuthContext';

interface DestinationDetailPageProps {
  slug: string;
  initialTravellers?: number;
  initialPreferredDate?: string;
  onBackToDestinations: () => void;
  onSelectDestination: (slug: string) => void;
  onRequireAuth?: () => void;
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
  onRequireAuth,
  onEnquire,
}: DestinationDetailPageProps) {
  const { user, toggleSavedSlug } = useAuth();
  const destination: Destination =
    DESTINATIONS.find((d) => d.slug === slug) ?? DESTINATIONS[0];
  const isSaved = Boolean(user?.savedSlugs.includes(destination.slug));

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
    <div className="min-h-screen bg-[#0A1B03] text-[#E1FAD6]">
      {/* Monumental Photographic Hero */}
      <section className="relative h-[58vh] min-h-[420px] w-full overflow-hidden bg-[#13260B] text-white">
        <DestinationMedia
          src={destination.image}
          alt={destination.name}
          subtitle={destination.province}
          priority
          className="h-full w-full"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#13260B] via-transparent to-[#0A1B03]/45"
          aria-hidden="true"
        />

        <div className="absolute inset-0 mx-auto flex max-w-[1320px] flex-col justify-between px-5 py-8 sm:px-8 sm:py-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBackToDestinations}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#E1FAD6]/40 bg-[#0A1B03]/90 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-[#C4E057] hover:text-[#C4E057]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>All Destinations</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (!user) {
                  onRequireAuth?.();
                  return;
                }
                toggleSavedSlug(destination.slug);
              }}
              className={`inline-flex min-h-10 items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                isSaved
                  ? 'border-[#C4E057] bg-[#C4E057] text-[#0A1B03]'
                  : 'border-[#E1FAD6]/40 bg-[#0A1B03]/90 text-white hover:border-[#C4E057] hover:text-[#C4E057]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isSaved ? 'Saved to Account' : 'Save Getaway'}</span>
            </button>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-xs text-[#C4E057]">
              <span>{destination.province}</span>
              <span aria-hidden="true">·</span>
              <span>{destination.nights} nights</span>
              <span aria-hidden="true">·</span>
              <span>{destination.propertyType}</span>
              <span aria-hidden="true">·</span>
              <span>★ {destination.rating.toFixed(1)} ({destination.reviewCount} reviews)</span>
            </div>
            <h1 className="mt-3 font-display text-[clamp(2.4rem,5vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.035em] text-white drop-shadow-[0_2px_12px_rgba(10,27,3,0.75)]">
              {destination.name}
            </h1>
            <p className="mt-3 max-w-2xl text-base text-[#E1FAD6] drop-shadow-[0_1px_8px_rgba(10,27,3,0.75)] sm:text-lg">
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
              <p className="font-mono-tabular text-xs font-medium tracking-wider text-[#C4E057]">
                {destination.kicker.toUpperCase()}
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-white">
                Everything set for your escape.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#E1FAD6]/85">
                {destination.description}
              </p>
            </div>

            <div className="border-t border-[#E1FAD6]/15 pt-8">
              <h3 className="font-display text-xl font-semibold text-white">
                Accommodation &amp; included facilities
              </h3>
              <p className="mt-1.5 text-xs text-[#B6CEA9]">
                Featured stay style: <strong className="text-white">{destination.propertyType}</strong>
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {destination.facilities.map((facility) => (
                  <span
                    key={facility}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E1FAD6]/20 bg-[#13260B] px-3 py-1.5 text-xs font-medium text-[#E1FAD6]"
                  >
                    <Check className="h-3.5 w-3.5 text-[#C4E057]" aria-hidden="true" />
                    <span>{facility}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="border-t border-[#E1FAD6]/15 pt-8">
              <h3 className="font-display text-xl font-semibold text-white">
                Departure availability calendar
              </h3>
              <p className="mt-1.5 text-xs text-[#B6CEA9]">
                Select an upcoming Johannesburg departure window to prefill your booking
                estimate:
              </p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {destination.availableDepartures.map((slot) => {
                  const selected = preferredDate === slot.date;
                  return (
                    <button
                      key={slot.date}
                      type="button"
                      onClick={() => setPreferredDate(slot.date)}
                      className={`flex items-center justify-between rounded-xl border p-3.5 text-left transition-colors ${
                        selected
                          ? 'border-[#C4E057] bg-[#C4E057] text-[#0A1B03]'
                          : 'border-[#E1FAD6]/15 bg-[#13260B] text-white hover:border-[#C4E057]'
                      }`}
                    >
                      <div>
                        <p className="font-mono-tabular text-xs font-bold">{slot.date}</p>
                        <p
                          className={`mt-0.5 text-[11px] ${
                            selected ? 'text-[#0A1B03]/80' : 'text-[#B6CEA9]'
                          }`}
                        >
                          {slot.spotsLeft} seats left · {destination.nights} nights
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono-tabular text-[10px] font-bold ${
                          selected
                            ? 'bg-[#0A1B03] text-[#C4E057]'
                            : slot.status === 'Open'
                              ? 'bg-[#E1FAD6] text-[#0A1B03]'
                              : slot.status === 'Limited'
                                ? 'bg-[#C4E057] text-[#0A1B03]'
                                : 'border border-[#E1FAD6]/25 text-[#B6CEA9]'
                        }`}
                      >
                        {slot.status}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[#E1FAD6]/15 pt-8">
              <h3 className="font-display text-xl font-semibold text-white">
                Escape highlights
              </h3>
              <ul className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {destination.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-[#E1FAD6]/90"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#C4E057]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-[#E1FAD6]/15 pt-8">
              <h3 className="font-display text-xl font-semibold text-white">
                Sample itinerary
              </h3>
              <ol className="mt-5 space-y-5">
                <li className="flex gap-5">
                  <span className="font-mono-tabular text-xs font-semibold text-[#C4E057]">
                    DAY 01
                  </span>
                  <p className="text-sm leading-relaxed text-[#E1FAD6]/85">
                    Meet at the confirmed Johannesburg pickup point, travel to{' '}
                    {destination.place}, check in and settle into your accommodation.
                  </p>
                </li>
                <li className="flex gap-5">
                  <span className="font-mono-tabular text-xs font-semibold text-[#C4E057]">
                    DAYS 02–0{destination.nights}
                  </span>
                  <p className="text-sm leading-relaxed text-[#E1FAD6]/85">
                    Unhurried days to relax and explore {destination.place}. Optional
                    experiences include {destination.optional.join(', ').toLowerCase()}.
                  </p>
                </li>
                <li className="flex gap-5">
                  <span className="font-mono-tabular text-xs font-semibold text-[#C4E057]">
                    DAY 0{destination.nights + 1}
                  </span>
                  <p className="text-sm leading-relaxed text-[#E1FAD6]/85">
                    Check out, meet your driver and travel back to the agreed Johannesburg
                    drop-off point.
                  </p>
                </li>
              </ol>
            </div>

            {/* Real Route Map from Johannesburg */}
            <div className="border-t border-[#E1FAD6]/15 pt-8">
              <h3 className="font-display text-xl font-semibold text-white">
                Real driving route from Johannesburg
              </h3>
              <p className="mt-2 mb-5 text-sm text-[#E1FAD6]/80">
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
            <div className="veya-card-dark sticky top-32 rounded-2xl border border-[#E1FAD6]/20 p-7">
              <div className="border-b border-[#E1FAD6]/15 pb-5">
                <span className="text-xs font-medium text-[#B6CEA9]">
                  Estimated base rate
                </span>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-mono-tabular text-4xl font-medium text-[#C4E057]">
                    {formatRands(destination.price)}
                  </span>
                  <span className="text-xs text-[#B6CEA9]">/ person sharing</span>
                </div>
              </div>

              <div className="mt-6">
                <label className="block text-xs font-semibold text-[#E1FAD6]">
                  Number of travellers
                </label>
                <div className="mt-2 flex items-center justify-between rounded-xl border border-[#E1FAD6]/20 bg-[#0A1B03] p-1.5">
                  <button
                    type="button"
                    aria-label="Decrease travellers"
                    onClick={() => setTravellers((prev) => Math.max(2, prev - 1))}
                    className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1A3110] text-white transition-colors hover:text-[#C4E057]"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="font-mono-tabular text-sm font-semibold text-white">
                    {travellers} travellers
                  </span>
                  <button
                    type="button"
                    aria-label="Increase travellers"
                    onClick={() => setTravellers((prev) => Math.min(20, prev + 1))}
                    className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1A3110] text-white transition-colors hover:text-[#C4E057]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="detail-date"
                  className="block text-xs font-semibold text-[#E1FAD6]"
                >
                  Preferred departure date
                </label>
                <div className="relative mt-2">
                  <Calendar
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B6CEA9]"
                    aria-hidden="true"
                  />
                  <input
                    id="detail-date"
                    type="date"
                    min={minDate}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#E1FAD6]/20 bg-[#0A1B03] pl-10 pr-3 text-sm text-white focus:border-[#C4E057] focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-6 space-y-2 border-t border-[#E1FAD6]/15 pt-5">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-medium text-[#B6CEA9]">
                    Estimated group total
                  </span>
                  <motion.span
                    key={travellers}
                    initial={{ opacity: 0.6, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18 }}
                    className="font-mono-tabular text-2xl font-medium text-white"
                  >
                    {formatRands(destination.price * travellers)}
                  </motion.span>
                </div>
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-[#B6CEA9]">30% booking deposit option</span>
                  <span className="font-mono-tabular font-semibold text-[#C4E057]">
                    {formatRands(Math.round(destination.price * travellers * 0.3))}
                  </span>
                </div>
              </div>

              <p className="mt-3 text-xs text-[#B6CEA9]">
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
                className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#C4E057] px-5 py-3 text-sm font-bold text-[#0A1B03] transition-colors hover:bg-[#D2EB70]"
              >
                <span>Enquire or Reserve Deposit</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </motion.button>

              {(() => {
                const matchingReview =
                  CUSTOMER_REVIEWS.find((r) => r.destinationSlug === destination.slug) ??
                  CUSTOMER_REVIEWS[0];
                return (
                  <div className="mt-5 rounded-xl border border-[#E1FAD6]/15 bg-[#0A1B03] p-4">
                    <p className="font-mono-tabular text-[10px] font-semibold text-[#C4E057]">
                      VERIFIED TRAVELLER REVIEW · ★ {matchingReview.rating}.0
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#E1FAD6]/90">
                      “{matchingReview.quote}”
                    </p>
                    <p className="mt-1.5 text-[11px] font-semibold text-[#B6CEA9]">
                      — {matchingReview.author} ({matchingReview.city})
                    </p>
                  </div>
                );
              })()}
            </div>
          </aside>
        </div>
      </section>

      {/* Related Escapes */}
      <section className="veya-band-deep border-t border-[#E1FAD6]/15 py-16 sm:py-20">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Other provinces to explore
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {related.map((item) => (
              <article
                key={item.slug}
                onClick={() => onSelectDestination(item.slug)}
                className="veya-card-dark group cursor-pointer overflow-hidden rounded-2xl border border-[#E1FAD6]/15 transition-all hover:border-[#C4E057]"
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
                  <div className="font-mono-tabular text-xs text-[#C4E057]">
                    {item.province} · {item.nights} nights
                  </div>
                  <h3 className="mt-1.5 font-display text-lg font-semibold text-white group-hover:text-[#C4E057]">
                    {item.name}
                  </h3>
                  <div className="mt-3 font-mono-tabular text-sm font-medium text-[#E1FAD6]">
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
