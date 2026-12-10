import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  Check,
  ClipboardList,
  Copy,
  Download,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Package,
  Phone,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Truck,
  Users,
} from 'lucide-react';
import {
  useAuth,
  type DispatchRouteItem,
  type EnquiryStatus,
  type SavedEnquiryRecord,
} from '../context/AuthContext';
import { DESTINATIONS, formatRands } from '../data/destinations';

interface AdminDashboardPageProps {
  onNavigatePath: (path: string) => void;
}

type AdminTab =
  | 'overview'
  | 'enquiries'
  | 'dispatch'
  | 'packages'
  | 'customers'
  | 'settings';

const ENQUIRY_STATUSES: EnquiryStatus[] = [
  'Awaiting written quote',
  'Quote prepared',
  'Confirmed',
  'Archived',
];

const DISPATCH_STATUSES: DispatchRouteItem['status'][] = [
  'Scheduled',
  'Driver Assigned',
  'Ready for Pickup',
];

function parseRandAmount(raw?: string): number {
  if (!raw) return 0;
  const digits = raw.replace(/[^\d]/g, '');
  return Number(digits) || 0;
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

function statusBadgeStyle(status: EnquiryStatus): string {
  switch (status) {
    case 'Confirmed':
      return 'bg-[#C4E057] text-[#0A1B03]';
    case 'Quote prepared':
      return 'bg-[#E1FAD6] text-[#0A1B03]';
    case 'Awaiting written quote':
      return 'border border-[#C4E057]/50 bg-[#1A3110] text-[#C4E057]';
    case 'Archived':
      return 'border border-[#E1FAD6]/20 bg-[#0A1B03] text-[#B6CEA9]';
  }
}

export function AdminDashboardPage({ onNavigatePath }: AdminDashboardPageProps) {
  const {
    user,
    isAdmin,
    allUsers,
    allEnquiries,
    dispatches,
    loginWithDemo,
    logout,
    updateEnquiry,
    updateDispatchStatus,
    updateProfile,
    changePassword,
    resetDemoData,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [statusFilter, setStatusFilter] = useState<'All' | EnquiryStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingDrafts, setEditingDrafts] = useState<
    Record<string, { quotedAmount: string; adminNote: string }>
  >({});
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Admin settings state
  const [adminName, setAdminName] = useState(user?.fullName ?? '');
  const [adminPhone, setAdminPhone] = useState(user?.phone ?? '');
  const [adminCity, setAdminCity] = useState(user?.city ?? '');
  const [adminMessage, setAdminMessage] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordFeedback, setPasswordFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setAdminName(user.fullName);
    setAdminPhone(user.phone);
    setAdminCity(user.city ?? '');
  }, [user]);

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#0A1B03] py-20 text-[#E1FAD6]">
        <div className="mx-auto max-w-lg px-5 text-center">
          <div className="veya-card-dark rounded-2xl border border-[#C4E057]/30 p-8">
            <ShieldCheck className="mx-auto h-10 w-10 text-[#C4E057]" aria-hidden="true" />
            <p className="mt-4 font-mono-tabular text-xs font-semibold tracking-wider text-[#C4E057]">
              ADMIN OPERATIONS PORTAL
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold text-white">
              Admin sign-in required
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#B6CEA9]">
              This dashboard manages live customer quotes, Johannesburg transport
              dispatch, and provincial packages. Sign in with the Admin Demo account to
              explore all controls.
            </p>

            <div className="mt-6 rounded-xl border border-[#E1FAD6]/15 bg-[#0A1B03] p-4 text-left text-xs">
              <p className="font-mono-tabular font-semibold text-[#C4E057]">
                ADMIN DEMO CREDENTIALS
              </p>
              <p className="mt-1 font-mono-tabular text-white">
                Email: admin@veyaescapes.co.za
              </p>
              <p className="font-mono-tabular text-[#E1FAD6]/85">
                Password: VeyaAdmin2026!
              </p>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => void loginWithDemo('admin@veyaescapes.co.za')}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#C4E057] px-5 py-2.5 text-sm font-bold text-[#0A1B03] hover:bg-[#D2EB70]"
              >
                <span>Sign in with Admin Demo</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigatePath('/login')}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#E1FAD6]/25 bg-[#0A1B03] px-5 py-2.5 text-sm font-semibold text-white hover:border-[#C4E057]"
              >
                <span>Go to Log in</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Computed metrics
  const awaitingCount = allEnquiries.filter(
    (e) => e.status === 'Awaiting written quote',
  ).length;
  const activePipelineValue = allEnquiries
    .filter((e) => e.status !== 'Archived')
    .reduce(
      (sum, item) =>
        sum + parseRandAmount(item.quotedAmount || item.estimatedTotal),
      0,
    );
  const totalPassengers = dispatches.reduce((sum, d) => sum + d.passengers, 0);
  const totalCapacity = dispatches.reduce((sum, d) => sum + d.capacity, 0);
  const customerAccounts = allUsers.filter((u) => u.role === 'customer');

  const filteredEnquiries = allEnquiries.filter((item) => {
    if (statusFilter !== 'All' && item.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      return (
        item.travellerName.toLowerCase().includes(q) ||
        item.travellerEmail.toLowerCase().includes(q) ||
        item.referenceCode.toLowerCase().includes(q) ||
        item.destinationName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Province demand counts across destinations + enquiries
  const provinceCounts = Array.from(
    DESTINATIONS.reduce((map, dest) => {
      const enquiriesForDest = allEnquiries.filter(
        (e) => e.destinationSlug === dest.slug,
      ).length;
      map.set(dest.province, (map.get(dest.province) ?? 0) + enquiriesForDest);
      return map;
    }, new Map<string, number>()),
  ).sort((a, b) => b[1] - a[1]);

  const maxProvinceCount = Math.max(1, ...provinceCounts.map(([, c]) => c));

  const getDraft = (enq: SavedEnquiryRecord) =>
    editingDrafts[enq.id] ?? {
      quotedAmount: enq.quotedAmount ?? enq.estimatedTotal ?? '',
      adminNote: enq.adminNote ?? '',
    };

  const handleSaveQuoteEdit = (enq: SavedEnquiryRecord) => {
    const draft = getDraft(enq);
    updateEnquiry(enq.id, {
      quotedAmount: draft.quotedAmount.trim(),
      adminNote: draft.adminNote.trim(),
    });
    setSavedNoticeId(enq.id);
    window.setTimeout(() => setSavedNoticeId(null), 2000);
  };

  const handleCopyBrief = async (id: string, brief: string) => {
    try {
      await navigator.clipboard.writeText(brief);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard failure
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

  const handleSaveAdminProfile = (e: FormEvent) => {
    e.preventDefault();
    const res = updateProfile({
      fullName: adminName,
      phone: adminPhone,
      city: adminCity,
      emergencyContact: user.emergencyContact ?? '',
    });
    setAdminMessage(
      res.ok ? 'Admin details updated.' : (res.error ?? 'Could not save details.'),
    );
  };

  const handleAdminPassword = async (e: FormEvent) => {
    e.preventDefault();
    const res = await changePassword(currentPassword, newPassword);
    if (!res.ok) {
      setPasswordFeedback(res.error ?? 'Could not update password.');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setPasswordFeedback('Admin password updated.');
  };

  return (
    <div className="min-h-screen bg-[#0A1B03] py-10 text-[#E1FAD6] sm:py-14">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        {/* Admin Header & KPI Strip */}
        <section className="veya-card-dark rounded-2xl border border-[#C4E057]/25 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C4E057] px-3 py-0.5 font-mono-tabular text-[11px] font-bold text-[#0A1B03]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>ADMIN CONTROL CENTER</span>
                </span>
                <span className="font-mono-tabular text-xs text-[#B6CEA9]">
                  Signed in as {user.email}
                </span>
              </div>
              <h1 className="mt-2.5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {user.fullName}
              </h1>
              <p className="mt-1 text-sm text-[#B6CEA9]">
                Manage quote requests, Johannesburg shuttle dispatch, 9-province
                packages, and traveller accounts.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => void resetDemoData()}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#E1FAD6]/25 bg-[#0A1B03] px-4 py-2 text-xs font-semibold text-[#E1FAD6] transition-colors hover:border-[#C4E057] hover:text-[#C4E057]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Demo Data</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigatePath('/destinations')}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#E1FAD6]/25 bg-[#0A1B03] px-4 py-2 text-xs font-semibold text-white transition-colors hover:border-[#C4E057]"
              >
                <span>View Live Catalog</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#C4E057]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  logout();
                  onNavigatePath('/');
                }}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#C4E057] px-4 py-2 text-xs font-bold text-[#0A1B03] transition-colors hover:bg-[#D2EB70]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Log out</span>
              </button>
            </div>
          </div>

          {/* 4 KPI Metrics */}
          <div className="mt-7 grid grid-cols-1 gap-3 border-t border-[#E1FAD6]/15 pt-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-[#E1FAD6]/12 bg-[#0A1B03] p-4">
              <span className="font-mono-tabular text-[11px] text-[#B6CEA9]">
                ENQUIRY QUEUE
              </span>
              <p className="mt-1 font-display text-2xl font-bold text-white">
                {allEnquiries.length}{' '}
                <span className="text-sm font-medium text-[#C4E057]">
                  ({awaitingCount} awaiting quote)
                </span>
              </p>
            </div>

            <div className="rounded-xl border border-[#E1FAD6]/12 bg-[#0A1B03] p-4">
              <span className="font-mono-tabular text-[11px] text-[#B6CEA9]">
                ACTIVE QUOTE PIPELINE
              </span>
              <p className="mt-1 font-display text-2xl font-bold text-[#C4E057]">
                {formatRands(activePipelineValue)}
              </p>
            </div>

            <div className="rounded-xl border border-[#E1FAD6]/12 bg-[#0A1B03] p-4">
              <span className="font-mono-tabular text-[11px] text-[#B6CEA9]">
                JHB SHUTTLE CAPACITY
              </span>
              <p className="mt-1 font-display text-2xl font-bold text-white">
                {totalPassengers} / {totalCapacity}{' '}
                <span className="text-sm font-normal text-[#B6CEA9]">seats booked</span>
              </p>
            </div>

            <div className="rounded-xl border border-[#E1FAD6]/12 bg-[#0A1B03] p-4">
              <span className="font-mono-tabular text-[11px] text-[#B6CEA9]">
                TRAVELLERS &amp; PACKAGES
              </span>
              <p className="mt-1 font-display text-2xl font-bold text-white">
                {customerAccounts.length}{' '}
                <span className="text-sm font-normal text-[#B6CEA9]">
                  accounts · {DESTINATIONS.length} escapes
                </span>
              </p>
            </div>
          </div>
        </section>

        {/* Admin Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Admin dashboard sections"
          className="mt-7 flex flex-wrap gap-1.5 rounded-xl border border-[#E1FAD6]/15 bg-[#13260B] p-1.5"
        >
          {[
            { id: 'overview' as const, label: 'Overview', icon: BarChart3 },
            {
              id: 'enquiries' as const,
              label: `Enquiries & Quotes (${allEnquiries.length})`,
              icon: ClipboardList,
            },
            {
              id: 'dispatch' as const,
              label: `Transport Dispatch (${dispatches.length})`,
              icon: Truck,
            },
            {
              id: 'packages' as const,
              label: `Packages (${DESTINATIONS.length})`,
              icon: Package,
            },
            {
              id: 'customers' as const,
              label: `Customers (${customerAccounts.length})`,
              icon: Users,
            },
            { id: 'settings' as const, label: 'Admin Settings', icon: Settings },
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
                className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-colors ${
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

        {/* Tab 1: Overview & Analytics */}
        {activeTab === 'overview' && (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Recent Quote Requests */}
            <div className="veya-card-dark rounded-2xl border border-[#E1FAD6]/15 p-6 lg:col-span-7">
              <div className="flex items-center justify-between gap-4">
                <p className="font-mono-tabular text-xs font-semibold text-[#C4E057]">
                  RECENT QUOTE REQUESTS
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('enquiries')}
                  className="text-xs font-semibold text-[#C4E057] hover:underline"
                >
                  Manage full queue →
                </button>
              </div>

              <div className="mt-5 space-y-3">
                {allEnquiries.slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E1FAD6]/15 bg-[#0A1B03] p-4"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-tabular text-xs font-semibold text-[#C4E057]">
                          {item.referenceCode}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${statusBadgeStyle(
                            item.status,
                          )}`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-sm font-semibold text-white">
                        {item.travellerName} · {item.destinationName}
                      </p>
                      <p className="mt-0.5 text-xs text-[#B6CEA9]">
                        {item.pickupHub || 'Johannesburg hub'} ·{' '}
                        {item.quotedAmount || item.estimatedTotal || 'Pending rate'}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('enquiries');
                        setExpandedId(item.id);
                      }}
                      className="rounded-lg border border-[#E1FAD6]/20 bg-[#13260B] px-3 py-1.5 text-xs font-semibold text-white hover:border-[#C4E057] hover:text-[#C4E057]"
                    >
                      Inspect
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Provincial Demand & Next Departures */}
            <div className="space-y-6 lg:col-span-5">
              <div className="veya-card-dark rounded-2xl border border-[#E1FAD6]/15 p-6">
                <p className="font-mono-tabular text-xs font-semibold text-[#C4E057]">
                  PROVINCE DEMAND SNAPSHOT
                </p>
                <div className="mt-4 space-y-3">
                  {provinceCounts.slice(0, 6).map(([province, count]) => (
                    <div key={province}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-white">{province}</span>
                        <span className="font-mono-tabular text-[#C4E057]">
                          {count} {count === 1 ? 'enquiry' : 'enquiries'}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#0A1B03]">
                        <div
                          style={{
                            width: `${Math.max(8, Math.round((count / maxProvinceCount) * 100))}%`,
                          }}
                          className="h-full rounded-full bg-[#C4E057]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="veya-card-dark rounded-2xl border border-[#E1FAD6]/15 p-6">
                <div className="flex items-center justify-between gap-4">
                  <p className="font-mono-tabular text-xs font-semibold text-[#C4E057]">
                    NEXT JHB DEPARTURES
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('dispatch')}
                    className="text-xs font-semibold text-[#C4E057] hover:underline"
                  >
                    Dispatch →
                  </button>
                </div>
                <div className="mt-4 space-y-2.5">
                  {dispatches.slice(0, 3).map((d) => (
                    <div
                      key={d.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#E1FAD6]/12 bg-[#0A1B03] px-3.5 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-white">{d.corridor}</p>
                        <p className="text-[#B6CEA9]">
                          {d.departureDate} at {d.departureTime} · {d.pickupHub}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-[#E1FAD6] px-2.5 py-0.5 text-[10px] font-bold text-[#0A1B03]">
                        {d.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Enquiries & Quotes Queue (Full CRM) */}
        {activeTab === 'enquiries' && (
          <div className="mt-8 space-y-6">
            <div className="veya-card-dark flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E1FAD6]/15 p-5">
              <div className="flex flex-wrap items-center gap-1.5">
                {(['All', ...ENQUIRY_STATUSES] as const).map((status) => {
                  const active = statusFilter === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      className={`min-h-9 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[#C4E057] text-[#0A1B03]'
                          : 'bg-[#0A1B03] text-[#E1FAD6]/80 hover:text-white'
                      }`}
                    >
                      {status}
                    </button>
                  );
                })}
              </div>

              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#B6CEA9]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  aria-label="Search enquiries"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search ref, traveller, province..."
                  className="h-10 w-64 rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] pl-8 pr-3 text-xs text-white placeholder:text-[#B6CEA9]/70 focus:border-[#C4E057] focus:outline-none"
                />
              </div>
            </div>

            {filteredEnquiries.length === 0 ? (
              <div className="veya-card-dark rounded-2xl border border-[#E1FAD6]/15 p-12 text-center">
                <p className="text-sm font-semibold text-white">
                  No enquiry briefs match your current filter.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredEnquiries.map((enq) => {
                  const draft = getDraft(enq);
                  const isExpanded = expandedId === enq.id;
                  return (
                    <div
                      key={enq.id}
                      className="veya-card-dark rounded-2xl border border-[#E1FAD6]/15 p-6"
                    >
                      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                        <div>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-mono-tabular text-xs font-bold text-[#C4E057]">
                              REF {enq.referenceCode}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusBadgeStyle(
                                enq.status,
                              )}`}
                            >
                              {enq.status}
                            </span>
                            <span className="text-xs text-[#B6CEA9]">
                              {formatDateLabel(enq.createdAt)}
                            </span>
                          </div>
                          <h3 className="mt-2 font-display text-xl font-semibold text-white">
                            {enq.travellerName} — {enq.destinationName}
                          </h3>
                          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#E1FAD6]/85">
                            <span className="inline-flex items-center gap-1">
                              <Mail className="h-3.5 w-3.5 text-[#C4E057]" aria-hidden="true" />
                              {enq.travellerEmail}
                            </span>
                            {enq.travellerPhone && (
                              <span className="inline-flex items-center gap-1">
                                <Phone className="h-3.5 w-3.5 text-[#C4E057]" aria-hidden="true" />
                                {enq.travellerPhone}
                              </span>
                            )}
                            {enq.pickupHub && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3.5 w-3.5 text-[#C4E057]" aria-hidden="true" />
                                {enq.pickupHub}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Status Selector & Brief Actions */}
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            aria-label={`Status for ${enq.referenceCode}`}
                            value={enq.status}
                            onChange={(e) =>
                              updateEnquiry(enq.id, {
                                status: e.target.value as EnquiryStatus,
                              })
                            }
                            className="h-9 rounded-lg border border-[#C4E057]/40 bg-[#0A1B03] px-3 text-xs font-semibold text-white focus:border-[#C4E057] focus:outline-none"
                          >
                            {ENQUIRY_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            onClick={() => setExpandedId(isExpanded ? null : enq.id)}
                            className="inline-flex h-9 items-center rounded-lg border border-[#E1FAD6]/25 bg-[#0A1B03] px-3 text-xs font-semibold text-white hover:border-[#C4E057]"
                          >
                            {isExpanded ? 'Hide Brief' : 'Full Brief'}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleCopyBrief(enq.id, enq.brief)}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E1FAD6]/25 bg-[#0A1B03] px-3 text-xs font-semibold text-[#E1FAD6] hover:border-[#C4E057] hover:text-[#C4E057]"
                          >
                            {copiedId === enq.id ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-[#C4E057]" aria-hidden="true" />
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
                              handleDownloadBrief(enq.referenceCode, enq.brief)
                            }
                            aria-label={`Download ${enq.referenceCode}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E1FAD6]/25 bg-[#0A1B03] text-[#E1FAD6] hover:border-[#C4E057] hover:text-[#C4E057]"
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {/* Admin Quote & Internal Note Controls */}
                      <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#E1FAD6]/15 pt-4 md:grid-cols-12">
                        <div className="md:col-span-3">
                          <label className="block text-[11px] font-semibold text-[#B6CEA9]">
                            Confirmed / Quoted Total
                          </label>
                          <input
                            type="text"
                            value={draft.quotedAmount}
                            onChange={(e) =>
                              setEditingDrafts((prev) => ({
                                ...prev,
                                [enq.id]: { ...draft, quotedAmount: e.target.value },
                              }))
                            }
                            placeholder="e.g. R19,450"
                            className="mt-1 h-9 w-full rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] px-3 font-mono-tabular text-xs text-white focus:border-[#C4E057] focus:outline-none"
                          />
                        </div>

                        <div className="md:col-span-7">
                          <label className="block text-[11px] font-semibold text-[#B6CEA9]">
                            Quote Note (visible to customer on their dashboard)
                          </label>
                          <input
                            type="text"
                            value={draft.adminNote}
                            onChange={(e) =>
                              setEditingDrafts((prev) => ({
                                ...prev,
                                [enq.id]: { ...draft, adminNote: e.target.value },
                              }))
                            }
                            placeholder="e.g. Property held for 48h · 06:30 Rosebank shuttle confirmed"
                            className="mt-1 h-9 w-full rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] px-3 text-xs text-white focus:border-[#C4E057] focus:outline-none"
                          />
                        </div>

                        <div className="flex items-end md:col-span-2">
                          <button
                            type="button"
                            onClick={() => handleSaveQuoteEdit(enq)}
                            className="h-9 w-full rounded-lg bg-[#C4E057] px-3 text-xs font-bold text-[#0A1B03] hover:bg-[#D2EB70]"
                          >
                            {savedNoticeId === enq.id ? 'Saved!' : 'Save Quote'}
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <pre className="mt-4 max-h-64 overflow-auto rounded-xl border border-[#E1FAD6]/15 bg-[#0A1B03] p-4 font-mono-tabular text-xs leading-relaxed text-[#E1FAD6]">
                          {enq.brief}
                        </pre>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Johannesburg Transport Dispatch */}
        {activeTab === 'dispatch' && (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {dispatches.map((disp) => {
              const fillPct = Math.min(
                100,
                Math.round((disp.passengers / disp.capacity) * 100),
              );
              return (
                <div
                  key={disp.id}
                  className="veya-card-dark rounded-2xl border border-[#E1FAD6]/15 p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="font-mono-tabular text-xs font-semibold text-[#C4E057]">
                        {disp.departureDate} · {disp.departureTime}
                      </span>
                      <h3 className="mt-1 font-display text-xl font-semibold text-white">
                        {disp.corridor}
                      </h3>
                      <p className="mt-1 text-xs text-[#B6CEA9]">
                        Hub: {disp.pickupHub} · Vehicle: {disp.vehicle}
                      </p>
                    </div>

                    <select
                      aria-label={`Dispatch status for ${disp.corridor}`}
                      value={disp.status}
                      onChange={(e) =>
                        updateDispatchStatus(
                          disp.id,
                          e.target.value as DispatchRouteItem['status'],
                        )
                      }
                      className="h-9 rounded-lg border border-[#C4E057]/40 bg-[#0A1B03] px-3 text-xs font-semibold text-white focus:border-[#C4E057] focus:outline-none"
                    >
                      {DISPATCH_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mt-5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#B6CEA9]">Passenger Manifest</span>
                      <span className="font-mono-tabular font-semibold text-[#C4E057]">
                        {disp.passengers} / {disp.capacity} seats ({fillPct}%)
                      </span>
                    </div>
                    <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#0A1B03]">
                      <div
                        style={{ width: `${fillPct}%` }}
                        className="h-full rounded-full bg-[#C4E057]"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 4: Packages & Pricing Catalog */}
        {activeTab === 'packages' && (
          <div className="veya-card-dark mt-8 overflow-x-auto rounded-2xl border border-[#E1FAD6]/15">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-[#E1FAD6]/15 font-mono-tabular text-[11px] uppercase tracking-wider text-[#B6CEA9]">
                <tr>
                  <th className="px-6 py-4">Escape Package</th>
                  <th className="px-6 py-4">Province</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Nights</th>
                  <th className="px-6 py-4 text-right">Base Rate (PP)</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1FAD6]/12">
                {DESTINATIONS.map((dest) => (
                  <tr key={dest.slug} className="hover:bg-[#13260B]">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-white">{dest.name}</p>
                      <p className="text-xs text-[#B6CEA9]">{dest.distanceLabel}</p>
                    </td>
                    <td className="px-6 py-4 text-[#E1FAD6]">{dest.province}</td>
                    <td className="px-6 py-4 text-xs text-[#B6CEA9]">{dest.category}</td>
                    <td className="px-6 py-4 font-mono-tabular text-xs text-white">
                      {dest.nights} nights
                    </td>
                    <td className="px-6 py-4 text-right font-mono-tabular font-semibold text-[#C4E057]">
                      {formatRands(dest.price)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => onNavigatePath(`/destinations/${dest.slug}`)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-white hover:text-[#C4E057] hover:underline"
                      >
                        <span>Open Page</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 5: Registered Customers */}
        {activeTab === 'customers' && (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {customerAccounts.map((cust) => {
              const enqCount = allEnquiries.filter(
                (e) =>
                  e.userId === cust.id ||
                  e.travellerEmail.toLowerCase() === cust.email.toLowerCase(),
              ).length;
              return (
                <div
                  key={cust.id}
                  className="veya-card-dark rounded-2xl border border-[#E1FAD6]/15 p-6"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-[#E1FAD6] px-2.5 py-0.5 font-mono-tabular text-[10px] font-bold text-[#0A1B03]">
                      {cust.isDemo ? 'CUSTOMER DEMO' : 'REGISTERED CUSTOMER'}
                    </span>
                    <span className="font-mono-tabular text-[11px] text-[#B6CEA9]">
                      {formatDateLabel(cust.createdAt)}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-semibold text-white">
                    {cust.fullName}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#C4E057]">{cust.email}</p>
                  {cust.phone && (
                    <p className="mt-1 text-xs text-[#B6CEA9]">{cust.phone}</p>
                  )}

                  <div className="mt-4 space-y-1.5 border-t border-[#E1FAD6]/15 pt-4 text-xs text-[#E1FAD6]/85">
                    <p>
                      <span className="text-[#B6CEA9]">Hub:</span>{' '}
                      {cust.preferences.pickupHub}
                    </p>
                    <p>
                      <span className="text-[#B6CEA9]">Saved escapes:</span>{' '}
                      {cust.savedSlugs.length}
                    </p>
                    <p>
                      <span className="text-[#B6CEA9]">Enquiry briefs:</span> {enqCount}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 6: Admin Settings */}
        {activeTab === 'settings' && (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleSaveAdminProfile}
              className="veya-card-dark rounded-2xl border border-[#E1FAD6]/15 p-6 sm:p-8 lg:col-span-7"
            >
              <p className="font-mono-tabular text-xs font-semibold text-[#C4E057]">
                ADMIN PROFILE
              </p>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#E1FAD6]">
                    Display name
                  </label>
                  <input
                    type="text"
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] px-3.5 text-sm text-white focus:border-[#C4E057] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#E1FAD6]">
                    Operations phone
                  </label>
                  <input
                    type="tel"
                    value={adminPhone}
                    onChange={(e) => setAdminPhone(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] px-3.5 text-sm text-white focus:border-[#C4E057] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#E1FAD6]">
                    Operations base
                  </label>
                  <input
                    type="text"
                    value={adminCity}
                    onChange={(e) => setAdminCity(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] px-3.5 text-sm text-white focus:border-[#C4E057] focus:outline-none"
                  />
                </div>
              </div>
              {adminMessage && (
                <p className="mt-4 text-xs font-semibold text-[#C4E057]">
                  {adminMessage}
                </p>
              )}
              <button
                type="submit"
                className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-[#C4E057] px-6 py-2.5 text-xs font-bold text-[#0A1B03] hover:bg-[#D2EB70]"
              >
                Save Admin Details
              </button>
            </form>

            <form
              onSubmit={handleAdminPassword}
              className="veya-card-dark rounded-2xl border border-[#E1FAD6]/15 p-6 sm:p-8 lg:col-span-5"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-[#C4E057]">
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>CHANGE ADMIN PASSWORD</span>
              </div>
              <div className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#E1FAD6]">
                    Current password
                  </label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] px-3.5 text-sm text-white focus:border-[#C4E057] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#E1FAD6]">
                    New password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] px-3.5 text-sm text-white focus:border-[#C4E057] focus:outline-none"
                  />
                </div>
                {passwordFeedback && (
                  <p className="text-xs font-semibold text-[#C4E057]">
                    {passwordFeedback}
                  </p>
                )}
                <button
                  type="submit"
                  className="min-h-11 w-full rounded-xl border border-[#C4E057]/50 bg-[#0A1B03] px-4 py-2.5 text-xs font-bold text-[#C4E057] hover:bg-[#C4E057] hover:text-[#0A1B03]"
                >
                  Update Admin Password
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
