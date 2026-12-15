import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, LayoutGrid, List, RotateCcw, Search } from 'lucide-react';
import {
  DESTINATIONS,
  EDITORIAL_IMAGES,
  formatRands,
  type DestinationCategory,
  type ExperienceGroup,
  type TravelStyleGroup,
} from '../data/destinations';
import { DestinationMedia } from '../components/DestinationMedia';
import type { HeroSearchCriteria } from '../components/HeroSection';

interface DestinationsPageProps {
  initialProvince?: string;
  initialExperience?: ExperienceGroup | '';
  initialStyle?: TravelStyleGroup | '';
  searchCriteria?: HeroSearchCriteria | null;
  onClearSearch?: () => void;
  onSelectDestination: (slug: string) => void;
}

const CATEGORIES: ('All' | DestinationCategory)[] = [
  'All',
  'Coast & beaches',
  'Mountains & nature',
  'Bush & wildlife',
  'Lakeside & leisure',
  'Spa & relaxation',
  'Wild landscapes',
];

const PROVINCES = Array.from(new Set(DESTINATIONS.map((d) => d.province))).sort();

function getBentoSpan(index: number, total: number): string {
  if (total <= 2) return 'lg:col-span-6';
  const pattern = index % 5;
  if (pattern === 0) return 'lg:col-span-7';
  if (pattern === 1) return 'lg:col-span-5';
  return 'lg:col-span-4';
}

export function DestinationsPage({
  initialProvince = '',
  initialExperience = '',
  initialStyle = '',
  searchCriteria = null,
  onClearSearch,
  onSelectDestination,
}: DestinationsPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [filterProvince, setFilterProvince] = useState<string>(initialProvince);
  const [filterExperience, setFilterExperience] = useState<string>(initialExperience);
  const [filterStyle, setFilterStyle] = useState<string>(initialStyle);
  const [filterNights, setFilterNights] = useState<string>('');
  const [filterBudget, setFilterBudget] = useState<string>('');
  const [queryText, setQueryText] = useState<string>(searchCriteria?.query ?? '');
  const [viewMode, setViewMode] = useState<'bento' | 'index'>('bento');

  useEffect(() => {
    setSelectedCategory('All');
    setFilterProvince(initialProvince);
    setFilterExperience(initialExperience);
    setFilterStyle(initialStyle);
    setFilterNights('');
    setFilterBudget('');
  }, [initialProvince, initialExperience, initialStyle]);

  useEffect(() => {
    setQueryText(searchCriteria?.query ?? '');
  }, [searchCriteria]);

  const filtered = DESTINATIONS.filter((item) => {
    if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
    if (filterProvince && item.province !== filterProvince) return false;
    if (filterExperience && item.experienceGroup !== filterExperience) return false;
    if (filterStyle && !item.travelStyles.includes(filterStyle as TravelStyleGroup))
      return false;
    if (filterNights && item.nights !== Number(filterNights)) return false;
    if (filterBudget && item.price > Number(filterBudget)) return false;
    if (queryText.trim()) {
      const q = queryText.trim().toLowerCase();
      const matches =
        item.place.toLowerCase().includes(q) ||
        item.province.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.propertyType.toLowerCase().includes(q) ||
        item.distanceLabel.toLowerCase().includes(q);
      if (!matches) return false;
    }
    return true;
  });

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    Boolean(filterProvince) ||
    Boolean(filterExperience) ||
    Boolean(filterStyle) ||
    Boolean(filterNights) ||
    Boolean(filterBudget) ||
    Boolean(queryText.trim());

  const clearAll = () => {
    setSelectedCategory('All');
    setFilterProvince('');
    setFilterExperience('');
    setFilterStyle('');
    setFilterNights('');
    setFilterBudget('');
    setQueryText('');
    onClearSearch?.();
  };

  return (
    <div className="min-h-screen bg-[#0A1B03] text-[#E1FAD6]">
      {/* Dedicated Page Header Banner */}
      <section className="relative overflow-hidden bg-[#13260B] py-16 text-white sm:py-24">
        <div className="pointer-events-none absolute inset-0">
          <DestinationMedia
            src={EDITORIAL_IMAGES.coastalDrive}
            alt="South African coastal mountain pass"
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
            DESTINATION ATLAS · ALL 9 PROVINCES
          </p>
          <h1 className="mt-3 font-display text-[clamp(2.4rem,5vw,4.25rem)] font-bold leading-[1.03] tracking-[-0.035em] text-white drop-shadow-[0_2px_12px_rgba(10,27,3,0.75)]">
            {queryText.trim()
              ? `Accommodations in ${queryText.trim()}`
              : 'Explore everywhere in South Africa.'}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#E1FAD6] drop-shadow-[0_1px_8px_rgba(10,27,3,0.75)] sm:text-lg">
            Filter curated 3–5 night getaways by landscape, province, trip length, or
            estimated per-person budget. Every escape includes accommodation and free
            return transport from Johannesburg.
          </p>

          {searchCriteria && (
            <div className="mt-6 flex flex-wrap items-center gap-4 rounded-xl border border-[#C4E057]/50 bg-[#0A1B03]/90 px-4 py-3 text-xs text-[#E1FAD6]">
              <span className="font-semibold text-[#C4E057]">Active search:</span>
              <span>{searchCriteria.query || 'All South Africa'}</span>
              <span aria-hidden="true">·</span>
              <span>
                {searchCriteria.checkIn || 'Flexible check-in'} —{' '}
                {searchCriteria.checkOut || 'Flexible check-out'}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {searchCriteria.adults} adults · {searchCriteria.children} children ·{' '}
                {searchCriteria.rooms} {searchCriteria.rooms === 1 ? 'room' : 'rooms'}
              </span>
              <button
                type="button"
                onClick={clearAll}
                className="ml-auto font-semibold text-[#C4E057] underline underline-offset-4 hover:text-white"
              >
                Show all provinces
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Filter Studio & Grid */}
      <section className="veya-band-dark py-12 sm:py-16">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="flex flex-col gap-5 border-b border-[#E1FAD6]/15 pb-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div
                role="tablist"
                aria-label="Destination categories"
                className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#E1FAD6]/15 bg-[#0A1B03] p-1.5"
              >
                {CATEGORIES.map((category) => {
                  const active = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(category)}
                      className={`relative min-h-10 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#C4E057] ${
                        active ? 'text-[#0A1B03]' : 'text-[#E1FAD6]/80 hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="destinations-cat-pill"
                          transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-[#C4E057]"
                        />
                      )}
                      <span className="relative z-10">{category}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-[#E1FAD6]/15 bg-[#0A1B03] p-1">
                <button
                  type="button"
                  onClick={() => setViewMode('bento')}
                  className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    viewMode === 'bento'
                      ? 'bg-[#C4E057] text-[#0A1B03]'
                      : 'text-[#E1FAD6]/80 hover:text-white'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Bento Grid</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('index')}
                  className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    viewMode === 'index'
                      ? 'bg-[#C4E057] text-[#0A1B03]'
                      : 'text-[#E1FAD6]/80 hover:text-white'
                  }`}
                >
                  <List className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Rate Index</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono-tabular text-xs text-[#B6CEA9]">
                  Showing {filtered.length} of {DESTINATIONS.length} escapes
                </span>
                {filterExperience && (
                  <span className="rounded-full bg-[#C4E057] px-2.5 py-0.5 font-mono-tabular text-[11px] font-bold text-[#0A1B03]">
                    {filterExperience}
                  </span>
                )}
                {filterStyle && (
                  <span className="rounded-full bg-[#E1FAD6] px-2.5 py-0.5 font-mono-tabular text-[11px] font-bold text-[#0A1B03]">
                    {filterStyle}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#B6CEA9]"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    aria-label="Search destination or province"
                    value={queryText}
                    onChange={(e) => setQueryText(e.target.value)}
                    placeholder="Search Cape Town, Knysna..."
                    className="h-10 w-48 rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] pl-8 pr-3 text-xs font-medium text-white placeholder:text-[#B6CEA9]/75 focus:border-[#C4E057] focus:outline-none"
                  />
                </div>

                <select
                  aria-label="Filter by province"
                  value={filterProvince}
                  onChange={(e) => setFilterProvince(e.target.value)}
                  className="h-10 rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] px-3 text-xs font-medium text-white focus:border-[#C4E057] focus:outline-none"
                >
                  <option value="">All provinces</option>
                  {PROVINCES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter by duration"
                  value={filterNights}
                  onChange={(e) => setFilterNights(e.target.value)}
                  className="h-10 rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] px-3 text-xs font-medium text-white focus:border-[#C4E057] focus:outline-none"
                >
                  <option value="">All durations</option>
                  <option value="3">3 nights</option>
                  <option value="4">4 nights</option>
                  <option value="5">5 nights</option>
                </select>

                <select
                  aria-label="Filter by budget"
                  value={filterBudget}
                  onChange={(e) => setFilterBudget(e.target.value)}
                  className="h-10 rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] px-3 text-xs font-medium text-white focus:border-[#C4E057] focus:outline-none"
                >
                  <option value="">Any budget</option>
                  <option value="5000">Under R5,000</option>
                  <option value="7000">Under R7,000</option>
                  <option value="10000">Under R10,000</option>
                </select>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] px-3 text-xs font-semibold text-[#E1FAD6] whitespace-nowrap transition-colors hover:border-[#C4E057] hover:text-[#C4E057]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {filtered.length === 0 ? (
              <motion.div
                key="empty-dest"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="veya-card-dark mt-10 rounded-2xl border border-[#E1FAD6]/15 px-6 py-16 text-center"
              >
                <h3 className="font-display text-2xl font-semibold text-white">
                  No escapes match this combination.
                </h3>
                <p className="mt-2 text-sm text-[#E1FAD6]/80">
                  Reset your filters to explore all South African destinations.
                </p>
                <button
                  type="button"
                  onClick={clearAll}
                  className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#C4E057] px-5 py-2.5 text-xs font-bold text-[#0A1B03]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Show All Destinations</span>
                </button>
              </motion.div>
            ) : viewMode === 'bento' ? (
              <motion.div
                key="bento-dest"
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12"
              >
                <AnimatePresence mode="popLayout">
                  {filtered.map((item, idx) => {
                    const spanClass = getBentoSpan(idx, filtered.length);
                    const isWide = spanClass === 'lg:col-span-7';
                    return (
                      <motion.article
                        key={item.slug}
                        layout
                        initial={{ opacity: 0, y: 18, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{
                          duration: 0.42,
                          delay: Math.min(idx * 0.04, 0.2),
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        whileHover={{ y: -4 }}
                        onClick={() => onSelectDestination(item.slug)}
                        className={`veya-card-dark group flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-[#E1FAD6]/15 transition-all hover:border-[#C4E057] ${spanClass}`}
                      >
                        <div
                          className={`relative w-full overflow-hidden ${
                            isWide ? 'aspect-[16/10]' : 'aspect-[4/3]'
                          }`}
                        >
                          <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.05]">
                            <DestinationMedia
                              src={item.image}
                              alt={item.name}
                              subtitle={item.province}
                              className="h-full w-full"
                            />
                          </div>
                        </div>

                        <div className="flex flex-1 flex-col justify-between p-6">
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tabular text-xs text-[#C4E057]">
                              <span>
                                {item.province} · {item.nights} nights · {item.tag}
                              </span>
                              <span>★ {item.rating.toFixed(1)}</span>
                            </div>

                            <h2 className="mt-2.5 font-display text-2xl font-semibold tracking-tight text-white transition-colors group-hover:text-[#C4E057]">
                              {item.name}
                            </h2>

                            <p className="mt-1 text-xs font-medium text-[#B6CEA9]">
                              {item.propertyType}
                            </p>

                            <p className="mt-2 text-sm leading-relaxed text-[#E1FAD6]/85">
                              {item.subtitle}
                            </p>

                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {item.facilities.slice(0, 3).map((fac) => (
                                <span
                                  key={fac}
                                  className="rounded-md border border-[#E1FAD6]/15 bg-[#0A1B03] px-2 py-0.5 text-[10px] text-[#E1FAD6]/85"
                                >
                                  {fac}
                                </span>
                              ))}
                              {item.promoTag && (
                                <span className="rounded-md bg-[#E1FAD6] px-2 py-0.5 text-[10px] font-bold text-[#0A1B03]">
                                  {item.promoTag}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="mt-6 flex items-end justify-between border-t border-[#E1FAD6]/15 pt-4">
                            <div>
                              <span className="block text-[11px] text-[#B6CEA9]">
                                From / person sharing · Free return transport
                              </span>
                              <span className="font-mono-tabular text-xl font-medium text-white">
                                {formatRands(item.price)}
                              </span>
                            </div>

                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C4E057]">
                              <span>Open Page</span>
                              <ArrowUpRight
                                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                aria-hidden="true"
                              />
                            </span>
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            ) : (
              <motion.div
                key="index-dest"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="veya-card-dark mt-10 overflow-x-auto rounded-2xl border border-[#E1FAD6]/15"
              >
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead className="border-b border-[#E1FAD6]/15 font-mono-tabular text-[11px] uppercase tracking-wider text-[#B6CEA9]">
                    <tr>
                      <th className="px-6 py-4">Getaway</th>
                      <th className="px-6 py-4">Province</th>
                      <th className="px-6 py-4">Region</th>
                      <th className="px-6 py-4">Duration</th>
                      <th className="px-6 py-4 text-right">Estimate (PP)</th>
                      <th className="px-6 py-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E1FAD6]/12">
                    {filtered.map((item) => (
                      <tr
                        key={item.slug}
                        onClick={() => onSelectDestination(item.slug)}
                        className="cursor-pointer transition-colors hover:bg-[#1A3110]"
                      >
                        <td className="px-6 py-4 font-semibold text-white">
                          {item.name}
                        </td>
                        <td className="px-6 py-4 text-[#E1FAD6]/85">{item.province}</td>
                        <td className="px-6 py-4 text-xs text-[#B6CEA9]">
                          {item.distanceLabel}
                        </td>
                        <td className="px-6 py-4 font-mono-tabular text-xs text-[#E1FAD6]/85">
                          {item.nights} nights
                        </td>
                        <td className="px-6 py-4 text-right font-mono-tabular font-medium text-[#C4E057]">
                          {formatRands(item.price)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectDestination(item.slug);
                            }}
                            className="inline-flex min-h-9 items-center gap-1 text-xs font-semibold text-white hover:text-[#C4E057] hover:underline"
                          >
                            <span>View Page</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
}
