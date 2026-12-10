import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Compass, MapPin } from 'lucide-react';
import { DESTINATIONS, EDITORIAL_IMAGES, formatRands } from '../data/destinations';
import { HeroSection, type HeroSearchCriteria } from '../components/HeroSection';
import { VeyaCinemaSection } from '../components/VeyaCinemaSection';
import { DestinationMedia } from '../components/DestinationMedia';

interface HomePageProps {
  ready: boolean;
  initialSearch?: HeroSearchCriteria | null;
  onNavigatePath: (path: string) => void;
  onHeroSearch: (criteria: HeroSearchCriteria) => void;
}

export function HomePage({
  ready,
  initialSearch,
  onNavigatePath,
  onHeroSearch,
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

      <VeyaCinemaSection
        onSelectDestination={(slug) => onNavigatePath(`/destinations/${slug}`)}
      />

      {/* Curated 3-Province Editorial Preview on Outer Space */}
      <section className="border-t border-[#83969e]/25 bg-[#283e39] py-20 text-[#e2e6cf] sm:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono-tabular text-xs font-medium tracking-wider text-[#79aba1]">
                FEATURED GETAWAYS
              </p>
              <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#f3f5ea]">
                Nine provinces. Endless contrast.
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigatePath('/destinations')}
              className="group inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#79aba1] whitespace-nowrap transition-colors hover:text-[#e2e6cf]"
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
                className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#83969e]/25 bg-[#314b45] transition-colors hover:border-[#79aba1]"
              >
                <div className="aspect-[4/3] w-full overflow-hidden">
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
                    <div className="flex items-center gap-2 font-mono-tabular text-xs text-[#79aba1]">
                      <span>{dest.province}</span>
                      <span aria-hidden="true">·</span>
                      <span>{dest.nights} nights</span>
                    </div>
                    <h3 className="mt-2 font-display text-xl font-semibold text-[#f3f5ea] transition-colors group-hover:text-[#79aba1]">
                      {dest.name}
                    </h3>
                    <p className="mt-2 text-sm text-[#e2e6cf]/80">{dest.subtitle}</p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#83969e]/25 pt-4">
                    <span className="font-mono-tabular text-lg font-medium text-[#f3f5ea]">
                      {formatRands(dest.price)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#79aba1]">
                      <span>Explore</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Split Editorial Preview on Kidnapper */}
      <section className="bg-[#e2e6cf] py-20 text-[#283e39] sm:py-24">
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-8 px-5 sm:px-8 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => onNavigatePath('/routes')}
            className="group cursor-pointer overflow-hidden rounded-2xl border border-[#83969e]/35 bg-[#f4f6ec] shadow-sm transition-colors hover:border-[#283e39]"
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden">
              <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]">
                <DestinationMedia
                  src={EDITORIAL_IMAGES.coastalDrive}
                  alt="Scenic South African coastal road"
                  className="h-full w-full"
                />
              </div>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#f4f6ec] via-transparent to-transparent" />
            </div>
            <div className="p-7">
              <div className="flex items-center gap-2 font-mono-tabular text-xs font-semibold text-[#283e39]">
                <MapPin className="h-3.5 w-3.5 text-[#79aba1]" aria-hidden="true" />
                <span>LIVE ROAD ROUTES</span>
              </div>
              <h3 className="mt-2 font-display text-2xl font-bold text-[#283e39]">
                Trace real driving routes from Johannesburg
              </h3>
              <p className="mt-2 text-sm text-[#4a5b58]">
                Inspect road distances, live highway routes and departure logistics across
                every province.
              </p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#283e39] underline decoration-[#79aba1] decoration-2 underline-offset-4">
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
            className="group cursor-pointer overflow-hidden rounded-2xl border border-[#83969e]/35 bg-[#f4f6ec] shadow-sm transition-colors hover:border-[#283e39]"
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden">
              <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]">
                <DestinationMedia
                  src={EDITORIAL_IMAGES.lodgeVeranda}
                  alt="Boutique South African lodge veranda"
                  className="h-full w-full"
                />
              </div>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#f4f6ec] via-transparent to-transparent" />
            </div>
            <div className="p-7">
              <div className="flex items-center gap-2 font-mono-tabular text-xs font-semibold text-[#283e39]">
                <Compass className="h-3.5 w-3.5 text-[#79aba1]" aria-hidden="true" />
                <span>ABOUT VEYA ESCAPES</span>
              </div>
              <h3 className="mt-2 font-display text-2xl font-bold text-[#283e39]">
                Stays and return transport in one simple plan
              </h3>
              <p className="mt-2 text-sm text-[#4a5b58]">
                See what is included, how written quotes work, and why we bundle return
                road transport from Johannesburg.
              </p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#283e39] underline decoration-[#79aba1] decoration-2 underline-offset-4">
                <span>Read Our Approach</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
