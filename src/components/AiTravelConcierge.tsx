import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Sparkles, Wand2 } from 'lucide-react';
import {
  DESTINATIONS,
  formatRands,
  type Destination,
} from '../data/destinations';
import { DestinationMedia } from './DestinationMedia';

interface AiTravelConciergeProps {
  onSelectDestination: (slug: string) => void;
  onPrefillEnquiry: (payload: {
    destinationSlug: string;
    travellers: number;
    preferredDate: string;
    notes?: string;
  }) => void;
}

interface ConciergeInterpretation {
  matched: Destination[];
  detectedNights: number | null;
  detectedBudget: number | null;
  detectedTravellers: number;
  summary: string;
}

const SAMPLE_PROMPTS = [
  '3-night romantic spa or lakeside getaway for 2 under R4,500 pp',
  '5-night coastal escape for 4 friends with return transport from JHB',
  'Family mountain holiday in the Drakensberg or Panorama Route',
  'Big-five bushveld safari weekend close to Johannesburg',
];

function interpretPrompt(raw: string): ConciergeInterpretation {
  const q = raw.toLowerCase();

  const nightsMatch = q.match(/\b([345])\s*[-\s]?night/);
  const detectedNights = nightsMatch ? Number(nightsMatch[1]) : null;

  const budgetMatch = q.match(/(?:under|below|max|budget|r)\s*r?\s*(\d[\d,\s]{2,6})/i);
  let detectedBudget: number | null = null;
  if (budgetMatch) {
    const num = Number(budgetMatch[1].replace(/[,\s]/g, ''));
    if (num >= 2000 && num <= 50000) {
      detectedBudget = num;
    }
  }

  let detectedTravellers = 2;
  const paxMatch = q.match(/\b(\d{1,2})\s*(?:people|guests|travellers|friends|adults)/);
  if (paxMatch) {
    detectedTravellers = Math.max(1, Math.min(40, Number(paxMatch[1])));
  } else if (q.includes('family')) {
    detectedTravellers = 4;
  } else if (q.includes('group') || q.includes('friends')) {
    detectedTravellers = 6;
  }

  const scored = DESTINATIONS.map((dest) => {
    let score = 0;
    const haystack = `${dest.name} ${dest.place} ${dest.province} ${dest.category} ${dest.experienceGroup} ${dest.travelStyles.join(' ')} ${dest.subtitle} ${dest.highlights.join(' ')}`.toLowerCase();

    const keywords = [
      'romantic',
      'couple',
      'honeymoon',
      'anniversary',
      'bush',
      'safari',
      'wildlife',
      'game',
      'coast',
      'beach',
      'ocean',
      'sea',
      'surf',
      'mountain',
      'canyon',
      'waterfall',
      'spa',
      'relax',
      'family',
      'group',
      'friends',
      'desert',
      'dam',
      'lake',
      'cape town',
      'knysna',
      'graskop',
      'panorama',
      'drakensberg',
      'dinokeng',
      'clarens',
      'jeffreys',
      'harties',
      'hartbeespoort',
      'bela',
      'augrabies',
    ];

    for (const kw of keywords) {
      if (q.includes(kw) && haystack.includes(kw)) {
        score += 4;
      }
    }

    if (detectedNights && dest.nights === detectedNights) score += 3;
    if (detectedBudget && dest.price <= detectedBudget) score += 3;
    if (detectedBudget && dest.price > detectedBudget) score -= 4;

    return { dest, score };
  })
    .sort((a, b) => b.score - a.score || a.dest.price - b.dest.price)
    .slice(0, 3)
    .map((x) => x.dest);

  const parts: string[] = [];
  if (detectedNights) parts.push(`${detectedNights}-night stay`);
  if (detectedBudget) parts.push(`up to ${formatRands(detectedBudget)} pp`);
  parts.push(`${detectedTravellers} traveller${detectedTravellers === 1 ? '' : 's'}`);
  parts.push('return transport from Johannesburg included');

  return {
    matched: scored,
    detectedNights,
    detectedBudget,
    detectedTravellers,
    summary: `Matched against approved Veya packages for ${parts.join(' · ')}.`,
  };
}

export function AiTravelConcierge({
  onSelectDestination,
  onPrefillEnquiry,
}: AiTravelConciergeProps) {
  const [prompt, setPrompt] = useState(SAMPLE_PROMPTS[0]);
  const [result, setResult] = useState<ConciergeInterpretation>(() =>
    interpretPrompt(SAMPLE_PROMPTS[0]),
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setResult(interpretPrompt(prompt));
  };

  return (
    <section className="veya-band-dark border-t border-[#E1FAD6]/12 py-20 text-[#E1FAD6] sm:py-24">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono-tabular text-xs font-medium tracking-wider text-[#C4E057]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>AI TRAVEL CONCIERGE</span>
            </p>
            <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.06] tracking-[-0.03em] text-white">
              Describe your ideal getaway in plain words.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#E1FAD6]/85 sm:text-base">
              Tell us your pace, budget, nights, and who is travelling. Our concierge
              matches approved South African packages and converts your idea into a
              structured booking brief.
            </p>
          </div>
        </div>

        <div className="veya-card-dark mt-10 rounded-2xl border border-[#E1FAD6]/15 p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Wand2
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C4E057]"
                aria-hidden="true"
              />
              <input
                type="text"
                aria-label="Describe your ideal South African getaway"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. 4-night mountain escape for 4 friends under R6,000 pp..."
                className="h-12 w-full rounded-xl border border-[#E1FAD6]/20 bg-[#0A1B03] pl-10 pr-4 text-sm text-white placeholder:text-[#B6CEA9]/65 focus:border-[#C4E057] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#C4E057] px-6 text-sm font-bold text-[#0A1B03] transition-colors hover:bg-[#D2EB70]"
            >
              <span>Match Getaways</span>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          {/* Quick-fill natural-language chips */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {SAMPLE_PROMPTS.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setPrompt(sample);
                  setResult(interpretPrompt(sample));
                }}
                className="rounded-lg border border-[#E1FAD6]/15 bg-[#0A1B03] px-3 py-1.5 text-left text-xs text-[#B6CEA9] transition-colors hover:border-[#C4E057] hover:text-white"
              >
                “{sample}”
              </button>
            ))}
          </div>

          <p className="mt-6 font-mono-tabular text-xs text-[#C4E057]">
            {result.summary}
          </p>

          <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-3">
            {result.matched.map((dest) => {
              const nextSlot = dest.availableDepartures[0];
              return (
                <article
                  key={dest.slug}
                  className="flex flex-col justify-between overflow-hidden rounded-xl border border-[#E1FAD6]/15 bg-[#0A1B03]"
                >
                  <div>
                    <div className="aspect-[16/10] w-full overflow-hidden">
                      <DestinationMedia
                        src={dest.image}
                        alt={dest.name}
                        subtitle={dest.province}
                        className="h-full w-full"
                      />
                    </div>
                    <div className="p-5">
                      <div className="flex items-center justify-between gap-2 font-mono-tabular text-[11px] text-[#C4E057]">
                        <span>
                          {dest.province} · {dest.nights} nights
                        </span>
                        <span>★ {dest.rating.toFixed(1)}</span>
                      </div>
                      <h3 className="mt-1.5 font-display text-lg font-semibold text-white">
                        {dest.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#B6CEA9]">{dest.propertyType}</p>
                      <p className="mt-2 font-mono-tabular text-base font-bold text-white">
                        {formatRands(dest.price)}{' '}
                        <span className="text-xs font-normal text-[#B6CEA9]">
                          / person sharing
                        </span>
                      </p>
                      {nextSlot && (
                        <p className="mt-1 text-[11px] text-[#E1FAD6]/80">
                          Next open departure: {nextSlot.date} ({nextSlot.spotsLeft}{' '}
                          spots)
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 border-t border-[#E1FAD6]/12 p-4">
                    <button
                      type="button"
                      onClick={() =>
                        onPrefillEnquiry({
                          destinationSlug: dest.slug,
                          travellers: result.detectedTravellers,
                          preferredDate: nextSlot?.date ?? '',
                          notes: `Concierge brief request: ${prompt}`,
                        })
                      }
                      className="inline-flex min-h-9 flex-1 items-center justify-center gap-1 rounded-lg bg-[#C4E057] px-3 py-1.5 text-xs font-bold text-[#0A1B03] hover:bg-[#D2EB70]"
                    >
                      <span>Build Brief</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectDestination(dest.slug)}
                      className="inline-flex min-h-9 items-center rounded-lg border border-[#E1FAD6]/20 px-3 py-1.5 text-xs font-semibold text-white hover:border-[#C4E057]"
                    >
                      Inspect
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
