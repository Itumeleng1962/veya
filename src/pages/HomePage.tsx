import { motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  MapPin,
  ShieldCheck,
  Star,
  Tag,
} from 'lucide-react';
import {
  CUSTOMER_REVIEWS,
  DESTINATIONS,
  EDITORIAL_IMAGES,
  EXPERIENCE_CARDS,
  SEASONAL_PROMOTIONS,
  TRAVEL_STYLE_CARDS,
  formatRands,
  type ExperienceGroup,
  type TravelStyleGroup,
} from '../data/destinations';
import { HeroSection, type HeroSearchCriteria } from '../components/HeroSection';
import { VeyaCinemaSection } from '../components/VeyaCinemaSection';
import { DestinationMedia } from '../components/DestinationMedia';
import { AiTravelConcierge } from '../components/AiTravelConcierge';

interface HomePageProps {
  ready: boolean;
  initialSearch?: HeroSearchCriteria | null;
  onNavigatePath: (path: string) => void;
  onHeroSearch: (criteria: HeroSearchCriteria) => void;
  onSelectExperience: (experience: ExperienceGroup) => void;
  onSelectTravelStyle: (style: TravelStyleGroup) => void;
  onPrefillEnquiry: (payload: {
    destinationSlug: string;
    travellers: number;
    preferredDate: string;
    notes?: string;
  }) => void;
}

const JOURNEY_STEPS = [
  {
    num: '01',
    title: 'Discover',
    desc: 'Browse South African provinces, properties, and curated 3–5 night packages.',
  },
  {
    num: '02',
    title: 'Search & Select',
    desc: 'Filter by experience, dates, budget, group size, and departure availability.',
  },
  {
    num: '03',
    title: 'Enquire or Book',
    desc: 'Submit a structured booking request or use the AI Concierge in seconds.',
  },
  {
    num: '04',
    title: 'Quote & Confirm',
    desc: 'Receive your branded written quotation, exact property allocation, and JHB hub.',
  },
  {
    num: '05',
    title: 'Pay & Travel',
    desc: 'Secure with a 30% deposit or full payment, download your voucher, and depart.',
  },
];

export function HomePage({
  ready,
  initialSearch,
  onNavigatePath,
  onHeroSearch,
  onSelectExperience,
  onSelectTravelStyle,
  onPrefillEnquiry,
}: HomePageProps) {
  const previewEscapes = [
    DESTINATIONS[0], // Cape Town
    DESTINATIONS[1], // Knysna
    DESTINATIONS[2], // Panorama Route
  ];

  return (
    <div>
      <HeroSection
        ready={ready}
        initialSearch={initialSearch}
        onExploreAtlas={() => onNavigatePath('/destinations')}
        onSelectDestination={(dest) => onNavigatePath(`/destinations/${dest.slug}`)}
        onSearch={onHeroSearch}
      />

      {/* Explore by Experience — 2x2 Visual Grid */}
      <section className="veya-band-dark border-t border-[#E1FAD6]/12 py-16 text-[#E1FAD6] sm:py-20">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-tabular text-xs font-medium tracking-wider text-[#C4E057]">
                CURATED FOR YOUR PACE
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.85rem,3.2vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white">
                Explore by experience
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigatePath('/destinations')}
              className="group inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-[#C4E057] whitespace-nowrap hover:text-[#E1FAD6]"
            >
              <span>View all 10 escapes</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {EXPERIENCE_CARDS.map((exp, idx) => (
              <motion.button
                key={exp.title}
                type="button"
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                onClick={() => onSelectExperience(exp.title)}
                className="veya-card-dark group overflow-hidden rounded-2xl border border-[#E1FAD6]/15 text-left transition-all hover:border-[#C4E057]"
              >
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]">
                    <DestinationMedia
                      src={exp.image}
                      alt={exp.title}
                      className="h-full w-full"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-4 px-5 py-4">
                  <div>
                    <h3 className="font-display text-lg font-bold text-white group-hover:text-[#C4E057]">
                      {exp.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#B6CEA9]">{exp.subtitle}</p>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-[#C4E057]"
                    aria-hidden="true"
                  />
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* Seasonal Travel Promotions */}
      <section className="veya-band-deep border-t border-[#E1FAD6]/12 py-14 text-[#E1FAD6]">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 font-mono-tabular text-xs font-semibold text-[#C4E057]">
              <Tag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>SEASONAL TRAVEL PROMOTIONS</span>
            </div>
            <span className="text-xs text-[#B6CEA9]">
              Every offer includes return road transport from Johannesburg
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
            {SEASONAL_PROMOTIONS.map((promo) => (
              <div
                key={promo.id}
                className="veya-card-dark flex flex-col justify-between rounded-2xl border border-[#C4E057]/25 p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tabular text-[10px] font-semibold tracking-wider text-[#C4E057]">
                      {promo.badge}
                    </span>
                    <span className="rounded-full bg-[#C4E057] px-2.5 py-0.5 font-mono-tabular text-[10px] font-bold text-[#0A1B03]">
                      {promo.discountLabel}
                    </span>
                  </div>
                  <h3 className="mt-2.5 font-display text-lg font-bold text-white">
                    {promo.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#E1FAD6]/80">
                    {promo.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#E1FAD6]/12 pt-3">
                  <span className="font-mono-tabular text-[11px] text-[#B6CEA9]">
                    Code: <strong className="text-white">{promo.code}</strong> · Until{' '}
                    {promo.validUntil}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigatePath(`/destinations/${promo.destinationSlug}`)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#C4E057] hover:underline"
                  >
                    <span>Claim</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <VeyaCinemaSection
        onSelectDestination={(slug) => onNavigatePath(`/destinations/${slug}`)}
      />

      {/* Travel Styles — 2x2 Grid */}
      <section className="veya-band-dark border-t border-[#E1FAD6]/12 py-16 text-[#E1FAD6] sm:py-20">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="font-mono-tabular text-xs font-medium tracking-wider text-[#C4E057]">
              ESCAPES BY TRAVEL STYLE
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.85rem,3.2vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white">
              Designed for how you travel together.
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {TRAVEL_STYLE_CARDS.map((style, idx) => (
              <motion.button
                key={style.title}
                type="button"
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                onClick={() => onSelectTravelStyle(style.title)}
                className="veya-card-dark group overflow-hidden rounded-2xl border border-[#E1FAD6]/15 text-left transition-all hover:border-[#C4E057]"
              >
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]">
                    <DestinationMedia
                      src={style.image}
                      alt={style.title}
                      className="h-full w-full"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-4 px-5 py-4">
                  <div>
                    <h3 className="font-display text-lg font-bold text-white group-hover:text-[#C4E057]">
                      {style.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#E1FAD6]/80">
                      {style.description}
                    </p>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-[#C4E057]"
                    aria-hidden="true"
                  />
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* Curated 3-Province Editorial Preview on Deep Forest */}
      <section className="veya-band-deep border-t border-[#E1FAD6]/12 py-20 text-[#E1FAD6] sm:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono-tabular text-xs font-medium tracking-wider text-[#C4E057]">
                FEATURED GETAWAYS
              </p>
              <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.06] tracking-[-0.03em] text-white">
                Nine provinces. Endless contrast.
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigatePath('/destinations')}
              className="group inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#C4E057] whitespace-nowrap transition-colors hover:text-[#E1FAD6]"
            >
              <span>Browse all destinations</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {previewEscapes.map((dest, idx) => (
              <motion.article
                key={dest.slug}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={{ y: -4 }}
                onClick={() => onNavigatePath(`/destinations/${dest.slug}`)}
                className="veya-card-dark group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#E1FAD6]/15 transition-all hover:border-[#C4E057]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.05]">
                    <DestinationMedia
                      src={dest.image}
                      alt={dest.name}
                      subtitle={dest.province}
                      className="h-full w-full"
                    />
                  </div>
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono-tabular text-xs text-[#C4E057]">
                      <span>
                        {dest.province} · {dest.nights} nights
                      </span>
                      <span>
                        ★ {dest.rating.toFixed(1)} ({dest.reviewCount})
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-xl font-semibold text-white transition-colors group-hover:text-[#C4E057]">
                      {dest.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#B6CEA9]">
                      {dest.propertyType}
                    </p>
                    <p className="mt-2 text-sm text-[#E1FAD6]/85">{dest.subtitle}</p>
                    {dest.promoTag && (
                      <span className="mt-3 inline-block rounded-full bg-[#E1FAD6] px-2.5 py-0.5 font-mono-tabular text-[10px] font-bold text-[#0A1B03]">
                        {dest.promoTag}
                      </span>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#E1FAD6]/15 pt-4">
                    <span className="font-mono-tabular text-lg font-medium text-white">
                      {formatRands(dest.price)}{' '}
                      <span className="text-xs font-normal text-[#B6CEA9]">pp</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#C4E057]">
                      <span>Check Dates &amp; Book</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* AI Travel Concierge */}
      <AiTravelConcierge
        onSelectDestination={(slug) => onNavigatePath(`/destinations/${slug}`)}
        onPrefillEnquiry={onPrefillEnquiry}
      />

      <div className="veya-seam-dark-to-cream h-14 sm:h-20" aria-hidden="true" />

      {/* 5-Step Customer Booking Journey + Verified Reviews + Editorial Preview on White & Mint */}
      <section className="veya-band-cream py-16 text-[#0A1B03] sm:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          {/* 5-Step Booking Journey */}
          <div>
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div>
                <p className="font-mono-tabular text-xs font-medium tracking-wider text-[#3F5535]">
                  HOW VEYA ESCAPES WORKS
                </p>
                <h2 className="mt-2 font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#0A1B03]">
                  From discovery to departure in five clear steps.
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigatePath('/enquire')}
                className="inline-flex min-h-11 items-center gap-2 self-start rounded-xl bg-[#0A1B03] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#1A3110]"
              >
                <span>Start Booking Enquiry</span>
                <ArrowUpRight className="h-4 w-4 text-[#C4E057]" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {JOURNEY_STEPS.map((step) => (
                <div
                  key={step.num}
                  className="veya-card-cream rounded-2xl border border-[#0A1B03]/12 p-5"
                >
                  <span className="inline-block rounded-full bg-[#E1FAD6] px-2.5 py-0.5 font-mono-tabular text-xs font-bold text-[#0A1B03]">
                    {step.num}
                  </span>
                  <h3 className="mt-3 font-display text-lg font-bold text-[#0A1B03]">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#3F5535]">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Verified Customer Reviews & Trust Signals */}
          <div className="mt-20">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div>
                <p className="font-mono-tabular text-xs font-medium tracking-wider text-[#3F5535]">
                  TRUSTED BY SOUTH AFRICAN TRAVELLERS
                </p>
                <h2 className="mt-2 font-display text-[clamp(1.9rem,3.2vw,2.7rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#0A1B03]">
                  Verified getaway reviews.
                </h2>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-[#E1FAD6] px-4 py-2 text-xs font-semibold text-[#0A1B03]">
                <ShieldCheck className="h-4 w-4 text-[#0A1B03]" aria-hidden="true" />
                <span>4.9 / 5 average across 450+ Veya departures</span>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
              {CUSTOMER_REVIEWS.map((rev) => (
                <article
                  key={rev.id}
                  onClick={() => onNavigatePath(`/destinations/${rev.destinationSlug}`)}
                  className="veya-card-cream flex cursor-pointer flex-col justify-between rounded-2xl border border-[#0A1B03]/12 p-6 transition-all hover:border-[#0A1B03]/35"
                >
                  <div>
                    <div className="flex items-center gap-1 text-[#0A1B03]">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star
                          key={i}
                          className="h-3.5 w-3.5 fill-[#C4E057] text-[#0A1B03]"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#0A1B03]">
                      “{rev.quote}”
                    </p>
                  </div>
                  <div className="mt-5 border-t border-[#0A1B03]/10 pt-3">
                    <p className="text-xs font-bold text-[#0A1B03]">{rev.author}</p>
                    <p className="text-[11px] text-[#3F5535]">
                      {rev.destinationName} · {rev.dateLabel}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Split Editorial Preview Cards */}
          <div className="mt-20 grid grid-cols-1 gap-8 lg:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => onNavigatePath('/routes')}
              className="veya-card-cream group cursor-pointer overflow-hidden rounded-2xl border border-[#0A1B03]/12 transition-all hover:border-[#0A1B03]/35"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden">
                <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]">
                  <DestinationMedia
                    src={EDITORIAL_IMAGES.coastalDrive}
                    alt="Scenic South African coastal road"
                    className="h-full w-full"
                  />
                </div>
              </div>
              <div className="p-7">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#E1FAD6] px-3 py-1 font-mono-tabular text-xs font-semibold text-[#0A1B03]">
                  <MapPin className="h-3.5 w-3.5 text-[#0A1B03]" aria-hidden="true" />
                  <span>LIVE ROAD ROUTES</span>
                </div>
                <h3 className="mt-3 font-display text-2xl font-bold text-[#0A1B03]">
                  Trace real driving routes from Johannesburg
                </h3>
                <p className="mt-2 text-sm text-[#3F5535]">
                  Inspect road distances, live highway routes and departure logistics
                  across every province.
                </p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#0A1B03] underline decoration-[#C4E057] decoration-2 underline-offset-4">
                  <span>Open Interactive Route Map</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => onNavigatePath('/about')}
              className="veya-card-cream group cursor-pointer overflow-hidden rounded-2xl border border-[#0A1B03]/12 transition-all hover:border-[#0A1B03]/35"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden">
                <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]">
                  <DestinationMedia
                    src={EDITORIAL_IMAGES.lodgeVeranda}
                    alt="Boutique South African lodge veranda"
                    className="h-full w-full"
                  />
                </div>
              </div>
              <div className="p-7">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#E1FAD6] px-3 py-1 font-mono-tabular text-xs font-semibold text-[#0A1B03]">
                  <Compass className="h-3.5 w-3.5 text-[#0A1B03]" aria-hidden="true" />
                  <span>ABOUT VEYA ESCAPES</span>
                </div>
                <h3 className="mt-3 font-display text-2xl font-bold text-[#0A1B03]">
                  Stays and return transport in one simple plan
                </h3>
                <p className="mt-2 text-sm text-[#3F5535]">
                  See what is included, how written quotes work, and why we bundle return
                  road transport from Johannesburg.
                </p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#0A1B03] underline decoration-[#C4E057] decoration-2 underline-offset-4">
                  <span>Read Our Approach</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <div className="veya-seam-cream-to-deep h-14 sm:h-20" aria-hidden="true" />
    </div>
  );
}
