import { VeyaLogo } from './VeyaLogo';

interface FooterProps {
  onNavigatePath: (path: string) => void;
  onQuickFilterProvince: (province: string) => void;
}

export function Footer({ onNavigatePath, onQuickFilterProvince }: FooterProps) {
  return (
    <footer className="relative border-t border-[#E1FAD6]/15 bg-[#0A1B03] py-16 text-[#E1FAD6]">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 border-b border-[#E1FAD6]/15 pb-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <button
              type="button"
              onClick={() => onNavigatePath('/')}
              aria-label="Veya Escapes Home"
              className="rounded-md text-left focus-visible:outline-2 focus-visible:outline-[#C4E057]"
            >
              <VeyaLogo variant="footer" />
            </button>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#E1FAD6]/80">
              Curated 3–5 night South African getaways with accommodation and return road
              transport from Johannesburg.
            </p>
            <p className="mt-4 font-mono-tabular text-xs text-[#C4E057]">
              Departing Johannesburg · Gauteng, South Africa
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h4 className="font-mono-tabular text-xs font-medium tracking-wider text-white">
                DISCOVER
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-[#E1FAD6]/80">
                <li>
                  <button
                    type="button"
                    onClick={() => onQuickFilterProvince('')}
                    className="transition-colors hover:text-[#C4E057]"
                  >
                    All 9 Provinces
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onQuickFilterProvince('Western Cape')}
                    className="transition-colors hover:text-[#C4E057]"
                  >
                    Cape Town &amp; Western Cape
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onQuickFilterProvince('Mpumalanga')}
                    className="transition-colors hover:text-[#C4E057]"
                  >
                    Panorama Route
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onQuickFilterProvince('KwaZulu-Natal')}
                    className="transition-colors hover:text-[#C4E057]"
                  >
                    Drakensberg Peaks
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-mono-tabular text-xs font-medium tracking-wider text-white">
                PAGES
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-[#E1FAD6]/80">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigatePath('/destinations')}
                    className="transition-colors hover:text-[#C4E057]"
                  >
                    Getaways
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigatePath('/routes')}
                    className="transition-colors hover:text-[#C4E057]"
                  >
                    How it works
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigatePath('/about')}
                    className="transition-colors hover:text-[#C4E057]"
                  >
                    About us
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigatePath('/faqs')}
                    className="transition-colors hover:text-[#C4E057]"
                  >
                    FAQs
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigatePath('/login')}
                    className="transition-colors hover:text-[#C4E057]"
                  >
                    Log in / Sign up
                  </button>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h4 className="font-mono-tabular text-xs font-medium tracking-wider text-white">
                ENQUIRIES
              </h4>
              <p className="mt-4 text-sm leading-relaxed text-[#E1FAD6]/80">
                Need dates or a custom group quote? Build your brief in seconds.
              </p>
              <button
                type="button"
                onClick={() => onNavigatePath('/enquire')}
                className="mt-3 text-sm font-semibold text-[#C4E057] underline underline-offset-4 hover:text-white"
              >
                Open Enquiry Studio
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-4 text-xs text-[#B6CEA9] sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} Veya Escapes.</span>
          <span>
            Prices are illustrative estimates per person sharing. Final quotes and property
            allocations are confirmed in writing prior to booking.
          </span>
        </div>
      </div>
    </footer>
  );
}
