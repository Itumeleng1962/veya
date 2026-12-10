import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import {
  ArrowDown,
  ArrowUpRight,
  Calendar,
  ChevronDown,
  MapPin,
  Minus,
  Plus,
  Search,
  Users,
  X,
} from 'lucide-react';
import { DESTINATIONS, formatRands, type Destination } from '../data/destinations';
import { DestinationMedia } from './DestinationMedia';

export interface HeroSearchCriteria {
  query: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  rooms: number;
}

interface HeroSectionProps {
  ready: boolean;
  initialSearch?: HeroSearchCriteria | null;
  onExploreAtlas: () => void;
  onSelectDestination: (destination: Destination) => void;
  onSearch: (criteria: HeroSearchCriteria) => void;
}

const HERO_SLIDES = DESTINATIONS.filter((d) => Boolean(d.image)).slice(0, 6);

function addDaysIso(baseIso: string, days: number): string {
  const base = baseIso ? new Date(`${baseIso}T00:00:00`) : new Date();
  base.setDate(base.getDate() + days);
  return base.toISOString().split('T')[0];
}

function formatShortDate(iso: string): string {
  if (!iso) return '';
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-ZA', {
    day: 'numeric',
    month: 'short',
  });
}

export function HeroSection({
  ready,
  initialSearch,
  onExploreAtlas,
  onSelectDestination,
  onSearch,
}: HeroSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const searchBarRef = useRef<HTMLFormElement>(null);

  const [query, setQuery] = useState(initialSearch?.query ?? '');
  const [checkIn, setCheckIn] = useState(initialSearch?.checkIn ?? '');
  const [checkOut, setCheckOut] = useState(initialSearch?.checkOut ?? '');
  const [adults, setAdults] = useState(initialSearch?.adults ?? 2);
  const [children, setChildren] = useState(initialSearch?.children ?? 0);
  const [rooms, setRooms] = useState(initialSearch?.rooms ?? 1);

  const [openPanel, setOpenPanel] = useState<'place' | 'dates' | 'occupancy' | null>(null);

  const todayIso = new Date().toISOString().split('T')[0];
  const minCheckOutIso = checkIn ? addDaysIso(checkIn, 1) : addDaysIso(todayIso, 1);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end start'],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.07]);

  useEffect(() => {
    if (!ready) return;
    const interval = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(interval);
  }, [ready]);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (searchBarRef.current && !searchBarRef.current.contains(event.target as Node)) {
        setOpenPanel(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenPanel(null);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const current = HERO_SLIDES[activeIndex];
  const trimmedQuery = query.trim();
  const headingPlace = trimmedQuery || 'South Africa';

  const matchingSuggestions = DESTINATIONS.filter((dest) => {
    if (!trimmedQuery) return true;
    const q = trimmedQuery.toLowerCase();
    return (
      dest.place.toLowerCase().includes(q) ||
      dest.province.toLowerCase().includes(q) ||
      dest.name.toLowerCase().includes(q)
    );
  });

  const handleQuickNights = (nights: number) => {
    const start = checkIn || addDaysIso(todayIso, 7);
    setCheckIn(start);
    setCheckOut(addDaysIso(start, nights));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setOpenPanel(null);
    onSearch({
      query: trimmedQuery,
      checkIn,
      checkOut,
      adults,
      children,
      rooms,
    });
  };

  const occupancyLabel = `${adults} ${adults === 1 ? 'adult' : 'adults'} · ${children} ${
    children === 1 ? 'child' : 'children'
  } · ${rooms} ${rooms === 1 ? 'room' : 'rooms'}`;

  return (
    <section
      id="showcase"
      ref={stageRef}
      className="relative flex min-h-[calc(100vh-6.75rem)] flex-col justify-between overflow-visible bg-[#162925]"
    >
      {/* Full-Bleed Crossfading Photographic Backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          style={{ y: bgY, scale: bgScale }}
          className="absolute inset-0 will-change-transform"
        >
          <AnimatePresence mode="sync">
            <motion.div
              key={current.slug}
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0"
            >
              <DestinationMedia
                src={current.image}
                alt={current.name}
                subtitle={current.province}
                priority
                className="h-full w-full"
              />
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Light Edge Scrims for Text Contrast — keeps photography crisp and clear */}
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#0d221f]/50 via-transparent to-[#162925]/70"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#0d221f]/55 via-[#0d221f]/20 to-transparent"
          aria-hidden="true"
        />
      </div>

      {/* Top Editorial Coordinate Strip */}
      <div className="relative z-10 mx-auto w-full max-w-[1320px] px-5 pt-7 sm:px-8 sm:pt-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-center justify-between gap-4 border-b border-[#83969e]/30 pb-4 text-xs text-[#e2e6cf]/85"
        >
          <span>Departing Johannesburg · All 9 South African Provinces</span>
          <span className="font-mono-tabular text-[#79aba1]">
            {current.coordinates} · {current.distanceLabel}
          </span>
        </motion.div>
      </div>

      {/* Central Booking.com-Style Hero Stage */}
      <div className="relative z-20 mx-auto my-auto w-full max-w-[1320px] px-5 py-10 sm:px-8 sm:py-12">
        <div className="max-w-4xl">
          <div className="overflow-hidden">
            <motion.h1
              initial={{ y: '100%', opacity: 0 }}
              animate={ready ? { y: 0, opacity: 1 } : {}}
              transition={{ duration: 0.72, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-[clamp(2.35rem,5.4vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.035em] text-[#f3f5ea] drop-shadow-[0_2px_14px_rgba(7,19,17,0.7)]"
            >
              Accommodations in {headingPlace}
            </motion.h1>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 max-w-2xl text-base leading-relaxed text-[#f3f5ea] drop-shadow-[0_1px_10px_rgba(7,19,17,0.75)] sm:text-xl"
          >
            Find the accommodations that appeal to you the most
          </motion.p>
        </div>

        {/* Booking-Style Multi-Field Search Bar */}
        <motion.form
          ref={searchBarRef}
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 16 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="relative mt-8 rounded-2xl border border-[#79aba1]/60 bg-[#152925] p-1.5 shadow-[0_24px_60px_-15px_rgba(7,19,17,0.75)]"
        >
          <div className="grid grid-cols-1 gap-1 lg:grid-cols-12">
            {/* Field 1: Destination */}
            <div className="relative lg:col-span-4">
              <div className="flex h-full min-h-[62px] items-center gap-3 rounded-xl bg-[#f5f7ee]/95 px-4 py-2.5 text-[#253b36] transition-colors focus-within:bg-[#fafbf6]">
                <MapPin
                  className="h-5 w-5 shrink-0 text-[#283e39]"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor="hero-destination-input"
                    className="block text-[11px] font-semibold text-[#55696c]"
                  >
                    Destination
                  </label>
                  <input
                    id="hero-destination-input"
                    type="text"
                    value={query}
                    onFocus={() => setOpenPanel('place')}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setOpenPanel('place');
                    }}
                    placeholder="Where are you going? (e.g. Cape Town, Knysna, Drakensberg)"
                    className="w-full bg-transparent text-sm font-semibold text-[#283e39] placeholder:text-[#83969e] focus:outline-none"
                  />
                </div>
                {query && (
                  <button
                    type="button"
                    aria-label="Clear destination"
                    onClick={() => {
                      setQuery('');
                      setOpenPanel('place');
                    }}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#55696c] transition-colors hover:bg-[#e2e6cf] hover:text-[#283e39]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <AnimatePresence>
                {openPanel === 'place' && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute left-0 right-0 top-[calc(100%+8px)] z-40 max-h-72 overflow-y-auto rounded-xl border border-[#83969e]/45 bg-[#f4f6ec] p-2 text-[#283e39] shadow-2xl"
                  >
                    <p className="px-3 py-1.5 font-mono-tabular text-[11px] font-medium text-[#55696c]">
                      Popular South African stays
                    </p>
                    {(matchingSuggestions.length > 0
                      ? matchingSuggestions
                      : DESTINATIONS
                    ).map((dest) => (
                      <button
                        key={dest.slug}
                        type="button"
                        onClick={() => {
                          setQuery(dest.place);
                          const slideIdx = HERO_SLIDES.findIndex(
                            (s) => s.slug === dest.slug,
                          );
                          if (slideIdx >= 0) setActiveIndex(slideIdx);
                          setOpenPanel(null);
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-[#e2e6cf]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <MapPin
                            className="h-4 w-4 shrink-0 text-[#79aba1]"
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#283e39]">
                              {dest.place}
                            </p>
                            <p className="truncate text-xs text-[#55696c]">
                              {dest.province} · {dest.nights} nights
                            </p>
                          </div>
                        </div>
                        <span className="ml-3 shrink-0 font-mono-tabular text-xs font-semibold text-[#283e39]">
                          {formatRands(dest.price)}
                        </span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Field 2: Select dates (Check-in — Check-out) */}
            <div className="relative lg:col-span-3">
              <button
                type="button"
                aria-expanded={openPanel === 'dates'}
                onClick={() =>
                  setOpenPanel((prev) => (prev === 'dates' ? null : 'dates'))
                }
                className="flex h-full min-h-[62px] w-full items-center gap-3 rounded-xl bg-[#f5f7ee]/95 px-4 py-2.5 text-left text-[#253b36] transition-colors hover:bg-[#fafbf6] focus-visible:outline-2 focus-visible:outline-[#283e39]"
              >
                <Calendar
                  className="h-5 w-5 shrink-0 text-[#283e39]"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <span className="block text-[11px] font-semibold text-[#55696c]">
                    Select dates
                  </span>
                  <span className="mt-0.5 block truncate text-sm font-semibold text-[#283e39]">
                    {checkIn ? formatShortDate(checkIn) : 'Check-in date'}{' '}
                    <span className="text-[#83969e]">—</span>{' '}
                    {checkOut ? formatShortDate(checkOut) : 'Check-out date'}
                  </span>
                </div>
              </button>

              <AnimatePresence>
                {openPanel === 'dates' && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute left-0 right-0 top-[calc(100%+8px)] z-40 rounded-xl border border-[#83969e]/45 bg-[#f4f6ec] p-4 text-[#283e39] shadow-2xl sm:min-w-[340px]"
                  >
                    <p className="text-xs font-semibold text-[#283e39]">
                      Select your stay dates
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="hero-checkin"
                          className="block text-[11px] font-semibold text-[#55696c]"
                        >
                          Check-in date
                        </label>
                        <input
                          id="hero-checkin"
                          type="date"
                          min={todayIso}
                          value={checkIn}
                          onChange={(e) => {
                            const nextIn = e.target.value;
                            setCheckIn(nextIn);
                            if (checkOut && nextIn && checkOut <= nextIn) {
                              setCheckOut(addDaysIso(nextIn, 3));
                            }
                          }}
                          className="mt-1 h-10 w-full rounded-lg border border-[#83969e]/50 bg-white px-2.5 text-xs font-medium text-[#283e39] focus:border-[#283e39] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="hero-checkout"
                          className="block text-[11px] font-semibold text-[#55696c]"
                        >
                          Check-out date
                        </label>
                        <input
                          id="hero-checkout"
                          type="date"
                          min={minCheckOutIso}
                          value={checkOut}
                          onChange={(e) => setCheckOut(e.target.value)}
                          className="mt-1 h-10 w-full rounded-lg border border-[#83969e]/50 bg-white px-2.5 text-xs font-medium text-[#283e39] focus:border-[#283e39] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {[3, 4, 5].map((nights) => (
                        <button
                          key={nights}
                          type="button"
                          onClick={() => handleQuickNights(nights)}
                          className="min-h-8 rounded-lg border border-[#83969e]/45 bg-white px-2.5 py-1 text-xs font-semibold text-[#283e39] transition-colors hover:border-[#79aba1] hover:bg-[#e2e6cf]"
                        >
                          {nights} nights
                        </button>
                      ))}
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#83969e]/30 pt-3">
                      <button
                        type="button"
                        onClick={() => {
                          setCheckIn('');
                          setCheckOut('');
                        }}
                        className="text-xs font-semibold text-[#55696c] hover:text-[#283e39]"
                      >
                        Clear dates
                      </button>
                      <button
                        type="button"
                        onClick={() => setOpenPanel(null)}
                        className="min-h-9 rounded-lg bg-[#283e39] px-4 py-1.5 text-xs font-bold text-[#e2e6cf] transition-colors hover:bg-[#1e302c]"
                      >
                        Done
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Field 3: Select occupancy */}
            <div className="relative lg:col-span-3">
              <button
                type="button"
                aria-expanded={openPanel === 'occupancy'}
                onClick={() =>
                  setOpenPanel((prev) => (prev === 'occupancy' ? null : 'occupancy'))
                }
                className="flex h-full min-h-[62px] w-full items-center justify-between gap-2 rounded-xl bg-[#f5f7ee]/95 px-4 py-2.5 text-left text-[#253b36] transition-colors hover:bg-[#fafbf6] focus-visible:outline-2 focus-visible:outline-[#283e39]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Users
                    className="h-5 w-5 shrink-0 text-[#283e39]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <span className="block text-[11px] font-semibold text-[#55696c]">
                      Select occupancy
                    </span>
                    <span className="mt-0.5 block truncate text-sm font-semibold text-[#283e39]">
                      {occupancyLabel}
                    </span>
                  </div>
                </div>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#55696c] transition-transform duration-150 ${
                    openPanel === 'occupancy' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              <AnimatePresence>
                {openPanel === 'occupancy' && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute left-0 right-0 top-[calc(100%+8px)] z-40 rounded-xl border border-[#83969e]/45 bg-[#f4f6ec] p-4 text-[#283e39] shadow-2xl sm:min-w-[300px]"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold text-[#283e39]">Adults</p>
                          <p className="text-xs text-[#55696c]">Ages 13 or above</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            aria-label="Decrease adults"
                            onClick={() => setAdults((v) => Math.max(1, v - 1))}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#83969e]/50 bg-white text-[#283e39] hover:border-[#283e39]"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="w-6 text-center font-mono-tabular text-sm font-semibold">
                            {adults}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase adults"
                            onClick={() => setAdults((v) => Math.min(20, v + 1))}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#83969e]/50 bg-white text-[#283e39] hover:border-[#283e39]"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold text-[#283e39]">Children</p>
                          <p className="text-xs text-[#55696c]">Ages 0–12</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            aria-label="Decrease children"
                            onClick={() => setChildren((v) => Math.max(0, v - 1))}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#83969e]/50 bg-white text-[#283e39] hover:border-[#283e39]"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="w-6 text-center font-mono-tabular text-sm font-semibold">
                            {children}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase children"
                            onClick={() => setChildren((v) => Math.min(10, v + 1))}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#83969e]/50 bg-white text-[#283e39] hover:border-[#283e39]"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold text-[#283e39]">Rooms</p>
                          <p className="text-xs text-[#55696c]">Suites or lodge rooms</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            aria-label="Decrease rooms"
                            onClick={() => setRooms((v) => Math.max(1, v - 1))}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#83969e]/50 bg-white text-[#283e39] hover:border-[#283e39]"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="w-6 text-center font-mono-tabular text-sm font-semibold">
                            {rooms}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase rooms"
                            onClick={() => setRooms((v) => Math.min(10, v + 1))}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#83969e]/50 bg-white text-[#283e39] hover:border-[#283e39]"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 border-t border-[#83969e]/30 pt-3">
                      <button
                        type="button"
                        onClick={() => setOpenPanel(null)}
                        className="min-h-10 w-full rounded-lg bg-[#283e39] px-4 py-2 text-xs font-bold text-[#e2e6cf] transition-colors hover:bg-[#1e302c]"
                      >
                        Done
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Field 4: Search Submit CTA */}
            <div className="lg:col-span-2">
              <button
                type="submit"
                className="flex h-full min-h-[62px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-[#2b443e] to-[#192d29] px-5 py-3 text-sm font-bold text-[#e2e6cf] whitespace-nowrap transition-all hover:from-[#325049] hover:to-[#203833] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#79aba1]"
              >
                <Search className="h-4 w-4 text-[#79aba1]" aria-hidden="true" />
                <span>Search</span>
              </button>
            </div>
          </div>
        </motion.form>

        {/* Secondary Hero Action Links */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 flex flex-wrap items-center gap-5"
        >
          <button
            type="button"
            onClick={onExploreAtlas}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#79aba1] px-5 py-2.5 text-sm font-bold text-[#182824] whitespace-nowrap transition-colors hover:bg-[#8ec0b6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#79aba1]"
          >
            <span>Explore All 9 Provinces</span>
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onSelectDestination(current)}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#83969e]/50 bg-[#182c28] px-5 py-2.5 text-sm font-semibold text-[#e2e6cf] whitespace-nowrap transition-colors hover:border-[#79aba1] hover:bg-[#253b36]"
          >
            <span>
              Inspect {current.place} · {formatRands(current.price)}
            </span>
            <ArrowUpRight className="h-4 w-4 text-[#79aba1]" aria-hidden="true" />
          </button>
        </motion.div>
      </div>

      {/* Bottom Interactive Chapter Switcher Rail */}
      <div className="relative z-10 mx-auto w-full max-w-[1320px] px-5 pb-8 sm:px-8">
        <div
          role="tablist"
          aria-label="Hero destination showcase"
          className="grid grid-cols-2 gap-3 border-t border-[#83969e]/30 pt-5 sm:grid-cols-3 lg:grid-cols-6"
        >
          {HERO_SLIDES.map((slide, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={slide.slug}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveIndex(idx)}
                className="group relative flex flex-col items-start text-left focus-visible:outline-2 focus-visible:outline-[#79aba1]"
              >
                <div className="mb-2.5 h-[2px] w-full overflow-hidden bg-[#83969e]/30">
                  {isActive ? (
                    <motion.div
                      key={`progress-${slide.slug}-${activeIndex}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 6.5, ease: 'linear' }}
                      className="h-full w-full origin-left bg-[#79aba1]"
                    />
                  ) : (
                    <div className="h-full w-0 bg-[#79aba1] transition-all duration-200 group-hover:w-1/2" />
                  )}
                </div>
                <span
                  className={`font-mono-tabular text-[11px] transition-colors ${
                    isActive
                      ? 'text-[#79aba1]'
                      : 'text-[#83969e] group-hover:text-[#e2e6cf]'
                  }`}
                >
                  0{idx + 1} · {slide.province}
                </span>
                <span
                  className={`mt-0.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'text-[#f3f5ea]'
                      : 'text-[#e2e6cf]/70 group-hover:text-[#f3f5ea]'
                  }`}
                >
                  {slide.place}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
