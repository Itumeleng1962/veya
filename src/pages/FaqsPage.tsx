import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Minus, Plus } from 'lucide-react';
import { EDITORIAL_IMAGES, FAQS, type FaqItem } from '../data/destinations';
import { DestinationMedia } from '../components/DestinationMedia';

interface FaqsPageProps {
  onNavigatePath: (path: string) => void;
}

const TOPICS: ('All' | FaqItem['topic'])[] = ['All', 'Transport', 'Pricing', 'Booking'];

export function FaqsPage({ onNavigatePath }: FaqsPageProps) {
  const [activeTopic, setActiveTopic] = useState<'All' | FaqItem['topic']>('All');
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const visibleFaqs =
    activeTopic === 'All'
      ? FAQS
      : FAQS.filter((item) => item.topic === activeTopic);

  return (
    <div className="min-h-screen bg-[#162925] text-[#253b36]">
      {/* Outer Space Header Band */}
      <section className="relative overflow-hidden bg-[#203430] py-16 text-[#e2e6cf] sm:py-24">
        <div className="pointer-events-none absolute inset-0">
          <DestinationMedia
            src={EDITORIAL_IMAGES.lodgeVeranda}
            alt="South African escape lodge lounge"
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
            FREQUENTLY ASKED QUESTIONS
          </p>
          <h1 className="mt-3 font-display text-[clamp(2.4rem,5vw,4.25rem)] font-bold leading-[1.03] tracking-[-0.035em] text-[#f3f5ea]">
            Clarity before you pack.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#e2e6cf]/85 sm:text-lg">
            Everything you need to know about return Johannesburg transport, per-person
            sharing estimates, group capacity, and how written quotations work.
          </p>
        </div>
      </section>

      <div className="veya-seam-dark-to-cream h-14 sm:h-20" aria-hidden="true" />

      {/* Filterable Accordion Section */}
      <section className="veya-band-cream py-16 sm:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono-tabular text-xs font-medium tracking-wider text-[#2c584f]">
                FILTER BY TOPIC
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#283e39]">
                Select a category
              </h2>

              <div
                role="tablist"
                aria-label="FAQ topics"
                className="mt-5 flex flex-wrap gap-1.5 rounded-xl bg-[#d5dac0] p-1.5"
              >
                {TOPICS.map((topic) => {
                  const active = activeTopic === topic;
                  return (
                    <button
                      key={topic}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setActiveTopic(topic);
                        setOpenIndex(0);
                      }}
                      className={`relative min-h-10 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        active ? 'text-[#e2e6cf]' : 'text-[#4a5b58] hover:text-[#283e39]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="faq-page-topic-bg"
                          transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-[#283e39]"
                        />
                      )}
                      <span className="relative z-10">{topic}</span>
                    </button>
                  );
                })}
              </div>

              <div className="veya-card-cream mt-8 rounded-2xl border border-[#283e39]/12 p-6">
                <h3 className="font-display text-lg font-semibold text-[#283e39]">
                  Ready to check dates?
                </h3>
                <p className="mt-2 text-sm text-[#4a5b58]">
                  Build a tailored enquiry brief in under a minute with zero upfront
                  payment.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigatePath('/enquire')}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#283e39] px-4 py-2.5 text-xs font-bold text-[#e2e6cf] transition-colors hover:bg-[#1e302c]"
                  >
                    <span>Plan Escape</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#79aba1]" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigatePath('/routes')}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#83969e]/45 px-4 py-2.5 text-xs font-semibold text-[#283e39] transition-colors hover:border-[#283e39]"
                  >
                    <span>View Live Routes</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="divide-y divide-[#83969e]/30 border-t border-b border-[#83969e]/30 lg:col-span-8">
              {visibleFaqs.map((faq, index) => {
                const isOpen = openIndex === index;
                return (
                  <div key={faq.question} className="py-1">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                      className="flex min-h-14 w-full items-center justify-between gap-4 py-4 text-left focus-visible:outline-2 focus-visible:outline-[#283e39]"
                    >
                      <div>
                        <span className="font-mono-tabular text-[11px] font-medium uppercase tracking-wider text-[#2c584f]">
                          {faq.topic}
                        </span>
                        <div className="mt-0.5 font-display text-base font-semibold text-[#283e39] sm:text-lg">
                          {faq.question}
                        </div>
                      </div>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#83969e]/45 text-[#283e39]">
                        {isOpen ? (
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        )}
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="pb-5 pr-10 text-sm leading-relaxed text-[#4a5b58]">
                            {faq.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <div className="veya-seam-cream-to-deep h-14 sm:h-20" aria-hidden="true" />
    </div>
  );
}
