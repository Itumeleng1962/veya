import { motion } from 'motion/react';
import { ArrowUpRight, Check, Compass, ShieldCheck, Truck } from 'lucide-react';
import { EDITORIAL_IMAGES } from '../data/destinations';
import { DestinationMedia } from '../components/DestinationMedia';

interface AboutPageProps {
  onNavigatePath: (path: string) => void;
}

const PILLARS = [
  {
    icon: Truck,
    title: 'Integrated Johannesburg Transport',
    body: 'Every getaway estimate builds return road transfers from an agreed Johannesburg hub directly into the trip plan—no separate shuttle hunting.',
  },
  {
    icon: Compass,
    title: 'All Nine Provinces, 3–5 Nights',
    body: 'From quick three-night Bushveld and Magaliesberg resets to unhurried five-night Garden Route, Sunshine Coast, and Kalahari escapes.',
  },
  {
    icon: ShieldCheck,
    title: 'Written Confirmation First',
    body: 'We collect zero upfront payments on this site. Every accommodation property, room allocation, and exact pickup point is confirmed in writing first.',
  },
];

export function AboutPage({ onNavigatePath }: AboutPageProps) {
  return (
    <div className="min-h-screen bg-[#162925] text-[#e2e6cf]">
      {/* Dedicated Photographic Page Hero */}
      <section className="relative overflow-hidden bg-[#203430] py-16 text-[#e2e6cf] sm:py-24">
        <div className="pointer-events-none absolute inset-0">
          <DestinationMedia
            src={EDITORIAL_IMAGES.lodgeVeranda}
            alt="Boutique South African lodge veranda overlooking bushveld"
            priority
            className="h-full w-full"
          />
        </div>
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0d221f]/75 via-[#0d221f]/35 to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#203430] to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8">
          <p className="font-mono-tabular text-xs font-medium tracking-wider text-[#79aba1]">
            ABOUT VEYA ESCAPES
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-[clamp(2.4rem,5vw,4.25rem)] font-bold leading-[1.03] tracking-[-0.035em] text-[#f3f5ea]">
            Stays and return transport in one calm rhythm.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#e2e6cf]/85 sm:text-lg">
            Veya Escapes strips away fragmented weekend planning across South Africa. One
            clear per-person sharing baseline pairs curated 3–5 night stays with return
            road transport from Johannesburg.
          </p>
        </div>
      </section>

      <div className="veya-seam-dark-to-cream h-14 sm:h-20" aria-hidden="true" />

      {/* Editorial Inclusions Band */}
      <section className="veya-band-cream py-16 text-[#253b36] sm:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5"
            >
              <p className="font-mono-tabular text-xs font-medium tracking-wider text-[#2c584f]">
                THE VEYA STANDARD
              </p>
              <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#253b36]">
                Transparent packages, zero guesswork.
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#425551]">
                Rather than forcing travellers to juggle separate car hire, transfers, and
                room bookings, every getaway concept presents a unified baseline—while
                leaving guided excursions and dining completely open to your taste.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7"
            >
              <div className="veya-card-cream rounded-2xl border border-[#283e39]/12 p-7">
                <h3 className="font-display text-lg font-semibold text-[#253b36]">
                  Included in every estimate
                </h3>
                <ul className="mt-5 space-y-3 text-sm text-[#425551]">
                  {[
                    '3, 4, or 5 nights arranged accommodation',
                    'Free return road transport from Johannesburg',
                    'Confirmed Gauteng pickup & drop-off schedule',
                    'Two-person sharing base pricing structure',
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#2c584f]"
                        aria-hidden="true"
                      />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-[#283e39]/12 bg-gradient-to-br from-[#dce3cf]/90 to-[#cfd8c5]/90 p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]">
                <h3 className="font-display text-lg font-semibold text-[#253b36]">
                  Confirmed prior to booking
                </h3>
                <ul className="mt-5 space-y-3 text-sm text-[#425551]">
                  <li>
                    Displayed figures are indicative planning rates subject to dates,
                    group size, and property availability.
                  </li>
                  <li>
                    Meals, national park conservation fees, and optional activities remain
                    flexible unless itemised on your written quote.
                  </li>
                  <li>
                    No payment is collected online until rooms and vehicle logistics are
                    confirmed in writing.
                  </li>
                </ul>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <div className="veya-seam-cream-to-deep h-14 sm:h-20" aria-hidden="true" />

      {/* Three Operational Pillars on Outer Space */}
      <section className="veya-band-deep py-20 text-[#e2e6cf]">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <motion.div
                  key={pillar.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  className="veya-card-dark rounded-2xl border border-[#79aba1]/20 p-7"
                >
                  <Icon className="h-5 w-5 text-[#79aba1]" aria-hidden="true" />
                  <h3 className="mt-4 font-display text-xl font-semibold text-[#f3f5ea]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#e2e6cf]/80">
                    {pillar.body}
                  </p>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigatePath('/destinations')}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#79aba1] px-6 py-3 text-sm font-bold text-[#182824] transition-colors hover:bg-[#8ec0b6]"
            >
              <span>Browse 9 Provinces</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigatePath('/enquire')}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#83969e]/45 bg-[#314b45] px-6 py-3 text-sm font-semibold text-[#e2e6cf] transition-colors hover:border-[#79aba1]"
            >
              <span>Plan Your Escape</span>
              <ArrowUpRight className="h-4 w-4 text-[#79aba1]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
