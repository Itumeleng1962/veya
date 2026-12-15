export type DestinationCategory =
  | 'Bush & wildlife'
  | 'Lakeside & leisure'
  | 'Spa & relaxation'
  | 'Mountains & nature'
  | 'Coast & beaches'
  | 'Wild landscapes';

export type ExperienceGroup =
  | 'Romantic escapes'
  | 'Bush & safari'
  | 'Coastal retreats'
  | 'Nature retreats';

export type TravelStyleGroup =
  | 'Romantic Getaways'
  | 'Family Holidays'
  | 'Luxury & Safari'
  | 'Group Getaways';

export interface AvailabilitySlot {
  date: string;
  spotsLeft: number;
  status: 'Open' | 'Limited' | 'Waitlist';
}

export interface CustomerReview {
  id: string;
  author: string;
  city: string;
  destinationSlug: string;
  destinationName: string;
  rating: number;
  tripType: string;
  dateLabel: string;
  quote: string;
}

export interface SeasonalPromotion {
  id: string;
  badge: string;
  title: string;
  description: string;
  code: string;
  discountLabel: string;
  destinationSlug: string;
  validUntil: string;
}

export interface Destination {
  slug: string;
  name: string;
  place: string;
  province: string;
  nights: number;
  price: number;
  tag: string;
  category: DestinationCategory;
  experienceGroup: ExperienceGroup;
  travelStyles: TravelStyleGroup[];
  propertyType: string;
  facilities: string[];
  rating: number;
  reviewCount: number;
  promoTag?: string;
  promoSavings?: number;
  availableDepartures: AvailabilitySlot[];
  kicker: string;
  subtitle: string;
  description: string;
  highlights: string[];
  optional: string[];
  image: string;
  lat: number;
  lng: number;
  coordinates: string;
  distanceLabel: string;
  featuredOnHome?: boolean;
}

export interface FaqItem {
  question: string;
  answer: string;
  topic: 'Transport' | 'Pricing' | 'Booking';
}

export const JOHANNESBURG_HUB = {
  name: 'Johannesburg Departure Hub',
  lat: -26.2041,
  lng: 28.0473,
};

export const EDITORIAL_IMAGES = {
  coastalDrive: '/src/assets/images/south-africa-coastal-drive.jpg',
  lodgeVeranda: '/src/assets/images/boutique-safari-lodge-interior.jpg',
};

export const EXPERIENCE_CARDS: {
  title: ExperienceGroup;
  categoryFilter: DestinationCategory;
  subtitle: string;
  image: string;
}[] = [
  {
    title: 'Romantic escapes',
    categoryFilter: 'Spa & relaxation',
    subtitle: 'Private decks, mineral springs and unhurried sunsets',
    image: '/src/assets/images/bela-bela-waterberg-lodge.jpg',
  },
  {
    title: 'Bush & safari',
    categoryFilter: 'Bush & wildlife',
    subtitle: 'Lantern-lit bomas, big-five reserves and bushveld calm',
    image: '/src/assets/images/dinokeng-bush-escape.jpg',
  },
  {
    title: 'Coastal retreats',
    categoryFilter: 'Coast & beaches',
    subtitle: 'Atlantic cliffs, Garden Route lagoons and ocean air',
    image: '/src/assets/images/knysna-coast.jpg',
  },
  {
    title: 'Nature retreats',
    categoryFilter: 'Mountains & nature',
    subtitle: 'Basalt peaks, waterfall canyons and mountain villages',
    image: '/src/assets/images/drakensberg-mountain-stay.jpg',
  },
];

export const TRAVEL_STYLE_CARDS: {
  title: TravelStyleGroup;
  description: string;
  image: string;
  suggestedSlug: string;
}[] = [
  {
    title: 'Romantic Getaways',
    description: 'Couples, anniversaries, honeymoon packages and private escapes.',
    image: '/src/assets/images/hartbeespoort-dam-sunset.jpg',
    suggestedSlug: 'hartbeespoort',
  },
  {
    title: 'Family Holidays',
    description: 'Family-friendly accommodation, activities and holiday packages.',
    image: '/src/assets/images/drakensberg-mountain-stay.jpg',
    suggestedSlug: 'drakensberg',
  },
  {
    title: 'Luxury & Safari',
    description: 'Premium lodges, wildlife experiences and luxury stays.',
    image: '/src/assets/images/boutique-safari-lodge-interior.jpg',
    suggestedSlug: 'dinokeng',
  },
  {
    title: 'Group Getaways',
    description: "Friends' trips, birthday celebrations and group bookings.",
    image: '/src/assets/images/jeffreys-bay-coast.jpg',
    suggestedSlug: 'jeffreys-bay',
  },
];

export const SEASONAL_PROMOTIONS: SeasonalPromotion[] = [
  {
    id: 'promo-early-bird',
    badge: 'EARLY-BIRD OFFER',
    title: 'Save R650 pp on 5-Night Garden Route Escapes',
    description:
      'Includes boutique waterfront accommodation in Knysna plus free return road transport from Johannesburg.',
    code: 'VEYAGARDEN',
    discountLabel: 'R650 OFF PP',
    destinationSlug: 'knysna',
    validUntil: '31 Jan 2027',
  },
  {
    id: 'promo-group-4',
    badge: 'GROUP & FAMILY SPECIAL',
    title: '4+ Travellers: Complimentary Panorama Viewpoint Transfers',
    description:
      'Book four or more guests on our 4-night Mpumalanga highlands trip and enjoy included canyon stops.',
    code: 'VEYAPANORAMA',
    discountLabel: 'GROUP PERK',
    destinationSlug: 'graskop',
    validUntil: '28 Feb 2027',
  },
  {
    id: 'promo-bush-reset',
    badge: 'WEEKEND RESET',
    title: '3-Night Dinokeng Bushveld Break from R3,790 pp',
    description:
      'Short drive from Johannesburg with lantern-lit lodge stays and zero separate shuttle fees.',
    code: 'VEYABUSH',
    discountLabel: 'FROM R3,790',
    destinationSlug: 'dinokeng',
    validUntil: '15 Mar 2027',
  },
];

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    author: 'Thabo & Naledi M.',
    city: 'Rosebank, Johannesburg',
    destinationSlug: 'knysna',
    destinationName: 'Knysna Garden Route Escape',
    rating: 5,
    tripType: 'Couples getaway · 5 nights',
    dateLabel: 'November 2026',
    quote:
      'Having the return transport from Rosebank bundled into one clear quote took all the stress out of planning. The lagoon stay was spotless and every pickup time ran on schedule.',
  },
  {
    id: 'rev-2',
    author: 'Lindiwe Ndlovu',
    city: 'Midrand, Gauteng',
    destinationSlug: 'drakensberg',
    destinationName: 'Drakensberg Mountain Stay',
    rating: 5,
    tripType: 'Family holiday · 4 nights',
    dateLabel: 'October 2026',
    quote:
      'Travelling with kids is usually chaotic, but Veya arranged interleading rooms, confirmed our Halaal meal notes in writing, and picked us up right in Midrand.',
  },
  {
    id: 'rev-3',
    author: 'Kagiso & Friends (6)',
    city: 'Sandton, Johannesburg',
    destinationSlug: 'graskop',
    destinationName: 'Panorama Route Escape',
    rating: 5,
    tripType: 'Group trip · 4 nights',
    dateLabel: 'December 2026',
    quote:
      'Our whole crew rode together in a spacious shuttle without splitting cars or paying hidden transfer surcharges. Best value long-weekend escape we have booked.',
  },
  {
    id: 'rev-4',
    author: 'Sibusiso K.',
    city: 'Pretoria East',
    destinationSlug: 'dinokeng',
    destinationName: 'Dinokeng Bush Escape',
    rating: 5,
    tripType: 'Anniversary reset · 3 nights',
    dateLabel: 'November 2026',
    quote:
      'Transparent written quote first, fast WhatsApp support, and an unforgettable bushveld lodge only a short drive out of Gauteng.',
  },
];

export const DESTINATIONS: Destination[] = [
  {
    slug: 'cape-town',
    name: 'Cape Town Atlantic & Mountain Stay',
    place: 'Cape Town',
    province: 'Western Cape',
    nights: 4,
    price: 8490,
    tag: 'Signature city & coast',
    category: 'Coast & beaches',
    experienceGroup: 'Coastal retreats',
    travelStyles: ['Romantic Getaways', 'Group Getaways'],
    propertyType: 'Boutique Atlantic Seaboard Suites',
    facilities: [
      'High-speed Wi-Fi',
      'Breakfast included option',
      'Pool & sun terrace',
      'Air-conditioning',
      'Return JHB transport',
    ],
    rating: 4.9,
    reviewCount: 48,
    promoTag: 'Most requested coastal stay',
    availableDepartures: [
      { date: '2027-01-14', spotsLeft: 6, status: 'Open' },
      { date: '2027-01-28', spotsLeft: 3, status: 'Limited' },
      { date: '2027-02-11', spotsLeft: 8, status: 'Open' },
      { date: '2027-02-25', spotsLeft: 2, status: 'Limited' },
    ],
    kicker: 'Between mountain and ocean',
    subtitle: 'Table Mountain mornings, Atlantic Seaboard sunsets and Chapman’s Peak drives.',
    description:
      'Settle beneath Table Mountain with effortless access to Camps Bay, Clifton coves, Constantia winelands and the Cape Peninsula coastline. Crafted for travellers who want boutique Cape Town stays paired with unhurried coastal discovery.',
    highlights: [
      'Chapman’s Peak & Cape Peninsula scenic drive',
      'Atlantic Seaboard & Table Mountain views',
      'Waterfront dining, galleries & markets',
      'Four-night Cape Town & surrounds base',
    ],
    optional: [
      'Table Mountain Aerial Cableway ascent',
      'Constantia valley wine tasting',
      'Boulders Beach & Cape Point coastal tour',
    ],
    image: '/src/assets/images/south-africa-coastal-drive.jpg',
    lat: -33.9249,
    lng: 18.4241,
    coordinates: '33.9249° S, 18.4241° E',
    distanceLabel: 'Cape Peninsula & Atlantic Coast',
    featuredOnHome: true,
  },
  {
    slug: 'knysna',
    name: 'Knysna Garden Route Escape',
    place: 'Knysna',
    province: 'Western Cape',
    nights: 5,
    price: 9990,
    tag: 'Bucket-list',
    category: 'Coast & beaches',
    experienceGroup: 'Coastal retreats',
    travelStyles: ['Romantic Getaways', 'Family Holidays'],
    propertyType: 'Waterfront Lagoon Lodge',
    facilities: [
      'Lagoon-view deck',
      'Complimentary Wi-Fi',
      'Heated plunge pool',
      'Private en-suite baths',
      'Return JHB transport',
    ],
    rating: 4.9,
    reviewCount: 62,
    promoTag: 'Early-bird R650 pp off',
    promoSavings: 650,
    availableDepartures: [
      { date: '2027-01-15', spotsLeft: 4, status: 'Limited' },
      { date: '2027-02-05', spotsLeft: 8, status: 'Open' },
      { date: '2027-02-19', spotsLeft: 6, status: 'Open' },
      { date: '2027-03-05', spotsLeft: 1, status: 'Waitlist' },
    ],
    kicker: 'A little more wonder',
    subtitle: 'Ocean blues, forest greens and the laid-back charm of the Garden Route.',
    description:
      'Explore one of South Africa’s most scenic coastal regions. From the iconic Knysna Heads to quiet waterfront mornings, this five-night escape is crafted for travellers who want sweeping coastal vistas, discovery and unhurried time to unwind.',
    highlights: [
      'The Knysna Heads viewpoint & lagoon',
      'Garden Route coastal forest scenery',
      'Relaxed waterfront dining & markets',
      'Five-night coastal getaway pace',
    ],
    optional: [
      'Lagoon cruises and boating',
      'Featherbed Nature Reserve excursions',
      'Nearby beach and forest hikes',
    ],
    image: '/src/assets/images/knysna-coast.jpg',
    lat: -34.0351,
    lng: 23.0465,
    coordinates: '34.0351° S, 23.0465° E',
    distanceLabel: 'Garden Route Coast',
    featuredOnHome: true,
  },
  {
    slug: 'graskop',
    name: 'Panorama Route Escape',
    place: 'Graskop & surrounds',
    province: 'Mpumalanga',
    nights: 4,
    price: 5290,
    tag: 'Scenic bestseller',
    category: 'Mountains & nature',
    experienceGroup: 'Nature retreats',
    travelStyles: ['Family Holidays', 'Group Getaways'],
    propertyType: 'Escarpment Timber Chalets',
    facilities: [
      'Fireplace lounge',
      'Mountain-view patio',
      'Free Wi-Fi',
      'Braai & outdoor deck',
      'Return JHB transport',
    ],
    rating: 4.8,
    reviewCount: 74,
    promoTag: 'Group 4+ perk included',
    availableDepartures: [
      { date: '2026-12-18', spotsLeft: 4, status: 'Limited' },
      { date: '2027-01-09', spotsLeft: 10, status: 'Open' },
      { date: '2027-01-23', spotsLeft: 8, status: 'Open' },
      { date: '2027-02-06', spotsLeft: 6, status: 'Open' },
    ],
    kicker: 'Chase the view',
    subtitle: 'Waterfalls, winding mountain passes and dramatic canyon landscapes.',
    description:
      'Discover the Panorama Route with a base around Graskop. This four-night escape leaves generous room for misty morning canyon viewpoints, waterfalls and crisp escarpment air without rushing a single stop.',
    highlights: [
      'Panorama Route escarpment vistas',
      'Graskop & Three Rondavels surrounds',
      'Cascading waterfall stops along the route',
      'Four unhurried nights in the highlands',
    ],
    optional: [
      'God’s Window & Pinnacle Rock',
      'Blyde River Canyon viewpoints',
      'Graskop Gorge Lift & forest boardwalk',
    ],
    image: '/src/assets/images/panorama-graskop-canyon.jpg',
    lat: -24.9333,
    lng: 30.8333,
    coordinates: '24.9333° S, 30.8333° E',
    distanceLabel: 'Mpumalanga Escarpment',
    featuredOnHome: true,
  },
  {
    slug: 'drakensberg',
    name: 'Drakensberg Mountain Stay',
    place: 'Central Drakensberg',
    province: 'KwaZulu-Natal',
    nights: 4,
    price: 5990,
    tag: 'Nature lovers',
    category: 'Mountains & nature',
    experienceGroup: 'Nature retreats',
    travelStyles: ['Family Holidays', 'Romantic Getaways'],
    propertyType: 'Alpine Country Cottages',
    facilities: [
      'Interleading family rooms',
      'Swimming pool',
      'Wood-burning hearth',
      'Free Wi-Fi',
      'Return JHB transport',
    ],
    rating: 4.9,
    reviewCount: 51,
    availableDepartures: [
      { date: '2026-12-19', spotsLeft: 2, status: 'Limited' },
      { date: '2027-01-16', spotsLeft: 8, status: 'Open' },
      { date: '2027-02-12', spotsLeft: 5, status: 'Open' },
      { date: '2027-02-26', spotsLeft: 9, status: 'Open' },
    ],
    kicker: 'Room to breathe',
    subtitle: 'Big basalt amphitheatre views, peaceful valleys and slow alpine mornings.',
    description:
      'A nature-led retreat in the Central Drakensberg with time to enjoy sweeping mountain scenery, comfortable country accommodation and optional outdoor trails. Ideal for resetting your rhythm.',
    highlights: [
      'Iconic basalt mountain scenery',
      'Peaceful valley & grassland setting',
      'Guided trail access nearby',
      'Four-night mountain sanctuary',
    ],
    optional: [
      'Guided mountain walks or hikes',
      'Scenic ridge viewpoints & birding',
      'Country cafés & local craft stops',
    ],
    image: '/src/assets/images/drakensberg-mountain-stay.jpg',
    lat: -29.018,
    lng: 29.406,
    coordinates: '29.0180° S, 29.4060° E',
    distanceLabel: 'Central Drakensberg',
    featuredOnHome: true,
  },
  {
    slug: 'dinokeng',
    name: 'Dinokeng Bush Escape',
    place: 'Dinokeng Game Reserve',
    province: 'Gauteng',
    nights: 3,
    price: 3790,
    tag: 'Close to home',
    category: 'Bush & wildlife',
    experienceGroup: 'Bush & safari',
    travelStyles: ['Luxury & Safari', 'Romantic Getaways'],
    propertyType: 'Private Bushveld Tented Lodge',
    facilities: [
      'Boma & firepit deck',
      'Plunge pool',
      'Game-drive ready',
      'Air-conditioning',
      'Return JHB transport',
    ],
    rating: 4.8,
    reviewCount: 67,
    promoTag: 'Weekend best value',
    availableDepartures: [
      { date: '2026-12-20', spotsLeft: 3, status: 'Limited' },
      { date: '2027-01-08', spotsLeft: 8, status: 'Open' },
      { date: '2027-01-22', spotsLeft: 6, status: 'Open' },
      { date: '2027-02-05', spotsLeft: 8, status: 'Open' },
    ],
    kicker: 'The bush is closer than you think',
    subtitle: 'Swap the city skyline for acacia trees, lantern-lit decks and quiet mornings.',
    description:
      'A bushveld break close to Johannesburg, tailored for couples and small groups who want a genuine wildlife escape without a long haul. Unwind under open skies and explore this big-five corner of Gauteng.',
    highlights: [
      'Authentic Gauteng bushveld landscapes',
      'Wildlife-viewing opportunities nearby',
      'Short, effortless journey from Johannesburg',
      'Unhurried twilight afternoons',
    ],
    optional: [
      'Guided game drives (subject to venue fees)',
      'Sunset deck dining & boma evenings',
      'Permitted bush walks & birding',
    ],
    image: '/src/assets/images/dinokeng-bush-escape.jpg',
    lat: -25.3782,
    lng: 28.3484,
    coordinates: '25.3782° S, 28.3484° E',
    distanceLabel: 'Northern Gauteng Bushveld',
    featuredOnHome: true,
  },
  {
    slug: 'clarens',
    name: 'Clarens Mountain Hideaway',
    place: 'Clarens',
    province: 'Free State',
    nights: 3,
    price: 4590,
    tag: 'Art & mountains',
    category: 'Mountains & nature',
    experienceGroup: 'Nature retreats',
    travelStyles: ['Romantic Getaways', 'Group Getaways'],
    propertyType: 'Sandstone Village Guesthouse',
    facilities: [
      'Walkable village access',
      'Fireplace lounge',
      'Garden courtyard',
      'Free Wi-Fi',
      'Return JHB transport',
    ],
    rating: 4.8,
    reviewCount: 43,
    availableDepartures: [
      { date: '2027-01-10', spotsLeft: 6, status: 'Open' },
      { date: '2027-01-24', spotsLeft: 4, status: 'Limited' },
      { date: '2027-02-07', spotsLeft: 8, status: 'Open' },
    ],
    kicker: 'Small town, big feeling',
    subtitle: 'Crisp mountain air, sandstone galleries and slow mornings in the Maluti foothills.',
    description:
      'A mountain-village escape known for charming cafés, sunlit sandstone cliffs and effortless access to Golden Gate Highlands National Park nearby. The quintessential weekend change of pace.',
    highlights: [
      'Scenic Maluti foothills backdrop',
      'Village cafés and independent galleries',
      'Golden Gate National Park proximity',
      'Cosy sandstone town atmosphere',
    ],
    optional: [
      'Golden Gate Highlands scenic loop',
      'Local craft breweries & art studios',
      'Guided horseback trails & hikes',
    ],
    image: '/src/assets/images/clarens-mountain-village.jpg',
    lat: -28.5142,
    lng: 28.4192,
    coordinates: '28.5142° S, 28.4192° E',
    distanceLabel: 'Maluti Foothills',
    featuredOnHome: true,
  },
  {
    slug: 'jeffreys-bay',
    name: 'Jeffreys Bay Coastal Days',
    place: 'Jeffreys Bay',
    province: 'Eastern Cape',
    nights: 5,
    price: 8990,
    tag: 'Ocean escape',
    category: 'Coast & beaches',
    experienceGroup: 'Coastal retreats',
    travelStyles: ['Group Getaways', 'Family Holidays'],
    propertyType: 'Beachfront Surf-View Villas',
    facilities: [
      'Direct beach walkway',
      'Ocean-facing balcony',
      'Outdoor braai terrace',
      'Free Wi-Fi',
      'Return JHB transport',
    ],
    rating: 4.8,
    reviewCount: 39,
    availableDepartures: [
      { date: '2027-01-17', spotsLeft: 8, status: 'Open' },
      { date: '2027-02-01', spotsLeft: 6, status: 'Open' },
      { date: '2027-02-20', spotsLeft: 3, status: 'Limited' },
    ],
    kicker: 'Five nights by the ocean',
    subtitle: 'Salty dawn air, clean rolling swells and long beach walks with nowhere to rush.',
    description:
      'Trade everyday routines for the coastal rhythm of Jeffreys Bay. With five full nights to unwind, you can soak in sunrise shoreline walks, surf culture and the relaxed pace of the Sunshine Coast.',
    highlights: [
      'Expansive sandy beaches at dawn',
      'Iconic South African surf culture',
      'Five unhurried nights by the sea',
      'Coastal coffee spots & shell beaches',
    ],
    optional: [
      'Surf lessons & board hire',
      'Dolphin-spotting beach excursions',
      'St Francis Bay canal & seafood dining',
    ],
    image: '/src/assets/images/jeffreys-bay-coast.jpg',
    lat: -34.0507,
    lng: 24.9102,
    coordinates: '34.0507° S, 24.9102° E',
    distanceLabel: 'Eastern Cape Coast',
    featuredOnHome: true,
  },
  {
    slug: 'hartbeespoort',
    name: 'Harties Slow Weekend',
    place: 'Hartbeespoort',
    province: 'North West',
    nights: 3,
    price: 3990,
    tag: 'Couples favourite',
    category: 'Lakeside & leisure',
    experienceGroup: 'Romantic escapes',
    travelStyles: ['Romantic Getaways', 'Group Getaways'],
    propertyType: 'Lakeside Boutique Suites',
    facilities: [
      'Dam-view infinity pool',
      'Private sunset patio',
      'Air-conditioning',
      'Free Wi-Fi',
      'Return JHB transport',
    ],
    rating: 4.7,
    reviewCount: 55,
    availableDepartures: [
      { date: '2026-12-26', spotsLeft: 4, status: 'Limited' },
      { date: '2027-01-15', spotsLeft: 8, status: 'Open' },
      { date: '2027-01-29', spotsLeft: 10, status: 'Open' },
    ],
    kicker: 'Closer to the good life',
    subtitle: 'Dam reflections, Magaliesberg ridges and three nights to do as little as you please.',
    description:
      'The easy-going Hartbeespoort getaway removes travel friction without sacrificing scenery. From Magaliesberg mountain vistas around the water to weekend artisan markets, Harties delivers an effortless reset.',
    highlights: [
      'Magaliesberg & dam water views',
      'Relaxed lakeside dining & craft markets',
      'Quick door-to-door trip from Johannesburg',
      'Three nights to decompress',
    ],
    optional: [
      'Hartbeespoort Aerial Cableway',
      'Sunset boat cruises on the dam',
      'Artisan farm stalls & local markets',
    ],
    image: '/src/assets/images/hartbeespoort-dam-sunset.jpg',
    lat: -25.7364,
    lng: 27.852,
    coordinates: '25.7364° S, 27.8520° E',
    distanceLabel: 'Magaliesberg Valley',
  },
  {
    slug: 'bela-bela',
    name: 'Bela-Bela Rest & Reset',
    place: 'Bela-Bela / Waterberg',
    province: 'Limpopo',
    nights: 3,
    price: 4290,
    tag: 'Relax & recharge',
    category: 'Spa & relaxation',
    experienceGroup: 'Romantic escapes',
    travelStyles: ['Romantic Getaways', 'Luxury & Safari'],
    propertyType: 'Waterberg Spa & Bush Resort',
    facilities: [
      'Mineral spa access',
      'Private plunge pool',
      'Bushveld dining terrace',
      'Air-conditioning',
      'Return JHB transport',
    ],
    rating: 4.8,
    reviewCount: 46,
    availableDepartures: [
      { date: '2027-01-11', spotsLeft: 6, status: 'Open' },
      { date: '2027-01-25', spotsLeft: 5, status: 'Open' },
      { date: '2027-02-14', spotsLeft: 2, status: 'Limited' },
    ],
    kicker: 'Your out-of-office moment',
    subtitle: 'Warm Waterberg days, bushveld stillness and zero alarm clocks.',
    description:
      'A restorative break in the Waterberg region where warm mineral springs, resort-style stillness and open thornveld horizons create the ideal setting for a three-night reset.',
    highlights: [
      'Sun-drenched Waterberg bushveld atmosphere',
      'Space built for quiet rest and recharge',
      'Resort-style getaway options',
      'Tailored for couples or close friends',
    ],
    optional: [
      'Mineral hot-spring & spa sessions',
      'Guided bushveld drives & stargazing',
      'Local Limpopo country dining',
    ],
    image: '/src/assets/images/bela-bela-waterberg-lodge.jpg',
    lat: -24.8833,
    lng: 28.2833,
    coordinates: '24.8833° S, 28.2833° E',
    distanceLabel: 'Waterberg Region',
  },
  {
    slug: 'augrabies',
    name: 'Augrabies Desert & Falls',
    place: 'Augrabies Falls area',
    province: 'Northern Cape',
    nights: 5,
    price: 8990,
    tag: 'Something different',
    category: 'Wild landscapes',
    experienceGroup: 'Bush & safari',
    travelStyles: ['Luxury & Safari', 'Group Getaways'],
    propertyType: 'Kalahari Gorge Desert Camp',
    facilities: [
      'Stargazing deck',
      'Canyon pool',
      'Air-conditioning',
      'Guided park access',
      'Return JHB transport',
    ],
    rating: 4.9,
    reviewCount: 29,
    availableDepartures: [
      { date: '2027-02-08', spotsLeft: 6, status: 'Open' },
      { date: '2027-03-01', spotsLeft: 4, status: 'Limited' },
    ],
    kicker: 'The wild side of wonder',
    subtitle: 'Wide-open Kalahari fringes, sculpted granite gorges and thundering river falls.',
    description:
      'Venture into the Northern Cape to witness the raw drama of Augrabies Falls and the ochre granite canyon of the Orange River. Five nights give you the breathing room to savour one of Southern Africa’s boldest landscapes.',
    highlights: [
      'Augrabies granite gorge & waterfall vistas',
      'Expansive Northern Cape desert horizons',
      'Orange River oasis surroundings',
      'Memorable five-night expedition pace',
    ],
    optional: [
      'Augrabies Falls National Park entry',
      'Moon Rock & Gorge boardwalk trails',
      'Stargazing under zero-light desert skies',
    ],
    image: '/src/assets/images/augrabies-falls-canyon.jpg',
    lat: -28.5917,
    lng: 20.3389,
    coordinates: '28.5917° S, 20.3389° E',
    distanceLabel: 'Orange River Canyon',
  },
];

export const FAQS: FaqItem[] = [
  {
    topic: 'Transport',
    question: 'Is return transport really free?',
    answer:
      'Yes — there is no separate return-transport surcharge on the advertised accommodation-and-transport package. Road transport from Johannesburg forms part of the integrated getaway package rather than a standalone free transfer.',
  },
  {
    topic: 'Transport',
    question: 'Where do trips depart from?',
    answer:
      'All listed estimates assume an agreed departure and return pickup point in Johannesburg, Gauteng. Exact pickup coordinates and departure times are confirmed in writing before your trip. Custom pickup arrangements can be quoted separately.',
  },
  {
    topic: 'Pricing',
    question: 'Are the displayed prices final?',
    answer:
      'No. Displayed rates are illustrative planning estimates per person sharing (two travellers per room). A final written quotation depends on your travel dates, confirmed accommodation property, group size and supplier availability.',
  },
  {
    topic: 'Booking',
    question: 'Are these packages available to book instantly today?',
    answer:
      'This platform showcases curated getaway concepts, open departure windows, and structured booking briefs. Submit your dates and group size via the Enquiry & Booking Studio so we confirm real-time property allocation before processing your deposit.',
  },
  {
    topic: 'Pricing',
    question: 'What is included in each getaway estimate?',
    answer:
      'Each estimate covers the listed number of nights of accommodation (per person sharing) plus return road transport from Johannesburg. Meals, park conservation fees, entry tickets and optional activities are excluded unless specified in your final written quote.',
  },
  {
    topic: 'Booking',
    question: 'Can we enquire for just two travellers?',
    answer:
      'Yes — couples and pairs are welcome to enquire. Whether a departure runs at the standard per-person sharing rate or requires a private-transfer adjustment depends on minimum group numbers for your chosen dates.',
  },
  {
    topic: 'Transport',
    question: 'Can you accommodate larger friend or corporate groups?',
    answer:
      'Absolutely. Specify your total headcount (up to 40+ travellers) in the Enquiry Studio along with your preferred destination and dates. We prepare custom multi-room and vehicle-capacity quotes for larger groups.',
  },
  {
    topic: 'Pricing',
    question: 'How do deposits and cancellations work?',
    answer:
      'Once your written quotation is issued, you can confirm with a 30% booking deposit (or pay in full) via supported South African payment methods. Balance due dates and supplier cancellation terms are detailed on your quotation.',
  },
  {
    topic: 'Booking',
    question: 'What will the accommodation look like?',
    answer:
      'Each destination page lists verified property types and included facilities. Your exact lodge, boutique stay, room category and property photos are confirmed during the written quotation step.',
  },
];

export function formatRands(value: number): string {
  return 'R' + Math.round(value).toLocaleString('en-ZA');
}
