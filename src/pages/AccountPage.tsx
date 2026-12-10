import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Bell,
  Bookmark,
  Check,
  Compass,
  Copy,
  Download,
  Lock,
  LogOut,
  MapPin,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  User,
} from 'lucide-react';
import { useAuth, type TravellerPreferences } from '../context/AuthContext';
import { DESTINATIONS, formatRands } from '../data/destinations';
import { DestinationMedia } from '../components/DestinationMedia';

interface AccountPageProps {
  onNavigatePath: (path: string) => void;
}

type ProfileTab = 'overview' | 'preferences' | 'security';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'VE';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatDateLabel(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-ZA', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function AccountPage({ onNavigatePath }: AccountPageProps) {
  const {
    user,
    userEnquiries,
    logout,
    updateProfile,
    updatePreferences,
    changePassword,
    toggleSavedSlug,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<ProfileTab>('overview');

  // Personal details form
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [city, setCity] = useState(user?.city ?? '');
  const [emergencyContact, setEmergencyContact] = useState(user?.emergencyContact ?? '');
  const [profileMessage, setProfileMessage] = useState('');

  // Travel preferences form
  const [prefs, setPrefs] = useState<TravellerPreferences>(
    user?.preferences ?? {
      pickupHub: 'Sandton / Rosebank',
      roomSetup: 'King / Queen double room',
      mealBasis: 'Bed & Breakfast (B&B)',
      contactMethod: 'WhatsApp',
      dietaryNotes: '',
      notifyWhatsapp: true,
      notifyDeals: true,
    },
  );
  const [prefsMessage, setPrefsMessage] = useState('');

  // Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState<{ ok: boolean; text: string } | null>(
    null,
  );

  // Enquiry actions
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedBriefId, setExpandedBriefId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setFullName(user.fullName);
    setPhone(user.phone);
    setCity(user.city ?? '');
    setEmergencyContact(user.emergencyContact ?? '');
    setPrefs(user.preferences);
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0A1B03] py-20 text-[#E1FAD6]">
        <div className="mx-auto max-w-lg px-5 text-center">
          <p className="font-mono-tabular text-xs font-medium tracking-wider text-[#C4E057]">
            TRAVELLER PROFILE
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold text-white">
            Sign in to view your profile
          </h1>
          <p className="mt-3 text-sm text-[#E1FAD6]/80">
            Access your saved getaways, Johannesburg pickup preferences, and enquiry
            reference briefs—or sign in with the Admin Demo account.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigatePath('/login')}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#C4E057] px-5 py-2.5 text-sm font-bold text-[#0A1B03] hover:bg-[#D2EB70]"
            >
              <span>Log in / Admin Demo</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigatePath('/signup')}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#E1FAD6]/35 bg-[#13260B] px-5 py-2.5 text-sm font-semibold text-white hover:border-[#C4E057]"
            >
              <span>Create Account</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const savedDestinations = DESTINATIONS.filter((d) =>
    user.savedSlugs.includes(d.slug),
  );

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    const res = updateProfile({ fullName, phone, city, emergencyContact });
    setProfileMessage(
      res.ok ? 'Personal details saved.' : (res.error ?? 'Could not update profile.'),
    );
  };

  const handleSavePreferences = (e: FormEvent) => {
    e.preventDefault();
    const res = updatePreferences(prefs);
    setPrefsMessage(
      res.ok
        ? 'Travel preferences saved and synced with the Enquiry Studio.'
        : (res.error ?? 'Could not save preferences.'),
    );
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordMessage(null);
    if (newPassword !== confirmNewPassword) {
      setPasswordMessage({ ok: false, text: 'New passwords do not match.' });
      return;
    }
    const res = await changePassword(currentPassword, newPassword);
    if (!res.ok) {
      setPasswordMessage({ ok: false, text: res.error ?? 'Could not update password.' });
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    setPasswordMessage({ ok: true, text: 'Password updated successfully.' });
  };

  const handleCopyBrief = async (id: string, brief: string) => {
    try {
      await navigator.clipboard.writeText(brief);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleDownloadBrief = (refCode: string, brief: string) => {
    const blob = new Blob([brief], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `veya-${refCode}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#0A1B03] py-12 text-[#E1FAD6] sm:py-16">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        {/* Profile Header Card */}
        <section className="veya-card-dark rounded-2xl border border-[#E1FAD6]/15 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex items-start gap-4 sm:items-center sm:gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#C4E057] font-display text-xl font-bold text-[#0A1B03] sm:h-20 sm:w-20 sm:text-2xl">
                {getInitials(user.fullName)}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-full bg-[#E1FAD6] px-2.5 py-0.5 font-mono-tabular text-[11px] font-bold text-[#0A1B03]">
                    {user.isDemo ? 'CUSTOMER DEMO' : 'CUSTOMER ACCOUNT'}
                  </span>
                  <span className="font-mono-tabular text-xs text-[#B6CEA9]">
                    Member since {formatDateLabel(user.createdAt)}
                  </span>
                </div>
                <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {user.fullName}
                </h1>
                <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#B6CEA9]">
                  <span>{user.email}</span>
                  {user.phone && <span>· {user.phone}</span>}
                  {user.city && (
                    <span className="inline-flex items-center gap-1 text-[#C4E057]">
                      <MapPin className="h-3 w-3" aria-hidden="true" />
                      <span>{user.city}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigatePath('/enquire')}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#C4E057] px-5 py-2.5 text-xs font-bold text-[#0A1B03] transition-colors hover:bg-[#D2EB70]"
              >
                <span>New Enquiry Brief</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  logout();
                  onNavigatePath('/');
                }}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#E1FAD6]/25 bg-[#0A1B03] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-[#C4E057] hover:text-[#C4E057]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Log out</span>
              </button>
            </div>
          </div>

          {/* 4 Quick Stat Tiles (like Booking / Airbnb / Travel dashboards) */}
          <div className="mt-7 grid grid-cols-2 gap-3 border-t border-[#E1FAD6]/15 pt-6 lg:grid-cols-4">
            <div className="rounded-xl border border-[#E1FAD6]/12 bg-[#0A1B03] p-4">
              <span className="font-mono-tabular text-[11px] text-[#B6CEA9]">
                SAVED ESCAPES
              </span>
              <p className="mt-1 font-display text-2xl font-bold text-white">
                {savedDestinations.length}
              </p>
            </div>
            <div className="rounded-xl border border-[#E1FAD6]/12 bg-[#0A1B03] p-4">
              <span className="font-mono-tabular text-[11px] text-[#B6CEA9]">
                ENQUIRY BRIEFS
              </span>
              <p className="mt-1 font-display text-2xl font-bold text-[#C4E057]">
                {userEnquiries.length}
              </p>
            </div>
            <div className="rounded-xl border border-[#E1FAD6]/12 bg-[#0A1B03] p-4">
              <span className="font-mono-tabular text-[11px] text-[#B6CEA9]">
                JHB PICKUP HUB
              </span>
              <p className="mt-1 truncate text-sm font-semibold text-white">
                {user.preferences.pickupHub}
              </p>
            </div>
            <div className="rounded-xl border border-[#E1FAD6]/12 bg-[#0A1B03] p-4">
              <span className="font-mono-tabular text-[11px] text-[#B6CEA9]">
                BOARD &amp; RESPONSE
              </span>
              <p className="mt-1 truncate text-sm font-semibold text-white">
                {user.preferences.mealBasis.split(' (')[0]} ·{' '}
                {user.preferences.contactMethod}
              </p>
            </div>
          </div>
        </section>

        {/* Profile Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Profile sections"
          className="mt-8 flex flex-wrap gap-2 rounded-xl border border-[#E1FAD6]/15 bg-[#13260B] p-1.5"
        >
          {[
            {
              id: 'overview' as const,
              label: 'Saved Escapes & Enquiries',
              icon: Bookmark,
            },
            {
              id: 'preferences' as const,
              label: 'Travel & Pickup Preferences',
              icon: SlidersHorizontal,
            },
            {
              id: 'security' as const,
              label: 'Personal Details & Security',
              icon: User,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
                  active
                    ? 'bg-[#C4E057] text-[#0A1B03]'
                    : 'text-[#E1FAD6]/80 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Saved Escapes & Enquiry Briefs */}
        {activeTab === 'overview' && (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Saved Getaways */}
            <div className="veya-card-dark rounded-2xl border border-[#E1FAD6]/15 p-6 lg:col-span-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#C4E057]">
                  <Bookmark className="h-4 w-4" aria-hidden="true" />
                  <span>SAVED GETAWAYS ({savedDestinations.length})</span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigatePath('/destinations')}
                  className="text-xs font-semibold text-[#C4E057] hover:underline"
                >
                  Explore all 9 provinces
                </button>
              </div>

              {savedDestinations.length === 0 ? (
                <div className="mt-6 rounded-xl border border-[#E1FAD6]/12 bg-[#0A1B03] p-6 text-center">
                  <Compass className="mx-auto h-6 w-6 text-[#C4E057]" aria-hidden="true" />
                  <p className="mt-3 text-sm font-semibold text-white">
                    No saved getaways yet
                  </p>
                  <p className="mt-1 text-xs text-[#B6CEA9]">
                    Open any province escape and click Save Getaway to keep your
                    shortlist here.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigatePath('/destinations')}
                    className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#C4E057] px-4 py-2 text-xs font-bold text-[#0A1B03]"
                  >
                    <span>Browse Destinations</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="mt-5 space-y-3">
                  {savedDestinations.map((dest) => (
                    <div
                      key={dest.slug}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#E1FAD6]/15 bg-[#0A1B03] p-3"
                    >
                      <button
                        type="button"
                        onClick={() => onNavigatePath(`/destinations/${dest.slug}`)}
                        className="flex min-w-0 flex-1 items-center gap-3.5 text-left"
                      >
                        <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg">
                          <DestinationMedia
                            src={dest.image}
                            alt={dest.name}
                            className="h-full w-full"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">
                            {dest.name}
                          </p>
                          <p className="mt-0.5 truncate font-mono-tabular text-xs text-[#C4E057]">
                            {dest.province} · {dest.nights} nights · {formatRands(dest.price)} pp
                          </p>
                        </div>
                      </button>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onNavigatePath(`/destinations/${dest.slug}`)}
                          className="rounded-lg bg-[#1A3110] px-3 py-2 text-xs font-semibold text-[#C4E057] hover:bg-[#C4E057] hover:text-[#0A1B03]"
                        >
                          View
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove ${dest.place} from saved`}
                          onClick={() => toggleSavedSlug(dest.slug)}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-[#B6CEA9] hover:bg-[#13260B] hover:text-[#C4E057]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Generated Enquiry Briefs & Quote History */}
            <div className="veya-card-dark rounded-2xl border border-[#E1FAD6]/15 p-6 lg:col-span-6">
              <div className="flex items-center justify-between gap-4">
                <p className="font-mono-tabular text-xs font-semibold text-[#C4E057]">
                  ENQUIRY BRIEFS &amp; QUOTES ({userEnquiries.length})
                </p>
                <button
                  type="button"
                  onClick={() => onNavigatePath('/enquire')}
                  className="text-xs font-semibold text-[#C4E057] hover:underline"
                >
                  Open Enquiry Studio
                </button>
              </div>

              {userEnquiries.length === 0 ? (
                <div className="mt-6 rounded-xl border border-[#E1FAD6]/12 bg-[#0A1B03] p-6 text-center">
                  <p className="text-sm font-semibold text-white">
                    No enquiry briefs yet
                  </p>
                  <p className="mt-1 text-xs text-[#B6CEA9]">
                    Briefs generated in the Enquiry Studio are automatically saved here
                    with your reference code.
                  </p>
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  {userEnquiries.map((item) => {
                    const isExpanded = expandedBriefId === item.id;
                    const statusLabel = item.status ?? 'Awaiting written quote';
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-[#E1FAD6]/15 bg-[#0A1B03] p-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono-tabular text-xs font-semibold text-[#C4E057]">
                                REF {item.referenceCode}
                              </span>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                  statusLabel === 'Confirmed' ||
                                  statusLabel === 'Quote prepared'
                                    ? 'bg-[#C4E057] text-[#0A1B03]'
                                    : 'bg-[#E1FAD6] text-[#0A1B03]'
                                }`}
                              >
                                {statusLabel}
                              </span>
                            </div>
                            <h3 className="mt-1.5 text-sm font-semibold text-white">
                              {item.destinationName}
                            </h3>
                            <p className="mt-0.5 text-[11px] text-[#B6CEA9]">
                              Created {formatDateLabel(item.createdAt)}
                              {item.quotedAmount
                                ? ` · Quoted: ${item.quotedAmount}`
                                : item.estimatedTotal
                                  ? ` · Est: ${item.estimatedTotal}`
                                  : ''}
                            </p>
                            {item.adminNote && (
                              <p className="mt-2 rounded-lg border border-[#C4E057]/25 bg-[#13260B] px-3 py-2 text-xs text-[#E1FAD6]">
                                <strong className="text-[#C4E057]">Veya Team Note:</strong>{' '}
                                {item.adminNote}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedBriefId(isExpanded ? null : item.id)
                              }
                              className="inline-flex min-h-9 items-center rounded-lg border border-[#E1FAD6]/20 px-3 py-1.5 text-xs font-semibold text-white hover:border-[#C4E057]"
                            >
                              {isExpanded ? 'Hide Brief' : 'View Brief'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCopyBrief(item.id, item.brief)}
                              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#E1FAD6]/20 px-3 py-1.5 text-xs font-semibold text-[#E1FAD6] hover:border-[#C4E057] hover:text-[#C4E057]"
                            >
                              {copiedId === item.id ? (
                                <>
                                  <Check
                                    className="h-3.5 w-3.5 text-[#C4E057]"
                                    aria-hidden="true"
                                  />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleDownloadBrief(item.referenceCode, item.brief)
                              }
                              aria-label={`Download ${item.referenceCode}`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E1FAD6]/20 text-[#E1FAD6] hover:border-[#C4E057] hover:text-[#C4E057]"
                            >
                              <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        {isExpanded && (
                          <pre className="mt-4 max-h-60 overflow-auto rounded-lg border border-[#E1FAD6]/15 bg-[#13260B] p-3 font-mono-tabular text-[11px] leading-relaxed text-[#E1FAD6]">
                            {item.brief}
                          </pre>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Travel & Pickup Preferences */}
        {activeTab === 'preferences' && (
          <form
            onSubmit={handleSavePreferences}
            className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12"
          >
            <div className="veya-card-dark rounded-2xl border border-[#E1FAD6]/15 p-6 sm:p-8 lg:col-span-8">
              <p className="font-mono-tabular text-xs font-semibold text-[#C4E057]">
                DEFAULT TRIP &amp; TRANSPORT PREFERENCES
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-white">
                Autofill your future getaway enquiries
              </h2>
              <p className="mt-1.5 text-sm text-[#B6CEA9]">
                These defaults automatically pre-populate in the Enquiry Studio so
                planning your next 3–5 night escape takes seconds.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="pref-pickup"
                    className="block text-xs font-semibold text-[#E1FAD6]"
                  >
                    Default Johannesburg pickup hub
                  </label>
                  <select
                    id="pref-pickup"
                    value={prefs.pickupHub}
                    onChange={(e) =>
                      setPrefs((p) => ({ ...p, pickupHub: e.target.value }))
                    }
                    className="mt-2 h-11 w-full rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] px-3 text-sm text-white focus:border-[#C4E057] focus:outline-none"
                  >
                    <option>Sandton / Rosebank</option>
                    <option>O.R. Tambo International Airport</option>
                    <option>Midrand / Centurion</option>
                    <option>Johannesburg CBD / Park Station</option>
                    <option>Private Gauteng pickup address</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="pref-room"
                    className="block text-xs font-semibold text-[#E1FAD6]"
                  >
                    Preferred room setup
                  </label>
                  <select
                    id="pref-room"
                    value={prefs.roomSetup}
                    onChange={(e) =>
                      setPrefs((p) => ({ ...p, roomSetup: e.target.value }))
                    }
                    className="mt-2 h-11 w-full rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] px-3 text-sm text-white focus:border-[#C4E057] focus:outline-none"
                  >
                    <option>King / Queen double room</option>
                    <option>Twin / 2 single beds per room</option>
                    <option>Family / interleading suite</option>
                    <option>Mixed group configuration</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="pref-meal"
                    className="block text-xs font-semibold text-[#E1FAD6]"
                  >
                    Preferred meal / board basis
                  </label>
                  <select
                    id="pref-meal"
                    value={prefs.mealBasis}
                    onChange={(e) =>
                      setPrefs((p) => ({ ...p, mealBasis: e.target.value }))
                    }
                    className="mt-2 h-11 w-full rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] px-3 text-sm text-white focus:border-[#C4E057] focus:outline-none"
                  >
                    <option>Bed &amp; Breakfast (B&amp;B)</option>
                    <option>Self-catering / Lodge kitchen</option>
                    <option>Dinner, Bed &amp; Breakfast (Half Board)</option>
                    <option>All-inclusive / Full Board</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="pref-contact"
                    className="block text-xs font-semibold text-[#E1FAD6]"
                  >
                    Preferred quote contact channel
                  </label>
                  <select
                    id="pref-contact"
                    value={prefs.contactMethod}
                    onChange={(e) =>
                      setPrefs((p) => ({
                        ...p,
                        contactMethod: e.target.value as 'WhatsApp' | 'Email' | 'Phone call',
                      }))
                    }
                    className="mt-2 h-11 w-full rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] px-3 text-sm text-white focus:border-[#C4E057] focus:outline-none"
                  >
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Email">Email</option>
                    <option value="Phone call">Phone call</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="pref-dietary"
                    className="block text-xs font-semibold text-[#E1FAD6]"
                  >
                    Dietary, child seat, or accessibility preferences
                  </label>
                  <textarea
                    id="pref-dietary"
                    rows={3}
                    value={prefs.dietaryNotes}
                    onChange={(e) =>
                      setPrefs((p) => ({ ...p, dietaryNotes: e.target.value }))
                    }
                    placeholder="e.g. Halaal-friendly meals, vegetarian options, ground-floor room, child booster seat..."
                    className="mt-2 w-full rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] p-3 text-sm text-white placeholder:text-[#B6CEA9]/65 focus:border-[#C4E057] focus:outline-none"
                  />
                </div>
              </div>

              {prefsMessage && (
                <p className="mt-4 text-xs font-semibold text-[#C4E057]">{prefsMessage}</p>
              )}

              <div className="mt-6">
                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#C4E057] px-6 py-2.5 text-xs font-bold text-[#0A1B03] hover:bg-[#D2EB70]"
                >
                  <span>Save Travel Preferences</span>
                </button>
              </div>
            </div>

            <div className="veya-card-dark rounded-2xl border border-[#E1FAD6]/15 p-6 lg:col-span-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#C4E057]">
                <Bell className="h-4 w-4" aria-hidden="true" />
                <span>NOTIFICATIONS</span>
              </div>
              <p className="mt-2 text-xs text-[#B6CEA9]">
                Control how Veya updates you about written quotes and departure logistics.
              </p>

              <div className="mt-5 space-y-3">
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#E1FAD6]/15 bg-[#0A1B03] p-3.5 text-xs text-[#E1FAD6]">
                  <input
                    type="checkbox"
                    checked={prefs.notifyWhatsapp}
                    onChange={(e) =>
                      setPrefs((p) => ({ ...p, notifyWhatsapp: e.target.checked }))
                    }
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#C4E057]"
                  />
                  <span>
                    <strong className="block text-white">Quote &amp; pickup updates</strong>
                    <span className="mt-0.5 block text-[#B6CEA9]">
                      Notify me when room allocations and Johannesburg pickup times are
                      ready.
                    </span>
                  </span>
                </label>

                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#E1FAD6]/15 bg-[#0A1B03] p-3.5 text-xs text-[#E1FAD6]">
                  <input
                    type="checkbox"
                    checked={prefs.notifyDeals}
                    onChange={(e) =>
                      setPrefs((p) => ({ ...p, notifyDeals: e.target.checked }))
                    }
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#C4E057]"
                  />
                  <span>
                    <strong className="block text-white">Seasonal province specials</strong>
                    <span className="mt-0.5 block text-[#B6CEA9]">
                      Occasional alerts when off-peak rates drop for saved getaways.
                    </span>
                  </span>
                </label>
              </div>
            </div>
          </form>
        )}

        {/* Tab 3: Personal Details & Security */}
        {activeTab === 'security' && (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleSaveProfile}
              className="veya-card-dark rounded-2xl border border-[#E1FAD6]/15 p-6 sm:p-8 lg:col-span-7"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-[#C4E057]">
                <User className="h-4 w-4" aria-hidden="true" />
                <span>PERSONAL &amp; CONTACT INFORMATION</span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="acc-name"
                    className="block text-xs font-semibold text-[#E1FAD6]"
                  >
                    Full name
                  </label>
                  <input
                    id="acc-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] px-3.5 text-sm text-white focus:border-[#C4E057] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="acc-phone"
                    className="block text-xs font-semibold text-[#E1FAD6]"
                  >
                    WhatsApp / mobile
                  </label>
                  <input
                    id="acc-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+27 82 123 4567"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] px-3.5 text-sm text-white placeholder:text-[#B6CEA9]/65 focus:border-[#C4E057] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="acc-city"
                    className="block text-xs font-semibold text-[#E1FAD6]"
                  >
                    Home suburb / city
                  </label>
                  <input
                    id="acc-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Rosebank, Johannesburg"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] px-3.5 text-sm text-white placeholder:text-[#B6CEA9]/65 focus:border-[#C4E057] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="acc-emergency"
                    className="block text-xs font-semibold text-[#E1FAD6]"
                  >
                    Emergency contact (name &amp; phone)
                  </label>
                  <input
                    id="acc-emergency"
                    type="text"
                    value={emergencyContact}
                    onChange={(e) => setEmergencyContact(e.target.value)}
                    placeholder="e.g. Naledi · +27 82 000 0000"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] px-3.5 text-sm text-white placeholder:text-[#B6CEA9]/65 focus:border-[#C4E057] focus:outline-none"
                  />
                </div>
              </div>

              {profileMessage && (
                <p className="mt-4 text-xs font-semibold text-[#C4E057]">{profileMessage}</p>
              )}

              <button
                type="submit"
                className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-[#C4E057] px-6 py-2.5 text-xs font-bold text-[#0A1B03] hover:bg-[#D2EB70]"
              >
                Save Personal Details
              </button>
            </form>

            <form
              onSubmit={handlePasswordChange}
              className="veya-card-dark rounded-2xl border border-[#E1FAD6]/15 p-6 sm:p-8 lg:col-span-5"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-[#C4E057]">
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>PASSWORD &amp; SECURITY</span>
              </div>

              <div className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="sec-current"
                    className="block text-xs font-semibold text-[#E1FAD6]"
                  >
                    Current password
                  </label>
                  <input
                    id="sec-current"
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] px-3.5 text-sm text-white focus:border-[#C4E057] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="sec-new"
                    className="block text-xs font-semibold text-[#E1FAD6]"
                  >
                    New password (8+ characters)
                  </label>
                  <input
                    id="sec-new"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] px-3.5 text-sm text-white focus:border-[#C4E057] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="sec-confirm"
                    className="block text-xs font-semibold text-[#E1FAD6]"
                  >
                    Confirm new password
                  </label>
                  <input
                    id="sec-confirm"
                    type="password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] px-3.5 text-sm text-white focus:border-[#C4E057] focus:outline-none"
                  />
                </div>

                {passwordMessage && (
                  <p
                    className={`text-xs font-semibold ${
                      passwordMessage.ok ? 'text-[#C4E057]' : 'text-[#E1FAD6]'
                    }`}
                  >
                    {passwordMessage.text}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#C4E057]/50 bg-[#0A1B03] px-4 py-2.5 text-xs font-bold text-[#C4E057] hover:bg-[#C4E057] hover:text-[#0A1B03]"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Update Password</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
