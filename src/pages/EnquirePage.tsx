import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Calendar,
  Check,
  Copy,
  Download,
  Loader2,
  MapPin,
  Minus,
  Pencil,
  Plus,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { DESTINATIONS, EDITORIAL_IMAGES, formatRands } from '../data/destinations';
import { DestinationMedia } from '../components/DestinationMedia';
import type { HeroSearchCriteria } from '../components/HeroSection';
import { useAuth } from '../context/AuthContext';

export interface EnquiryPrefill {
  destinationSlug: string;
  travellers: number;
  preferredDate: string;
  checkOutDate?: string;
  adults?: number;
  children?: number;
  rooms?: number;
}

interface EnquirePageProps {
  prefill: EnquiryPrefill | null;
  heroSearch?: HeroSearchCriteria | null;
  onOpenDestinationPage: (slug: string) => void;
}

function addDaysIso(baseIso: string, days: number): string {
  const base = baseIso ? new Date(`${baseIso}T00:00:00`) : new Date();
  base.setDate(base.getDate() + days);
  return base.toISOString().split('T')[0];
}

function calculateNightsBetween(checkIn: string, checkOut: string): number | null {
  if (!checkIn || !checkOut) return null;
  const start = new Date(`${checkIn}T00:00:00`).getTime();
  const end = new Date(`${checkOut}T00:00:00`).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return null;
  return Math.round((end - start) / 86400000);
}

function StepperControl({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
}) {
  return (
    <div className="rounded-xl border border-[#B6CEA9]/30 bg-[#0A1B03] p-3">
      <span className="block text-[11px] font-medium text-[#B6CEA9]">{label}</span>
      <div className="mt-2 flex items-center justify-between">
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1A3110] text-[#E1FAD6] transition-colors hover:text-[#C4E057] disabled:opacity-40"
        >
          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <span className="font-mono-tabular text-sm font-semibold text-[#FFFFFF]">
          {value}
        </span>
        <button
          type="button"
          aria-label={`Increase ${label}`}
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1A3110] text-[#E1FAD6] transition-colors hover:text-[#C4E057] disabled:opacity-40"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function EnquirePage({
  prefill,
  heroSearch,
  onOpenDestinationPage,
}: EnquirePageProps) {
  const { user, recordEnquiry } = useAuth();
  const [name, setName] = useState(user?.fullName ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [contactMethod, setContactMethod] = useState<'WhatsApp' | 'Email' | 'Phone call'>(
    'WhatsApp',
  );

  const [destinationSlug, setDestinationSlug] = useState('cape-town');
  const [customDestination, setCustomDestination] = useState('');
  const [customNights, setCustomNights] = useState(4);

  const [preferredDate, setPreferredDate] = useState('');
  const [checkOutDate, setCheckOutDate] = useState('');
  const [dateFlexibility, setDateFlexibility] = useState(
    'Exact dates',
  );

  const [adults, setAdults] = useState(2);
  const [childrenCount, setChildrenCount] = useState(0);
  const [rooms, setRooms] = useState(1);

  const [tripType, setTripType] = useState('Couples getaway');
  const [roomSetup, setRoomSetup] = useState('King / Queen double room');
  const [occasion, setOccasion] = useState('Holiday / Leisure');

  const [transportOption, setTransportOption] = useState(
    'Included return road transfer from Johannesburg (Free)',
  );
  const [pickupHub, setPickupHub] = useState('Sandton / Rosebank');
  const [mealBasis, setMealBasis] = useState('Bed & Breakfast (B&B)');
  const [selectedOptionals, setSelectedOptionals] = useState<string[]>([]);

  const [notes, setNotes] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(true);

  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedBrief, setSubmittedBrief] = useState<string | null>(null);
  const [referenceCode, setReferenceCode] = useState('');
  const [copied, setCopied] = useState(false);

  // Autofill contact details and saved preferences when a signed-in user loads the Enquiry Studio
  useEffect(() => {
    if (!user) return;
    setName((prev) => prev || user.fullName);
    setEmail((prev) => prev || user.email);
    setPhone((prev) => prev || user.phone);
    setContactMethod(user.preferences.contactMethod);
    setPickupHub(user.preferences.pickupHub);
    setRoomSetup(user.preferences.roomSetup);
    setMealBasis(user.preferences.mealBasis);
    setNotes((prev) => prev || user.preferences.dietaryNotes);
  }, [user]);

  // Sync prefill from destination detail estimator or homepage hero search
  useEffect(() => {
    if (prefill) {
      setDestinationSlug(prefill.destinationSlug);
      const total = Math.max(1, prefill.travellers);
      setAdults(prefill.adults ?? total);
      setChildrenCount(prefill.children ?? 0);
      setRooms(prefill.rooms ?? Math.max(1, Math.ceil(total / 2)));
      setPreferredDate(prefill.preferredDate);

      const matchedDest = DESTINATIONS.find((d) => d.slug === prefill.destinationSlug);
      if (prefill.checkOutDate) {
        setCheckOutDate(prefill.checkOutDate);
      } else if (prefill.preferredDate && matchedDest) {
        setCheckOutDate(addDaysIso(prefill.preferredDate, matchedDest.nights));
      } else {
        setCheckOutDate('');
      }
      setSelectedOptionals([]);
      setSubmittedBrief(null);
      return;
    }

    if (heroSearch) {
      const q = heroSearch.query.trim().toLowerCase();
      if (q) {
        const matched = DESTINATIONS.find(
          (d) =>
            d.place.toLowerCase().includes(q) ||
            d.name.toLowerCase().includes(q) ||
            d.province.toLowerCase().includes(q),
        );
        if (matched) {
          setDestinationSlug(matched.slug);
        } else {
          setDestinationSlug('custom');
          setCustomDestination(heroSearch.query.trim());
        }
      }
      setAdults(Math.max(1, heroSearch.adults));
      setChildrenCount(Math.max(0, heroSearch.children));
      setRooms(Math.max(1, heroSearch.rooms));
      if (heroSearch.checkIn) setPreferredDate(heroSearch.checkIn);
      if (heroSearch.checkOut) setCheckOutDate(heroSearch.checkOut);
    }
  }, [prefill, heroSearch]);

  const minDate = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const minCheckOut = preferredDate ? addDaysIso(preferredDate, 1) : addDaysIso(minDate, 1);

  const selectedDestination = DESTINATIONS.find((d) => d.slug === destinationSlug);
  const totalTravellers = adults + childrenCount;

  const computedNights =
    calculateNightsBetween(preferredDate, checkOutDate) ??
    selectedDestination?.nights ??
    customNights;

  const estimatedBaseTotal = selectedDestination
    ? selectedDestination.price * Math.max(1, totalTravellers)
    : null;

  const estimatedTotal = estimatedBaseTotal ? formatRands(estimatedBaseTotal) : 'Custom quote';

  const handleDestinationChange = (nextSlug: string) => {
    setDestinationSlug(nextSlug);
    setSelectedOptionals([]);
    const nextDest = DESTINATIONS.find((d) => d.slug === nextSlug);
    if (preferredDate && nextDest) {
      setCheckOutDate(addDaysIso(preferredDate, nextDest.nights));
    }
  };

  const handleCheckInChange = (nextCheckIn: string) => {
    setPreferredDate(nextCheckIn);
    if (!nextCheckIn) return;
    const defaultNights = selectedDestination?.nights ?? customNights;
    if (!checkOutDate || checkOutDate <= nextCheckIn) {
      setCheckOutDate(addDaysIso(nextCheckIn, defaultNights));
    }
  };

  const toggleOptionalExperience = (item: string) => {
    setSelectedOptionals((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item],
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim();
    const trimmedCustomDest = customDestination.trim();

    if (trimmedName.length < 2) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!/^[+\d\s()-]{7,20}$/.test(trimmedPhone)) {
      setErrorMessage('Please enter a valid WhatsApp or mobile number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (destinationSlug === 'custom' && trimmedCustomDest.length < 2) {
      setErrorMessage('Please specify your preferred South African destination or province.');
      return;
    }
    if (preferredDate && checkOutDate && checkOutDate <= preferredDate) {
      setErrorMessage('Return / check-out date must be after your departure date.');
      return;
    }
    if (!consentAccepted) {
      setErrorMessage('Please confirm that Veya Escapes may prepare and send your quotation.');
      return;
    }

    setIsSubmitting(true);

    window.setTimeout(() => {
      const refId = `VEYA-${new Date().getFullYear().toString().slice(-2)}${String(
        Math.floor(1000 + Math.random() * 9000),
      )}`;

      const destLabel = selectedDestination
        ? `${selectedDestination.name} (${selectedDestination.province})`
        : `${trimmedCustomDest} (Custom South African getaway)`;

      const dateWindow = preferredDate
        ? `${preferredDate} to ${checkOutDate || addDaysIso(preferredDate, computedNights)} (${computedNights} nights · ${dateFlexibility})`
        : `Flexible (${computedNights} nights · ${dateFlexibility})`;

      const pickupSummary = transportOption.startsWith('Self-drive')
        ? transportOption
        : `${transportOption} — Pickup area: ${pickupHub}`;

      const brief = [
        `VEYA ESCAPES — GETAWAY ENQUIRY BRIEF [${refId}]`,
        '==================================================',
        `Lead Traveller: ${trimmedName}`,
        `WhatsApp / Mobile: ${trimmedPhone}`,
        `Email Address: ${trimmedEmail}`,
        `Preferred Contact: ${contactMethod}`,
        '',
        'TRIP OVERVIEW',
        `Destination: ${destLabel}`,
        `Travel Dates: ${dateWindow}`,
        `Party & Rooms: ${adults} adult${adults === 1 ? '' : 's'}, ${childrenCount} child${childrenCount === 1 ? '' : 'ren'} (${totalTravellers} total) · ${rooms} room${rooms === 1 ? '' : 's'}`,
        `Trip Style & Occasion: ${tripType} · ${occasion}`,
        `Room Configuration: ${roomSetup}`,
        `Meal / Board Basis: ${mealBasis}`,
        '',
        'TRANSPORT & EXPERIENCES',
        `Return Transport: ${pickupSummary}`,
        `Optional Add-Ons: ${selectedOptionals.length > 0 ? selectedOptionals.join('; ') : 'Standard itinerary only'}`,
        `Indicative Package Estimate: ${estimatedTotal} (per person sharing baseline)`,
        '',
        `Dietary, Child Ages & Special Requests: ${notes.trim() || 'None specified'}`,
        '',
        'Requested Action: Please confirm room availability, property allocation, exact Johannesburg pickup schedule, and formal written quotation.',
      ].join('\n');

      setReferenceCode(refId);
      setIsSubmitting(false);
      setSubmittedBrief(brief);
      setCopied(false);
      recordEnquiry({
        referenceCode: refId,
        travellerName: trimmedName,
        travellerEmail: trimmedEmail,
        travellerPhone: trimmedPhone,
        destinationName: destLabel,
        destinationSlug,
        travelWindow: dateWindow,
        travellersCount: totalTravellers,
        pickupHub: transportOption.startsWith('Self-drive') ? 'Self-drive' : pickupHub,
        estimatedTotal,
        brief,
      });
    }, 380);
  };

  const handleCopy = async () => {
    if (!submittedBrief) return;
    try {
      await navigator.clipboard.writeText(submittedBrief);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setErrorMessage('Clipboard access was unavailable. You can download the brief below.');
    }
  };

  const handleDownload = () => {
    if (!submittedBrief) return;
    const blob = new Blob([submittedBrief], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `veya-escape-${destinationSlug}-${referenceCode || 'brief'}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const isSelfDrive = transportOption.startsWith('Self-drive');

  return (
    <div className="min-h-screen bg-[#0A1B03] text-[#E1FAD6]">
      {/* Dedicated Page Header */}
      <section className="relative overflow-hidden bg-[#13260B] py-14 text-[#E1FAD6] sm:py-20">
        <div className="pointer-events-none absolute inset-0">
          <DestinationMedia
            src={selectedDestination ? selectedDestination.image : EDITORIAL_IMAGES.coastalDrive}
            alt={selectedDestination ? selectedDestination.name : 'South Africa coastal road'}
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
            PLAN YOUR ESCAPE · ENQUIRY STUDIO
          </p>
          <h1 className="mt-3 font-display text-[clamp(2.4rem,5vw,4.25rem)] font-bold leading-[1.03] tracking-[-0.035em] text-[#FFFFFF]">
            Plan your getaway brief.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#E1FAD6]/85 sm:text-lg">
            Choose your province, travel window, room configuration, and Johannesburg pickup
            point—no upfront payment required to check live room availability.
          </p>
        </div>
      </section>

      {/* Main Two-Column Studio */}
      <section className="veya-band-dark py-14 sm:py-20">
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-10 px-5 sm:px-8 lg:grid-cols-12">
          {/* Left Sticky Summary Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="lg:sticky lg:top-32 space-y-6">
              {selectedDestination && (
                <div className="veya-card-dark overflow-hidden rounded-2xl border border-[#C4E057]/20">
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <DestinationMedia
                      src={selectedDestination.image}
                      alt={selectedDestination.name}
                      subtitle={selectedDestination.province}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="p-6">
                    <p className="font-mono-tabular text-xs text-[#C4E057]">
                      {selectedDestination.province} · {computedNights} nights
                    </p>
                    <h2 className="mt-1 font-display text-xl font-semibold text-[#FFFFFF]">
                      {selectedDestination.name}
                    </h2>
                    <p className="mt-2 text-sm text-[#E1FAD6]/80">
                      {selectedDestination.subtitle}
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenDestinationPage(selectedDestination.slug)}
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#C4E057] hover:underline"
                    >
                      <span>Inspect itinerary &amp; live route</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              <div className="veya-card-dark space-y-3.5 rounded-2xl border border-[#C4E057]/20 p-6 text-sm">
                <p className="font-mono-tabular text-[11px] font-medium tracking-wider text-[#C4E057]">
                  LIVE ESCAPE SUMMARY
                </p>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[#E1FAD6]/70">Destination</span>
                  <span className="text-right font-medium text-[#FFFFFF]">
                    {selectedDestination
                      ? selectedDestination.place
                      : customDestination.trim() || 'Custom SA stay'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[#E1FAD6]/70">Duration</span>
                  <span className="font-mono-tabular font-medium text-[#FFFFFF]">
                    {computedNights} nights
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[#E1FAD6]/70">Party &amp; Rooms</span>
                  <span className="font-mono-tabular text-right font-medium text-[#FFFFFF]">
                    {adults} ad · {childrenCount} ch · {rooms} rm
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[#E1FAD6]/70">Transfer Origin</span>
                  <span className="text-right font-medium text-[#FFFFFF]">
                    {isSelfDrive ? 'Self-drive' : pickupHub}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[#E1FAD6]/70">Meal Basis</span>
                  <span className="text-right font-medium text-[#FFFFFF]">
                    {mealBasis.split(' (')[0]}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-[#B6CEA9]/25 pt-4">
                  <span className="text-[#E1FAD6]/70">Indicative Estimate</span>
                  <span className="font-mono-tabular text-xl font-semibold text-[#C4E057]">
                    {estimatedTotal}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-[#E1FAD6]/65">
                  Includes {computedNights} nights accommodation
                  {!isSelfDrive ? ' & free return transfer from Johannesburg' : ''}. Final
                  room quote confirmed in writing.
                </p>
              </div>
            </div>
          </aside>

          {/* Right Form / Brief Output */}
          <div className="lg:col-span-8">
            <div className="veya-card-dark rounded-2xl border border-[#C4E057]/20 p-6 sm:p-9">
              <AnimatePresence mode="wait">
                {!submittedBrief ? (
                  <motion.form
                    key="enquiry-form"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25 }}
                    onSubmit={handleSubmit}
                    noValidate
                    className="space-y-8"
                  >
                    {/* Step 1: Traveller Contact Details */}
                    <div>
                      <div className="border-b border-[#B6CEA9]/25 pb-3">
                        <p className="font-mono-tabular text-[11px] font-medium tracking-wider text-[#C4E057]">
                          01 · CONTACT DETAILS
                        </p>
                        <h2 className="mt-1 font-display text-lg font-semibold text-[#FFFFFF]">
                          Where should we send your written quote?
                        </h2>
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="enq-name"
                            className="block text-xs font-semibold text-[#E1FAD6]/90"
                          >
                            Full name *
                          </label>
                          <input
                            id="enq-name"
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Thabo Mokoena"
                            className="mt-2 h-11 w-full rounded-lg border border-[#B6CEA9]/35 bg-[#0A1B03] px-3.5 text-sm text-[#E1FAD6] placeholder:text-[#B6CEA9] focus:border-[#C4E057] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="enq-phone"
                            className="block text-xs font-semibold text-[#E1FAD6]/90"
                          >
                            WhatsApp / mobile number *
                          </label>
                          <input
                            id="enq-phone"
                            type="tel"
                            required
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+27 82 123 4567"
                            className="mt-2 h-11 w-full rounded-lg border border-[#B6CEA9]/35 bg-[#0A1B03] px-3.5 text-sm text-[#E1FAD6] placeholder:text-[#B6CEA9] focus:border-[#C4E057] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="enq-email"
                            className="block text-xs font-semibold text-[#E1FAD6]/90"
                          >
                            Email address *
                          </label>
                          <input
                            id="enq-email"
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            className="mt-2 h-11 w-full rounded-lg border border-[#B6CEA9]/35 bg-[#0A1B03] px-3.5 text-sm text-[#E1FAD6] placeholder:text-[#B6CEA9] focus:border-[#C4E057] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="enq-contact-pref"
                            className="block text-xs font-semibold text-[#E1FAD6]/90"
                          >
                            Preferred response channel
                          </label>
                          <select
                            id="enq-contact-pref"
                            value={contactMethod}
                            onChange={(e) =>
                              setContactMethod(
                                e.target.value as 'WhatsApp' | 'Email' | 'Phone call',
                              )
                            }
                            className="mt-2 h-11 w-full rounded-lg border border-[#B6CEA9]/35 bg-[#0A1B03] px-3 text-sm text-[#E1FAD6] focus:border-[#C4E057] focus:outline-none"
                          >
                            <option value="WhatsApp">WhatsApp (fastest)</option>
                            <option value="Email">Email quotation</option>
                            <option value="Phone call">Phone consultation</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Step 2: Destination & Travel Window */}
                    <div>
                      <div className="border-b border-[#B6CEA9]/25 pb-3">
                        <p className="font-mono-tabular text-[11px] font-medium tracking-wider text-[#C4E057]">
                          02 · DESTINATION &amp; TRAVEL DATES
                        </p>
                        <h2 className="mt-1 font-display text-lg font-semibold text-[#FFFFFF]">
                          Where and when are you escaping?
                        </h2>
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label
                            htmlFor="enq-destination"
                            className="block text-xs font-semibold text-[#E1FAD6]/90"
                          >
                            Getaway destination
                          </label>
                          <div className="relative mt-2">
                            <MapPin
                              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B6CEA9]"
                              aria-hidden="true"
                            />
                            <select
                              id="enq-destination"
                              value={destinationSlug}
                              onChange={(e) => handleDestinationChange(e.target.value)}
                              className="h-11 w-full rounded-lg border border-[#B6CEA9]/35 bg-[#0A1B03] pl-9 pr-3 text-sm text-[#E1FAD6] focus:border-[#C4E057] focus:outline-none"
                            >
                              {DESTINATIONS.map((d) => (
                                <option key={d.slug} value={d.slug}>
                                  {d.name} · {d.province} ({d.nights} nights · from{' '}
                                  {formatRands(d.price)} pp)
                                </option>
                              ))}
                              <option value="custom">
                                Custom South African destination
                              </option>
                            </select>
                          </div>
                        </div>

                        {destinationSlug === 'custom' && (
                          <>
                            <div>
                              <label
                                htmlFor="enq-custom-dest"
                                className="block text-xs font-semibold text-[#E1FAD6]/90"
                              >
                                Preferred town or province *
                              </label>
                              <input
                                id="enq-custom-dest"
                                type="text"
                                value={customDestination}
                                onChange={(e) => setCustomDestination(e.target.value)}
                                placeholder="e.g. Franschhoek, Kruger Lowveld, Umhlanga"
                                className="mt-2 h-11 w-full rounded-lg border border-[#B6CEA9]/35 bg-[#0A1B03] px-3.5 text-sm text-[#E1FAD6] placeholder:text-[#B6CEA9] focus:border-[#C4E057] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="enq-custom-nights"
                                className="block text-xs font-semibold text-[#E1FAD6]/90"
                              >
                                Desired nights
                              </label>
                              <input
                                id="enq-custom-nights"
                                type="number"
                                min={2}
                                max={14}
                                value={customNights}
                                onChange={(e) =>
                                  setCustomNights(
                                    Math.max(2, Math.min(14, Number(e.target.value) || 4)),
                                  )
                                }
                                className="mt-2 h-11 w-full rounded-lg border border-[#B6CEA9]/35 bg-[#0A1B03] px-3.5 font-mono-tabular text-sm text-[#E1FAD6] focus:border-[#C4E057] focus:outline-none"
                              />
                            </div>
                          </>
                        )}

                        <div>
                          <label
                            htmlFor="enq-date"
                            className="block text-xs font-semibold text-[#E1FAD6]/90"
                          >
                            Check-in date (JHB departure)
                          </label>
                          <div className="relative mt-2">
                            <Calendar
                              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B6CEA9]"
                              aria-hidden="true"
                            />
                            <input
                              id="enq-date"
                              type="date"
                              min={minDate}
                              value={preferredDate}
                              onChange={(e) => handleCheckInChange(e.target.value)}
                              className="h-11 w-full rounded-lg border border-[#B6CEA9]/35 bg-[#0A1B03] pl-9 pr-3 text-sm text-[#E1FAD6] focus:border-[#C4E057] focus:outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="enq-checkout"
                            className="block text-xs font-semibold text-[#E1FAD6]/90"
                          >
                            Check-out date (Return to JHB)
                          </label>
                          <div className="relative mt-2">
                            <Calendar
                              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B6CEA9]"
                              aria-hidden="true"
                            />
                            <input
                              id="enq-checkout"
                              type="date"
                              min={minCheckOut}
                              value={checkOutDate}
                              onChange={(e) => setCheckOutDate(e.target.value)}
                              className="h-11 w-full rounded-lg border border-[#B6CEA9]/35 bg-[#0A1B03] pl-9 pr-3 text-sm text-[#E1FAD6] focus:border-[#C4E057] focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="sm:col-span-2">
                          <label
                            htmlFor="enq-flexibility"
                            className="block text-xs font-semibold text-[#E1FAD6]/90"
                          >
                            Schedule flexibility
                          </label>
                          <select
                            id="enq-flexibility"
                            value={dateFlexibility}
                            onChange={(e) => setDateFlexibility(e.target.value)}
                            className="mt-2 h-11 w-full rounded-lg border border-[#B6CEA9]/35 bg-[#0A1B03] px-3 text-sm text-[#E1FAD6] focus:border-[#C4E057] focus:outline-none"
                          >
                            <option>Exact dates</option>
                            <option>± 2–3 days flexible for better rates</option>
                            <option>Flexible within the selected month</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Step 3: Occupancy, Rooms & Style */}
                    <div>
                      <div className="border-b border-[#B6CEA9]/25 pb-3">
                        <p className="font-mono-tabular text-[11px] font-medium tracking-wider text-[#C4E057]">
                          03 · TRAVELLERS &amp; ACCOMMODATION
                        </p>
                        <h2 className="mt-1 flex items-center gap-2 font-display text-lg font-semibold text-[#FFFFFF]">
                          <Users className="h-4 w-4 text-[#C4E057]" aria-hidden="true" />
                          <span>Who is travelling and how should we set up rooms?</span>
                        </h2>
                      </div>

                      <div className="mt-4 grid grid-cols-3 gap-3">
                        <StepperControl
                          label="Adults"
                          value={adults}
                          min={1}
                          max={40}
                          onChange={setAdults}
                        />
                        <StepperControl
                          label="Children"
                          value={childrenCount}
                          min={0}
                          max={20}
                          onChange={setChildrenCount}
                        />
                        <StepperControl
                          label="Rooms"
                          value={rooms}
                          min={1}
                          max={20}
                          onChange={setRooms}
                        />
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-3">
                        <div>
                          <label
                            htmlFor="enq-type"
                            className="block text-xs font-semibold text-[#E1FAD6]/90"
                          >
                            Trip style
                          </label>
                          <select
                            id="enq-type"
                            value={tripType}
                            onChange={(e) => setTripType(e.target.value)}
                            className="mt-2 h-11 w-full rounded-lg border border-[#B6CEA9]/35 bg-[#0A1B03] px-3 text-sm text-[#E1FAD6] focus:border-[#C4E057] focus:outline-none"
                          >
                            <option>Couples getaway</option>
                            <option>Friends / group</option>
                            <option>Family holiday</option>
                            <option>Private / corporate</option>
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="enq-room-setup"
                            className="block text-xs font-semibold text-[#E1FAD6]/90"
                          >
                            Room &amp; bedding setup
                          </label>
                          <select
                            id="enq-room-setup"
                            value={roomSetup}
                            onChange={(e) => setRoomSetup(e.target.value)}
                            className="mt-2 h-11 w-full rounded-lg border border-[#B6CEA9]/35 bg-[#0A1B03] px-3 text-sm text-[#E1FAD6] focus:border-[#C4E057] focus:outline-none"
                          >
                            <option>King / Queen double room</option>
                            <option>Twin / 2 single beds per room</option>
                            <option>Family / interleading suite</option>
                            <option>Mixed group configuration</option>
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="enq-occasion"
                            className="block text-xs font-semibold text-[#E1FAD6]/90"
                          >
                            Occasion
                          </label>
                          <select
                            id="enq-occasion"
                            value={occasion}
                            onChange={(e) => setOccasion(e.target.value)}
                            className="mt-2 h-11 w-full rounded-lg border border-[#B6CEA9]/35 bg-[#0A1B03] px-3 text-sm text-[#E1FAD6] focus:border-[#C4E057] focus:outline-none"
                          >
                            <option>Holiday / Leisure</option>
                            <option>Anniversary / Honeymoon</option>
                            <option>Birthday celebration</option>
                            <option>Corporate / Team retreat</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Step 4: Return Transport, Meals & Optional Activities */}
                    <div>
                      <div className="border-b border-[#B6CEA9]/25 pb-3">
                        <p className="font-mono-tabular text-[11px] font-medium tracking-wider text-[#C4E057]">
                          04 · TRANSPORT, MEALS &amp; ADD-ONS
                        </p>
                        <h2 className="mt-1 font-display text-lg font-semibold text-[#FFFFFF]">
                          Return transfers &amp; curated extras
                        </h2>
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="enq-transport"
                            className="block text-xs font-semibold text-[#E1FAD6]/90"
                          >
                            Road transport preference
                          </label>
                          <select
                            id="enq-transport"
                            value={transportOption}
                            onChange={(e) => setTransportOption(e.target.value)}
                            className="mt-2 h-11 w-full rounded-lg border border-[#B6CEA9]/35 bg-[#0A1B03] px-3 text-sm text-[#E1FAD6] focus:border-[#C4E057] focus:outline-none"
                          >
                            <option>
                              Included return road transfer from Johannesburg (Free)
                            </option>
                            <option>
                              Airport arrival pickup (O.R. Tambo / Lanseria)
                            </option>
                            <option>Self-drive (accommodation only quote)</option>
                          </select>
                        </div>

                        {!isSelfDrive && (
                          <div>
                            <label
                              htmlFor="enq-pickup"
                              className="block text-xs font-semibold text-[#E1FAD6]/90"
                            >
                              Preferred Johannesburg pickup area
                            </label>
                            <select
                              id="enq-pickup"
                              value={pickupHub}
                              onChange={(e) => setPickupHub(e.target.value)}
                              className="mt-2 h-11 w-full rounded-lg border border-[#B6CEA9]/35 bg-[#0A1B03] px-3 text-sm text-[#E1FAD6] focus:border-[#C4E057] focus:outline-none"
                            >
                              <option>Sandton / Rosebank</option>
                              <option>O.R. Tambo International Airport</option>
                              <option>Midrand / Centurion</option>
                              <option>Johannesburg CBD / Park Station</option>
                              <option>Private Gauteng pickup address</option>
                            </select>
                          </div>
                        )}

                        <div className={isSelfDrive ? '' : 'sm:col-span-2'}>
                          <label
                            htmlFor="enq-meals"
                            className="block text-xs font-semibold text-[#E1FAD6]/90"
                          >
                            Board / meal basis
                          </label>
                          <select
                            id="enq-meals"
                            value={mealBasis}
                            onChange={(e) => setMealBasis(e.target.value)}
                            className="mt-2 h-11 w-full rounded-lg border border-[#B6CEA9]/35 bg-[#0A1B03] px-3 text-sm text-[#E1FAD6] focus:border-[#C4E057] focus:outline-none"
                          >
                            <option>Bed &amp; Breakfast (B&amp;B)</option>
                            <option>Self-catering / Lodge kitchen</option>
                            <option>Dinner, Bed &amp; Breakfast (Half Board)</option>
                            <option>All-inclusive / Full Board</option>
                          </select>
                        </div>
                      </div>

                      {selectedDestination && selectedDestination.optional.length > 0 && (
                        <div className="mt-5">
                          <span className="block text-xs font-semibold text-[#E1FAD6]/90">
                            Optional experiences in {selectedDestination.place} to quote
                          </span>
                          <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            {selectedDestination.optional.map((item) => {
                              const checked = selectedOptionals.includes(item);
                              return (
                                <label
                                  key={item}
                                  className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs transition-colors ${
                                    checked
                                      ? 'border-[#C4E057] bg-[#0A1B03] text-[#FFFFFF]'
                                      : 'border-[#B6CEA9]/30 bg-[#0A1B03]/70 text-[#E1FAD6]/80 hover:border-[#C4E057]/60'
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleOptionalExperience(item)}
                                    className="mt-0.5 h-4 w-4 rounded border-[#B6CEA9] accent-[#C4E057]"
                                  />
                                  <span className="leading-snug">{item}</span>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Step 5: Special Requests & Confirmation */}
                    <div className="space-y-4">
                      <div>
                        <label
                          htmlFor="enq-notes"
                          className="block text-xs font-semibold text-[#E1FAD6]/90"
                        >
                          Dietary needs, child ages, accessibility or special requests
                        </label>
                        <textarea
                          id="enq-notes"
                          rows={3}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Share Halaal/vegetarian dietary requirements, children’s ages, wheelchair access, or special occasion requests..."
                          className="mt-2 w-full rounded-lg border border-[#B6CEA9]/35 bg-[#0A1B03] p-3.5 text-sm text-[#E1FAD6] placeholder:text-[#B6CEA9] focus:border-[#C4E057] focus:outline-none"
                        />
                      </div>

                      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#B6CEA9]/25 bg-[#0A1B03]/70 p-3.5 text-xs text-[#E1FAD6]/85">
                        <input
                          type="checkbox"
                          checked={consentAccepted}
                          onChange={(e) => setConsentAccepted(e.target.checked)}
                          className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#B6CEA9] accent-[#C4E057]"
                        />
                        <span className="leading-relaxed">
                          I understand this request carries zero upfront payment and asks
                          Veya Escapes to confirm room availability, Johannesburg pickup
                          logistics, and a written quote via my selected contact channel.
                        </span>
                      </label>
                    </div>

                    {errorMessage && (
                      <p
                        role="alert"
                        className="rounded-lg border border-[#E1FAD6]/35 bg-[#0A1B03] px-4 py-2.5 text-xs font-semibold text-[#FFFFFF]"
                      >
                        {errorMessage}
                      </p>
                    )}

                    <motion.button
                      type="submit"
                      disabled={isSubmitting}
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.99 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#C4E057] px-6 py-3 text-sm font-bold text-[#0A1B03] transition-colors hover:bg-[#D2EB70] disabled:opacity-70"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          <span>Preparing Enquiry Brief...</span>
                        </>
                      ) : (
                        <>
                          <span>Prepare Enquiry Brief</span>
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </>
                      )}
                    </motion.button>
                  </motion.form>
                ) : (
                  <motion.div
                    key="enquiry-summary"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#B6CEA9]/25 pb-4">
                      <div>
                        <p className="inline-flex items-center gap-1.5 font-mono-tabular text-xs font-medium text-[#C4E057]">
                          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                          <span>ENQUIRY BRIEF READY · REF {referenceCode}</span>
                        </p>
                        <h3 className="mt-1 font-display text-2xl font-semibold text-[#FFFFFF]">
                          Copy or download your complete getaway brief
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSubmittedBrief(null)}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#B6CEA9]/45 px-3 py-1.5 text-xs font-semibold text-[#E1FAD6] hover:border-[#C4E057]"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit Details</span>
                      </button>
                    </div>

                    <pre className="mt-5 max-h-96 overflow-auto rounded-xl border border-[#B6CEA9]/25 bg-[#0A1B03] p-4 font-mono-tabular text-xs leading-relaxed text-[#E1FAD6]">
                      {submittedBrief}
                    </pre>

                    <div className="mt-5 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#C4E057] px-5 py-2.5 text-xs font-bold text-[#0A1B03] transition-colors hover:bg-[#D2EB70]"
                      >
                        {copied ? (
                          <>
                            <Check className="h-4 w-4" aria-hidden="true" />
                            <span>Copied to Clipboard</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" aria-hidden="true" />
                            <span>Copy Brief</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleDownload}
                        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#B6CEA9]/35 bg-[#0A1B03] px-5 py-2.5 text-xs font-semibold text-[#E1FAD6] transition-colors hover:border-[#C4E057]"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        <span>Download (.txt)</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
