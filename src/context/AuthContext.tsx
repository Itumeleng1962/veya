import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type EnquiryStatus =
  | 'Awaiting written quote'
  | 'Quote prepared'
  | 'Confirmed'
  | 'Archived';

export interface SavedEnquiryRecord {
  id: string;
  referenceCode: string;
  userId?: string;
  travellerName: string;
  travellerEmail: string;
  travellerPhone: string;
  destinationName: string;
  destinationSlug: string;
  travelWindow?: string;
  travellersCount?: number;
  pickupHub?: string;
  estimatedTotal?: string;
  quotedAmount?: string;
  adminNote?: string;
  status: EnquiryStatus;
  createdAt: string;
  brief: string;
}

export interface DispatchRouteItem {
  id: string;
  corridor: string;
  pickupHub: string;
  departureDate: string;
  departureTime: string;
  vehicle: string;
  passengers: number;
  capacity: number;
  status: 'Scheduled' | 'Driver Assigned' | 'Ready for Pickup';
}

export interface TravellerPreferences {
  pickupHub: string;
  roomSetup: string;
  mealBasis: string;
  contactMethod: 'WhatsApp' | 'Email' | 'Phone call';
  dietaryNotes: string;
  notifyWhatsapp: boolean;
  notifyDeals: boolean;
}

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  city?: string;
  emergencyContact?: string;
  role: 'customer' | 'admin';
  isDemo?: boolean;
  preferences: TravellerPreferences;
  savedSlugs: string[];
  createdAt: string;
}

interface StoredUserRecord extends AuthUser {
  salt: string;
  passwordHash: string;
}

export interface DemoAccountSummary {
  id: string;
  label: string;
  roleTag: string;
  role: 'customer' | 'admin';
  description: string;
  fullName: string;
  email: string;
  password: string;
}

interface SignUpInput {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

interface LoginInput {
  email: string;
  password: string;
}

interface AuthResult {
  ok: boolean;
  user?: AuthUser;
  error?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  demoAccounts: DemoAccountSummary[];
  allUsers: AuthUser[];
  allEnquiries: SavedEnquiryRecord[];
  userEnquiries: SavedEnquiryRecord[];
  dispatches: DispatchRouteItem[];
  signUp: (input: SignUpInput) => Promise<AuthResult>;
  login: (input: LoginInput) => Promise<AuthResult>;
  loginWithDemo: (demoEmail: string) => Promise<AuthResult>;
  logout: () => void;
  updateProfile: (updates: {
    fullName: string;
    phone: string;
    city: string;
    emergencyContact: string;
  }) => AuthResult;
  updatePreferences: (preferences: TravellerPreferences) => AuthResult;
  changePassword: (currentPassword: string, nextPassword: string) => Promise<AuthResult>;
  toggleSavedSlug: (slug: string) => void;
  recordEnquiry: (
    entry: Omit<SavedEnquiryRecord, 'id' | 'createdAt' | 'status'> & {
      status?: EnquiryStatus;
    },
  ) => void;
  updateEnquiry: (
    enquiryId: string,
    updates: Partial<Pick<SavedEnquiryRecord, 'status' | 'quotedAmount' | 'adminNote'>>,
  ) => void;
  updateDispatchStatus: (
    dispatchId: string,
    status: DispatchRouteItem['status'],
  ) => void;
  resetDemoData: () => Promise<void>;
}

const USERS_STORAGE_KEY = 'veya_users_v2';
const SESSION_STORAGE_KEY = 'veya_session_v2';
const ENQUIRIES_STORAGE_KEY = 'veya_enquiries_v2';
const DISPATCH_STORAGE_KEY = 'veya_dispatches_v2';

export const DEFAULT_PREFERENCES: TravellerPreferences = {
  pickupHub: 'Sandton / Rosebank',
  roomSetup: 'King / Queen double room',
  mealBasis: 'Bed & Breakfast (B&B)',
  contactMethod: 'WhatsApp',
  dietaryNotes: '',
  notifyWhatsapp: true,
  notifyDeals: true,
};

interface DemoSeedDefinition {
  id: string;
  label: string;
  roleTag: string;
  description: string;
  role: 'customer' | 'admin';
  fullName: string;
  email: string;
  phone: string;
  city: string;
  emergencyContact: string;
  password: string;
  preferences: TravellerPreferences;
  savedSlugs: string[];
}

const DEMO_SEEDS: DemoSeedDefinition[] = [
  {
    id: 'demo_admin',
    label: 'Veya Admin',
    roleTag: 'Admin Dashboard',
    description: 'Manage quote requests, Johannesburg dispatch vehicles, packages & customers.',
    role: 'admin',
    fullName: 'Veya Operations Admin',
    email: 'admin@veyaescapes.co.za',
    phone: '+27 80 000 0000',
    city: 'Sandton, Johannesburg',
    emergencyContact: 'Veya Operations Desk · +27 80 000 0000',
    password: 'VeyaAdmin2026!',
    preferences: {
      pickupHub: 'Sandton / Rosebank',
      roomSetup: 'King / Queen double room',
      mealBasis: 'Bed & Breakfast (B&B)',
      contactMethod: 'WhatsApp',
      dietaryNotes: 'Operations lead account.',
      notifyWhatsapp: true,
      notifyDeals: true,
    },
    savedSlugs: ['cape-town', 'knysna', 'graskop'],
  },
  {
    id: 'demo_customer',
    label: 'Thabo Mokoena',
    roleTag: 'Customer Dashboard',
    description: 'Track quote statuses, saved escapes, JHB pickup hub & trip preferences.',
    role: 'customer',
    fullName: 'Thabo Mokoena',
    email: 'customer@veyaescapes.co.za',
    phone: '+27 82 456 7890',
    city: 'Rosebank, Johannesburg',
    emergencyContact: 'Naledi Mokoena · +27 82 331 9940',
    password: 'VeyaCustomer2026!',
    preferences: {
      pickupHub: 'Sandton / Rosebank',
      roomSetup: 'King / Queen double room',
      mealBasis: 'Bed & Breakfast (B&B)',
      contactMethod: 'WhatsApp',
      dietaryNotes: 'No pork; prefers quiet garden or ocean-facing room.',
      notifyWhatsapp: true,
      notifyDeals: true,
    },
    savedSlugs: ['cape-town', 'knysna', 'graskop'],
  },
];

const INITIAL_ENQUIRIES: SavedEnquiryRecord[] = [
  {
    id: 'enq_seed_1',
    referenceCode: 'VEYA-264182',
    userId: 'demo_customer',
    travellerName: 'Thabo Mokoena',
    travellerEmail: 'customer@veyaescapes.co.za',
    travellerPhone: '+27 82 456 7890',
    destinationName: 'Knysna Garden Route Escape (Western Cape)',
    destinationSlug: 'knysna',
    travelWindow: '2027-01-15 to 2027-01-20 (5 nights)',
    travellersCount: 2,
    pickupHub: 'Sandton / Rosebank',
    estimatedTotal: 'R19,980',
    quotedAmount: 'R19,450',
    adminNote: 'Lagoon-view suite held; 06:30 Rosebank Gautrain departure confirmed.',
    status: 'Quote prepared',
    createdAt: '2026-12-02T10:15:00.000Z',
    brief: [
      'VEYA ESCAPES — GETAWAY ENQUIRY BRIEF [VEYA-264182]',
      '==================================================',
      'Lead Traveller: Thabo Mokoena',
      'WhatsApp / Mobile: +27 82 456 7890',
      'Email Address: customer@veyaescapes.co.za',
      'Preferred Contact: WhatsApp',
      '',
      'TRIP OVERVIEW',
      'Destination: Knysna Garden Route Escape (Western Cape)',
      'Travel Dates: 2027-01-15 to 2027-01-20 (5 nights · Exact dates)',
      'Party & Rooms: 2 adults, 0 children (2 total) · 1 room',
      'Room Configuration: King / Queen double room',
      'Meal / Board Basis: Bed & Breakfast (B&B)',
      'Return Transport: Included return road transfer from Johannesburg (Free) — Pickup area: Sandton / Rosebank',
      'Indicative Package Estimate: R19,980',
    ].join('\n'),
  },
  {
    id: 'enq_seed_2',
    referenceCode: 'VEYA-263905',
    userId: 'demo_customer',
    travellerName: 'Thabo Mokoena',
    travellerEmail: 'customer@veyaescapes.co.za',
    travellerPhone: '+27 82 456 7890',
    destinationName: 'Panorama Route & Graskop (Mpumalanga)',
    destinationSlug: 'graskop',
    travelWindow: 'Flexible (4 nights)',
    travellersCount: 2,
    pickupHub: 'Sandton / Rosebank',
    estimatedTotal: 'R12,980',
    status: 'Awaiting written quote',
    createdAt: '2026-12-07T14:40:00.000Z',
    brief: [
      'VEYA ESCAPES — GETAWAY ENQUIRY BRIEF [VEYA-263905]',
      '==================================================',
      'Lead Traveller: Thabo Mokoena',
      'WhatsApp / Mobile: +27 82 456 7890',
      'Email Address: customer@veyaescapes.co.za',
      'Destination: Panorama Route & Graskop (Mpumalanga)',
      'Travel Dates: Flexible (4 nights · ± 2–3 days flexible)',
      'Party & Rooms: 2 adults · 1 room',
      'Return Transport: Included return road transfer from Johannesburg (Free) — Sandton / Rosebank',
      'Indicative Package Estimate: R12,980',
    ].join('\n'),
  },
  {
    id: 'enq_seed_3',
    referenceCode: 'VEYA-265014',
    travellerName: 'Lindiwe Ndlovu',
    travellerEmail: 'lindiwe.n@example.co.za',
    travellerPhone: '+27 83 912 3405',
    destinationName: 'Drakensberg Peaks Stay (KwaZulu-Natal)',
    destinationSlug: 'drakensberg',
    travelWindow: '2027-02-12 to 2027-02-15 (3 nights)',
    travellersCount: 4,
    pickupHub: 'Midrand / Centurion',
    estimatedTotal: 'R21,960',
    quotedAmount: 'R21,200',
    adminNote: 'Interleading mountain chalet confirmed; Halaal dining notes forwarded.',
    status: 'Confirmed',
    createdAt: '2026-12-05T09:20:00.000Z',
    brief: [
      'VEYA ESCAPES — GETAWAY ENQUIRY BRIEF [VEYA-265014]',
      '==================================================',
      'Lead Traveller: Lindiwe Ndlovu',
      'WhatsApp / Mobile: +27 83 912 3405',
      'Email Address: lindiwe.n@example.co.za',
      'Destination: Drakensberg Peaks Stay (KwaZulu-Natal)',
      'Travel Dates: 2027-02-12 to 2027-02-15 (3 nights · Exact dates)',
      'Party & Rooms: 2 adults, 2 children (4 total) · 2 rooms',
      'Return Transport: Included return road transfer from Johannesburg (Free) — Midrand / Centurion',
      'Indicative Package Estimate: R21,960',
    ].join('\n'),
  },
  {
    id: 'enq_seed_4',
    referenceCode: 'VEYA-265288',
    travellerName: 'Kagiso Molefe',
    travellerEmail: 'kagiso.molefe@example.co.za',
    travellerPhone: '+27 71 882 1044',
    destinationName: 'Cape Town Atlantic & Mountain Stay (Western Cape)',
    destinationSlug: 'cape-town',
    travelWindow: '2027-03-04 to 2027-03-08 (4 nights)',
    travellersCount: 6,
    pickupHub: 'O.R. Tambo International Airport',
    estimatedTotal: 'R50,940',
    status: 'Awaiting written quote',
    createdAt: '2026-12-09T16:05:00.000Z',
    brief: [
      'VEYA ESCAPES — GETAWAY ENQUIRY BRIEF [VEYA-265288]',
      '==================================================',
      'Lead Traveller: Kagiso Molefe',
      'WhatsApp / Mobile: +27 71 882 1044',
      'Email Address: kagiso.molefe@example.co.za',
      'Destination: Cape Town Atlantic & Mountain Stay (Western Cape)',
      'Travel Dates: 2027-03-04 to 2027-03-08 (4 nights)',
      'Party & Rooms: 6 adults · 3 rooms',
      'Return Transport: Airport arrival pickup (O.R. Tambo / Lanseria)',
      'Indicative Package Estimate: R50,940',
    ].join('\n'),
  },
];

const INITIAL_DISPATCHES: DispatchRouteItem[] = [
  {
    id: 'disp_1',
    corridor: 'Johannesburg → Panorama Route (Graskop)',
    pickupHub: 'Sandton / Rosebank',
    departureDate: '2026-12-18',
    departureTime: '06:30',
    vehicle: '14-Seater Quantum Executive',
    passengers: 10,
    capacity: 14,
    status: 'Ready for Pickup',
  },
  {
    id: 'disp_2',
    corridor: 'Johannesburg → Drakensberg Peaks',
    pickupHub: 'Midrand / Centurion',
    departureDate: '2026-12-19',
    departureTime: '07:00',
    vehicle: '7-Seater Luxury MPV',
    passengers: 6,
    capacity: 7,
    status: 'Driver Assigned',
  },
  {
    id: 'disp_3',
    corridor: 'Johannesburg → Knysna Garden Route',
    pickupHub: 'O.R. Tambo International Airport',
    departureDate: '2027-01-15',
    departureTime: '05:45',
    vehicle: '22-Seater Mercedes Sprinter',
    passengers: 14,
    capacity: 22,
    status: 'Scheduled',
  },
  {
    id: 'disp_4',
    corridor: 'Johannesburg → Bela-Bela & Dinokeng',
    pickupHub: 'Johannesburg CBD / Park Station',
    departureDate: '2026-12-20',
    departureTime: '08:00',
    vehicle: '7-Seater Luxury MPV',
    passengers: 4,
    capacity: 7,
    status: 'Driver Assigned',
  },
];

export const DEMO_ACCOUNTS: DemoAccountSummary[] = DEMO_SEEDS.map((d) => ({
  id: d.id,
  label: d.label,
  roleTag: d.roleTag,
  role: d.role,
  description: d.description,
  fullName: d.fullName,
  email: d.email,
  password: d.password,
}));

const AuthContext = createContext<AuthContextValue | null>(null);

function normalizeUserRecord(record: Partial<StoredUserRecord>): StoredUserRecord {
  return {
    id: record.id ?? `usr_${Date.now().toString(36)}`,
    fullName: record.fullName ?? 'Veya Traveller',
    email: record.email ?? '',
    phone: record.phone ?? '',
    city: record.city ?? '',
    emergencyContact: record.emergencyContact ?? '',
    role: record.role === 'admin' ? 'admin' : 'customer',
    isDemo: Boolean(record.isDemo),
    preferences: {
      ...DEFAULT_PREFERENCES,
      ...(record.preferences ?? {}),
    },
    savedSlugs: Array.isArray(record.savedSlugs) ? record.savedSlugs : [],
    createdAt: record.createdAt ?? new Date().toISOString(),
    salt: record.salt ?? '',
    passwordHash: record.passwordHash ?? '',
  };
}

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonStorage(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function readStoredUsers(): StoredUserRecord[] {
  const parsed = readJsonStorage<Partial<StoredUserRecord>[]>(USERS_STORAGE_KEY, []);
  return Array.isArray(parsed) ? parsed.map(normalizeUserRecord) : [];
}

function readStoredEnquiries(): SavedEnquiryRecord[] {
  const parsed = readJsonStorage<SavedEnquiryRecord[] | null>(
    ENQUIRIES_STORAGE_KEY,
    null,
  );
  if (!Array.isArray(parsed)) {
    writeJsonStorage(ENQUIRIES_STORAGE_KEY, INITIAL_ENQUIRIES);
    return INITIAL_ENQUIRIES;
  }
  return parsed;
}

function readStoredDispatches(): DispatchRouteItem[] {
  const parsed = readJsonStorage<DispatchRouteItem[] | null>(
    DISPATCH_STORAGE_KEY,
    null,
  );
  if (!Array.isArray(parsed)) {
    writeJsonStorage(DISPATCH_STORAGE_KEY, INITIAL_DISPATCHES);
    return INITIAL_DISPATCHES;
  }
  return parsed;
}

function readSessionUserId(): string | null {
  try {
    return window.localStorage.getItem(SESSION_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeSessionUserId(userId: string | null): void {
  try {
    if (userId) {
      window.localStorage.setItem(SESSION_STORAGE_KEY, userId);
    } else {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

function stripSecrets(record: StoredUserRecord): AuthUser {
  const normalized = normalizeUserRecord(record);
  const { salt: _s, passwordHash: _p, ...publicUser } = normalized;
  return publicUser;
}

function generateSalt(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const payload = `${salt}:${password}`;
  if (
    typeof crypto !== 'undefined' &&
    crypto.subtle &&
    typeof TextEncoder !== 'undefined'
  ) {
    const data = new TextEncoder().encode(payload);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  let hash = 2166136261;
  for (let i = 0; i < payload.length; i += 1) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

async function ensureDemoAccountsSeeded(): Promise<StoredUserRecord[]> {
  const existing = readStoredUsers();
  let changed = false;
  const next = [...existing];

  for (const seed of DEMO_SEEDS) {
    const alreadyExists = next.some(
      (u) => normalizeEmail(u.email) === normalizeEmail(seed.email),
    );
    if (!alreadyExists) {
      const salt = `demo_salt_${seed.id}`;
      const passwordHash = await hashPassword(seed.password, salt);
      next.push({
        id: seed.id,
        fullName: seed.fullName,
        email: seed.email,
        phone: seed.phone,
        city: seed.city,
        emergencyContact: seed.emergencyContact,
        role: seed.role,
        isDemo: true,
        preferences: seed.preferences,
        savedSlugs: seed.savedSlugs,
        createdAt: '2026-10-01T08:00:00.000Z',
        salt,
        passwordHash,
      });
      changed = true;
    }
  }

  if (changed) {
    writeJsonStorage(USERS_STORAGE_KEY, next);
  }
  return next;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const activeId = readSessionUserId();
    if (!activeId) return null;
    const match = readStoredUsers().find((u) => u.id === activeId);
    return match ? stripSecrets(match) : null;
  });

  const [allUsers, setAllUsers] = useState<AuthUser[]>(() =>
    readStoredUsers().map(stripSecrets),
  );
  const [allEnquiries, setAllEnquiries] = useState<SavedEnquiryRecord[]>(() =>
    readStoredEnquiries(),
  );
  const [dispatches, setDispatches] = useState<DispatchRouteItem[]>(() =>
    readStoredDispatches(),
  );

  useEffect(() => {
    void ensureDemoAccountsSeeded().then((seeded) => {
      setAllUsers(seeded.map(stripSecrets));
    });
  }, []);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === SESSION_STORAGE_KEY || event.key === USERS_STORAGE_KEY) {
        const users = readStoredUsers();
        setAllUsers(users.map(stripSecrets));
        const activeId = readSessionUserId();
        const match = activeId ? users.find((u) => u.id === activeId) : undefined;
        setUser(match ? stripSecrets(match) : null);
      }
      if (event.key === ENQUIRIES_STORAGE_KEY) {
        setAllEnquiries(readStoredEnquiries());
      }
      if (event.key === DISPATCH_STORAGE_KEY) {
        setDispatches(readStoredDispatches());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const signUp = useCallback(async (input: SignUpInput): Promise<AuthResult> => {
    const fullName = input.fullName.trim();
    const email = normalizeEmail(input.email);
    const phone = input.phone.trim();
    const password = input.password;

    if (fullName.length < 2) {
      return { ok: false, error: 'Please enter your full name.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (password.length < 8) {
      return { ok: false, error: 'Password must be at least 8 characters long.' };
    }

    const users = await ensureDemoAccountsSeeded();
    if (users.some((u) => normalizeEmail(u.email) === email)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }

    const salt = generateSalt();
    const passwordHash = await hashPassword(password, salt);
    const newRecord: StoredUserRecord = {
      id: `usr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
      fullName,
      email,
      phone,
      city: '',
      emergencyContact: '',
      role: 'customer',
      isDemo: false,
      preferences: { ...DEFAULT_PREFERENCES },
      savedSlugs: [],
      createdAt: new Date().toISOString(),
      salt,
      passwordHash,
    };

    const nextUsers = [newRecord, ...users];
    writeJsonStorage(USERS_STORAGE_KEY, nextUsers);
    writeSessionUserId(newRecord.id);
    const publicUser = stripSecrets(newRecord);
    setAllUsers(nextUsers.map(stripSecrets));
    setUser(publicUser);
    return { ok: true, user: publicUser };
  }, []);

  const login = useCallback(async (input: LoginInput): Promise<AuthResult> => {
    const email = normalizeEmail(input.email);
    const password = input.password;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password) {
      return { ok: false, error: 'Please enter your email and password.' };
    }

    const users = await ensureDemoAccountsSeeded();
    setAllUsers(users.map(stripSecrets));
    const match = users.find((u) => normalizeEmail(u.email) === email);
    if (!match) {
      return { ok: false, error: 'Incorrect email or password.' };
    }

    const candidateHash = await hashPassword(password, match.salt);
    if (candidateHash !== match.passwordHash) {
      return { ok: false, error: 'Incorrect email or password.' };
    }

    writeSessionUserId(match.id);
    const publicUser = stripSecrets(match);
    setUser(publicUser);
    return { ok: true, user: publicUser };
  }, []);

  const loginWithDemo = useCallback(async (demoEmail: string): Promise<AuthResult> => {
    const users = await ensureDemoAccountsSeeded();
    setAllUsers(users.map(stripSecrets));
    const match = users.find(
      (u) => normalizeEmail(u.email) === normalizeEmail(demoEmail),
    );
    if (!match) {
      return { ok: false, error: 'Demo account unavailable.' };
    }
    writeSessionUserId(match.id);
    const publicUser = stripSecrets(match);
    setUser(publicUser);
    return { ok: true, user: publicUser };
  }, []);

  const logout = useCallback(() => {
    writeSessionUserId(null);
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    (updates: {
      fullName: string;
      phone: string;
      city: string;
      emergencyContact: string;
    }): AuthResult => {
      if (!user) return { ok: false, error: 'Not signed in.' };
      const fullName = updates.fullName.trim();
      const phone = updates.phone.trim();
      const city = updates.city.trim();
      const emergencyContact = updates.emergencyContact.trim();
      if (fullName.length < 2) {
        return { ok: false, error: 'Please enter your full name.' };
      }
      const users = readStoredUsers();
      const updated = users.map((u) =>
        u.id === user.id
          ? { ...u, fullName, phone, city, emergencyContact }
          : u,
      );
      writeJsonStorage(USERS_STORAGE_KEY, updated);
      setAllUsers(updated.map(stripSecrets));
      const next = updated.find((u) => u.id === user.id);
      if (next) setUser(stripSecrets(next));
      return { ok: true };
    },
    [user],
  );

  const updatePreferences = useCallback(
    (preferences: TravellerPreferences): AuthResult => {
      if (!user) return { ok: false, error: 'Not signed in.' };
      const users = readStoredUsers();
      const updated = users.map((u) =>
        u.id === user.id ? { ...u, preferences } : u,
      );
      writeJsonStorage(USERS_STORAGE_KEY, updated);
      setAllUsers(updated.map(stripSecrets));
      const next = updated.find((u) => u.id === user.id);
      if (next) setUser(stripSecrets(next));
      return { ok: true };
    },
    [user],
  );

  const changePassword = useCallback(
    async (currentPassword: string, nextPassword: string): Promise<AuthResult> => {
      if (!user) return { ok: false, error: 'Not signed in.' };
      if (nextPassword.length < 8) {
        return { ok: false, error: 'New password must be at least 8 characters long.' };
      }
      const users = readStoredUsers();
      const match = users.find((u) => u.id === user.id);
      if (!match) return { ok: false, error: 'Account not found.' };

      const currentHash = await hashPassword(currentPassword, match.salt);
      if (currentHash !== match.passwordHash) {
        return { ok: false, error: 'Current password is incorrect.' };
      }

      const newSalt = generateSalt();
      const newHash = await hashPassword(nextPassword, newSalt);
      const updated = users.map((u) =>
        u.id === user.id ? { ...u, salt: newSalt, passwordHash: newHash } : u,
      );
      writeJsonStorage(USERS_STORAGE_KEY, updated);
      return { ok: true };
    },
    [user],
  );

  const toggleSavedSlug = useCallback(
    (slug: string) => {
      if (!user) return;
      const users = readStoredUsers();
      const updated = users.map((u) => {
        if (u.id !== user.id) return u;
        const exists = u.savedSlugs.includes(slug);
        const savedSlugs = exists
          ? u.savedSlugs.filter((s) => s !== slug)
          : [slug, ...u.savedSlugs];
        return { ...u, savedSlugs };
      });
      writeJsonStorage(USERS_STORAGE_KEY, updated);
      setAllUsers(updated.map(stripSecrets));
      const next = updated.find((u) => u.id === user.id);
      if (next) setUser(stripSecrets(next));
    },
    [user],
  );

  const recordEnquiry = useCallback(
    (
      entry: Omit<SavedEnquiryRecord, 'id' | 'createdAt' | 'status'> & {
        status?: EnquiryStatus;
      },
    ) => {
      const current = readStoredEnquiries();
      const newRecord: SavedEnquiryRecord = {
        ...entry,
        userId: entry.userId ?? user?.id,
        status: entry.status ?? 'Awaiting written quote',
        id: `enq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
        createdAt: new Date().toISOString(),
      };
      const next = [newRecord, ...current].slice(0, 50);
      writeJsonStorage(ENQUIRIES_STORAGE_KEY, next);
      setAllEnquiries(next);
    },
    [user],
  );

  const updateEnquiry = useCallback(
    (
      enquiryId: string,
      updates: Partial<Pick<SavedEnquiryRecord, 'status' | 'quotedAmount' | 'adminNote'>>,
    ) => {
      const current = readStoredEnquiries();
      const next = current.map((enq) =>
        enq.id === enquiryId ? { ...enq, ...updates } : enq,
      );
      writeJsonStorage(ENQUIRIES_STORAGE_KEY, next);
      setAllEnquiries(next);
    },
    [],
  );

  const updateDispatchStatus = useCallback(
    (dispatchId: string, status: DispatchRouteItem['status']) => {
      const current = readStoredDispatches();
      const next = current.map((d) =>
        d.id === dispatchId ? { ...d, status } : d,
      );
      writeJsonStorage(DISPATCH_STORAGE_KEY, next);
      setDispatches(next);
    },
    [],
  );

  const resetDemoData = useCallback(async () => {
    writeJsonStorage(ENQUIRIES_STORAGE_KEY, INITIAL_ENQUIRIES);
    writeJsonStorage(DISPATCH_STORAGE_KEY, INITIAL_DISPATCHES);
    setAllEnquiries(INITIAL_ENQUIRIES);
    setDispatches(INITIAL_DISPATCHES);
    const seeded = await ensureDemoAccountsSeeded();
    setAllUsers(seeded.map(stripSecrets));
  }, []);

  const userEnquiries = useMemo(() => {
    if (!user) return [];
    const emailNorm = normalizeEmail(user.email);
    return allEnquiries.filter(
      (enq) =>
        enq.userId === user.id || normalizeEmail(enq.travellerEmail) === emailNorm,
    );
  }, [allEnquiries, user]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      demoAccounts: DEMO_ACCOUNTS,
      allUsers,
      allEnquiries,
      userEnquiries,
      dispatches,
      signUp,
      login,
      loginWithDemo,
      logout,
      updateProfile,
      updatePreferences,
      changePassword,
      toggleSavedSlug,
      recordEnquiry,
      updateEnquiry,
      updateDispatchStatus,
      resetDemoData,
    }),
    [
      user,
      allUsers,
      allEnquiries,
      userEnquiries,
      dispatches,
      signUp,
      login,
      loginWithDemo,
      logout,
      updateProfile,
      updatePreferences,
      changePassword,
      toggleSavedSlug,
      recordEnquiry,
      updateEnquiry,
      updateDispatchStatus,
      resetDemoData,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
