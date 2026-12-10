import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, LayoutGrid, List, RotateCcw, Search } from 'lucide-react';
import {
  DESTINATIONS,
  EDITORIAL_IMAGES,
  formatRands,
  type DestinationCategory,
} from '../data/destinations';
import { DestinationMedia } from '../components/DestinationMedia';
import type { HeroSearchCriteria } from '../components/HeroSection';

interface DestinationsPageProps {
  initialProvince?: string;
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
  searchCriteria = null,
  onClearSearch,
  onSelectDestination,
}: DestinationsPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [filterProvince, setFilterProvince] = useState<string>(initialProvince);
  const [filterNights, setFilterNights] = useState<string>('');
  const [filterBudget, setFilterBudget] = useState<string>('');
  const [queryText, setQueryText] = useState<string>(searchCriteria?.query ?? '');
  const [viewMode, setViewMode] = useState<'bento' | 'index'>('bento');

  useEffect(() => {
    setSelectedCategory('All');
    setFilterProvince(initialProvince);
    setFilterNights('');
    setFilterBudget('');
  }, [initialProvince]);

  useEffect(() => {
    setQueryText(searchCriteria?.query ?? '');
  }, [searchCriteria]);

  const filtered = DESTINATIONS.filter((item) => {
    if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
    if (filterProvince && item.province !== filterProvince) return false;
    if (filterNights && item.nights !== Number(filterNights)) return false;
    if (filterBudget && item.price > Number(filterBudget)) return false;
    if (queryText.trim()) {
      const q = queryText.trim().toLowerCase();
      const matches =
        item.place.toLowerCase().includes(q) ||
        item.province.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.distanceLabel.toLowerCase().includes(q);
      if (!matches) return false;
    }
    return true;
  });

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    Boolean(filterProvince) ||
    Boolean(filterNights) ||
    Boolean(filterBudget) ||
    Boolean(queryText.trim());

  const clearAll = () => {
    setSelectedCategory('All');
    setFilterProvince('');
    setFilterNights('');
    setFilterBudget('');
    setQueryText('');
    onClearSearch?.();
  };

  return (
    <div className="min-h-screen bg-[#283e39] text-[#e2e6cf]">
      {/* Dedicated Page Header Banner */}
      <section className="relative overflow-hidden border-b border-[#83969e]/25 bg-[#283e39] py-16 text-[#e2e6cf] sm:py-24">
        <div className="pointer-events-none absolute inset-0 opacity-40">
          <DestinationMedia
            src={EDITORIAL_IMAGES.coastalDrive}
            alt="South African coastal mountain pass"
            priority
            className="h-full w-full"
          />
        </div>
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#283e39]/85 via-[#283e39]/75 to-[#283e39]"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8">
          <p className="font-mono-tabular text-xs font-medium tracking-wider text-[#79aba1]">
            DESTINATION ATLAS · ALL 9 PROVINCES
          </p>
          <h1 className="mt-3 font-display text-[clamp(2.4rem,5vw,4.25rem)] font-bold leading-[1.03] tracking-[-0.035em] text-[#f3f5ea]">
            {queryText.trim()
              ? `Accommodations in ${queryText.trim()}`
              : 'Explore everywhere in South Africa.'}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#e2e6cf]/85 sm:text-lg">
            Filter curated 3–5 night getaways by landscape, province, trip length, or
            estimated per-person budget. Every escape includes accommodation and free
            return transport from Johannesburg.
          </p>

          {searchCriteria && (
            <div className="mt-6 flex flex-wrap items-center gap-4 rounded-xl border border-[#79aba1]/50 bg-[#1e302c]/90 px-4 py-3 text-xs text-[#e2e6cf]">
              <span className="font-semibold text-[#79aba1]">Active search:</span>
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
                className="ml-auto font-semibold text-[#79aba1] underline underline-offset-4 hover:text-[#e2e6cf]"
              >
                Show all provinces
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Filter Studio & Grid */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="flex flex-col gap-5 border-b border-[#83969e]/25 pb-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div
                role="tablist"
                aria-label="Destination categories"
                className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#83969e]/25 bg-[#1e302c] p-1.5"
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
                      className={`relative min-h-10 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#79aba1] ${
                        active ? 'text-[#182824]' : 'text-[#e2e6cf]/75 hover:text-[#f3f5ea]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="destinations-cat-pill"
                          transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-[#79aba1]"
                        />
                      )}
                      <span className="relative z-10">{category}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-[#83969e]/25 bg-[#1e302c] p-1">
                <button
                  type="button"
                  onClick={() => setViewMode('bento')}
                  className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    viewMode === 'bento'
                      ? 'bg-[#79aba1] text-[#182824]'
                      : 'text-[#e2e6cf]/75 hover:text-[#f3f5ea]'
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
                      ? 'bg-[#79aba1] text-[#182824]'
                      : 'text-[#e2e6cf]/75 hover:text-[#f3f5ea]'
                  }`}
                >
                  <List className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Rate Index</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <span className="font-mono-tabular text-xs text-[#e2e6cf]/70">
                Showing {filtered.length} of {DESTINATIONS.length} escapes
              </span>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#83969e]"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    aria-label="Search destination or province"
                    value={queryText}
                    onChange={(e) => setQueryText(e.target.value)}
                    placeholder="Search Cape Town, Knysna..."
                    className="h-10 w-48 rounded-lg border border-[#83969e]/35 bg-[#1e302c] pl-8 pr-3 text-xs font-medium text-[#e2e6cf] placeholder:text-[#83969e] focus:border-[#79aba1] focus:outline-none"
                  />
                </div>

                <select
                  aria-label="Filter by province"
                  value={filterProvince}
                  onChange={(e) => setFilterProvince(e.target.value)}
                  className="h-10 rounded-lg border border-[#83969e]/35 bg-[#1e302c] px-3 text-xs font-medium text-[#e2e6cf] focus:border-[#79aba1] focus:outline-none"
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
                  className="h-10 rounded-lg border border-[#83969e]/35 bg-[#1e302c] px-3 text-xs font-medium text-[#e2e6cf] focus:border-[#79aba1] focus:outline-none"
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
                  className="h-10 rounded-lg border border-[#83969e]/35 bg-[#1e302c] px-3 text-xs font-medium text-[#e2e6cf] focus:border-[#79aba1] focus:outline-none"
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
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#83969e]/35 bg-[#1e302c] px-3 text-xs font-semibold text-[#e2e6cf] whitespace-nowrap transition-colors hover:border-[#79aba1] hover:text-[#79aba1]"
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
                className="mt-10 rounded-2xl border border-[#83969e]/25 bg-[#314b45] px-6 py-16 text-center"
              >
                <h3 className="font-display text-2xl font-semibold text-[#f3f5ea]">
                  No escapes match this combination.
                </h3>
                <p className="mt-2 text-sm text-[#e2e6cf]/75">
                  Reset your filters to explore all South African destinations.
                </p>
                <button
                  type="button"
                  onClick={clearAll}
                  className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#79aba1] px-5 py-2.5 text-xs font-bold text-[#182824]"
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
                        className={`group flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-[#83969e]/25 bg-[#314b45] transition-colors hover:border-[#79aba1] ${spanClass}`}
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
                          <div
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#314b45] via-transparent to-transparent"
                            aria-hidden="true"
                          />
                        </div>

                        <div className="flex flex-1 flex-col justify-between p-6">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-xs text-[#79aba1]">
                              <span>{item.province}</span>
                              <span aria-hidden="true">·</span>
                              <span>{item.nights} nights</span>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#e2e6cf]/65">{item.tag}</span>
                            </div>

                            <h2 className="mt-2.5 font-display text-2xl font-semibold tracking-tight text-[#f3f5ea] transition-colors group-hover:text-[#79aba1]">
                              {item.name}
                            </h2>

                            <p className="mt-2 text-sm leading-relaxed text-[#e2e6cf]/80">
                              {item.subtitle}
                            </p>
                          </div>

                          <div className="mt-6 flex items-end justify-between border-t border-[#83969e]/25 pt-4">
                            <div>
                              <span className="block text-[11px] text-[#e2e6cf]/65">
                                From / person sharing · Free return transport
                              </span>
                              <span className="font-mono-tabular text-xl font-medium text-[#f3f5ea]">
                                {formatRands(item.price)}
                              </span>
                            </div>

                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#79aba1]">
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
                className="mt-10 overflow-x-auto rounded-2xl border border-[#83969e]/25 bg-[#314b45]"
              >
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead className="border-b border-[#83969e]/25 font-mono-tabular text-[11px] uppercase tracking-wider text-[#e2e6cf]/65">
                    <tr>
                      <th className="px-6 py-4">Getaway</th>
                      <th className="px-6 py-4">Province</th>
                      <th className="px-6 py-4">Region</th>
                      <th className="px-6 py-4">Duration</th>
                      <th className="px-6 py-4 text-right">Estimate (PP)</th>
                      <th className="px-6 py-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#83969e]/20">
                    {filtered.map((item) => (
                      <tr
                        key={item.slug}
                        onClick={() => onSelectDestination(item.slug)}
                        className="cursor-pointer transition-colors hover:bg-[#283e39]"
                      >
                        <td className="px-6 py-4 font-semibold text-[#f3f5ea]">
                          {item.name}
                        </td>
                        <td className="px-6 py-4 text-[#e2e6cf]/80">{item.province}</td>
                        <td className="px-6 py-4 text-xs text-[#e2e6cf]/65">
                          {item.distanceLabel}
                        </td>
                        <td className="px-6 py-4 font-mono-tabular text-xs text-[#e2e6cf]/80">
                          {item.nights} nights
                        </td>
                        <td className="px-6 py-4 text-right font-mono-tabular font-medium text-[#79aba1]">
                          {formatRands(item.price)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectDestination(item.slug);
                            }}
                            className="inline-flex min-h-9 items-center gap-1 text-xs font-semibold text-[#e2e6cf] hover:text-[#79aba1] hover:underline"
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
