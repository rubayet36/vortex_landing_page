/**
 * Vortex Fitness Club - Shared Business & Membership Configuration
 *
 * Single source of truth for business details, facilities,
 * membership plans, and structured metadata.
 *
 * ============================================================================
 * BUSINESS FACTS CONFIRMATION STATUS:
 * [CONFIRMED BY OWNER]:
 *   - Business Name: Vortex Fitness Club
 *   - Production Domain: https://vortexfitnessclub.xyz
 *   - Physical Address (Confirmed via Google Business Profile Oct 27, 2026):
 *     House No 48, Block E, Road No 2, Banasree, Rampura, Dhaka 1219
 *   - Google Business Profile (Snapshot verified Oct 27, 2026):
 *     Rating 4.8/5 from 86 Google reviews; Category: Gym
 *     Share URL: https://share.google/q6QAlm0HMGaRQQqBc
 *   - Membership Pricing & Breakdown in BDT (Confirmed via packages_rows.sql):
 *     - Starter: ৳3,500 (Admission 2,000/- + Monthly 1,500/-)
 *     - Growth: ৳5,000 (Admission 2,000/- + Monthly 4,500/- - Discount 1,500/-)
 *     - Advance: ৳8,000 (Admission 2,000/- + Monthly 9,000/- - Discount 3,000/-)
 *     - Professional: ৳12,000 (Admission 2,000/- + Monthly 18,000/- - Discount 8,000/-)
 *   - Contact Phone (Confirmed via official timing graphic Dec 3, 2026):
 *     01771581633 (+8801771581633)
 *   - Operating & Dedicated Male/Female Hours (Confirmed via official timing graphic Dec 3, 2026):
 *     - Saturday–Thursday: 07:00 AM–01:00 PM (Only Male), 01:00 PM–05:00 PM (Only Female), 05:00 PM–11:00 PM (Only Male)
 *     - Friday (Open Full Day): 07:00 AM–12:00 PM (Only Male), 12:00 PM–05:00 PM (Only Female), 05:00 PM–11:00 PM (Only Male)
 *
 * [AWAITING OWNER CONFIRMATION]:
 *   - Contact Email: "info@vortexfitness.com"
 *     (Sourced from repository template; pending confirmation if active or needs @vortexfitnessclub.xyz)
 * ============================================================================
 */

export interface GoogleBusinessProfileConfig {
  shareUrl: string;
  rating: number;
  reviewCount: number;
  category: string;
  checkedDate: string;
  confirmationStatus: "CONFIRMED";
}

export interface TimingSlot {
  startHour: number; // 24-hour format (e.g. 7 = 07:00 AM, 13 = 01:00 PM)
  endHour: number;
  label: string;
  audience: "ONLY MALE" | "ONLY FEMALE";
  isFemaleOnly: boolean;
}

export interface DayScheduleGroup {
  id: "sat-thu" | "friday";
  title: string;
  badge?: string;
  slots: TimingSlot[];
}

export interface MembershipPlan {
  id: "starter" | "growth" | "advance" | "professional";
  name: string;
  duration: string;
  months: number;
  tagline: string;
  priceBDT: number;
  discountBDT?: number;
  badge?: string;
  features: string[];
  confirmationStatus?: "CONFIRMED" | "AWAITING_OWNER_CONFIRMATION";
}

export const SITE_CONFIG = {
  name: "Vortex Fitness Club",
  shortName: "VORTEX",
  tagline: "Stronger Move, Healthier Living",
  description:
    "Fitness club in Banasree, Rampura with strength training equipment, dedicated female zones, aerobics & Zumba classes, and sauna recovery.",
  url: "https://vortexfitnessclub.xyz",
  googleBusinessProfile: {
    shareUrl: "https://share.google/q6QAlm0HMGaRQQqBc",
    rating: 4.8,
    reviewCount: 86,
    category: "Gym",
    checkedDate: "2026-10-27",
    confirmationStatus: "CONFIRMED",
  } as GoogleBusinessProfileConfig,
  contact: {
    phone: "01771581633",
    phoneE164: "+8801771581633",
    phoneConfirmationStatus: "CONFIRMED",
    email: "info@vortexfitness.com",
    emailConfirmationStatus: "AWAITING_OWNER_CONFIRMATION",
    address: {
      street: "House No 48, Block E, Road No 2",
      neighborhood: "Banasree",
      locality: "Rampura",
      postalCode: "1219",
      city: "Dhaka",
      country: "Bangladesh",
      countryCode: "BD",
      fullAddress:
        "House No 48, Block E, Road No 2, Banasree, Rampura, Dhaka 1219, Bangladesh",
      mapsUrl: "https://share.google/q6QAlm0HMGaRQQqBc",
      addressConfirmationStatus: "CONFIRMED",
    },
  },
  socials: {
    facebook: {
      label: "Facebook",
      handle: "Vortex Fitness Club",
      url: "https://www.facebook.com/profile.php?id=61577142501743",
    },
    instagramMain: {
      label: "Instagram",
      handle: "@vortex_fitness_club2025",
      url: "https://www.instagram.com/vortex_fitness_club2025/",
    },
    instagramSouth: {
      label: "Instagram (South)",
      handle: "@vortex_fitness_club_south",
      url: "https://www.instagram.com/vortex_fitness_club_south/",
    },
  },
  timings: {
    timezone: "Asia/Dhaka",
    summary: "Open Daily 7:00 AM – 11:00 PM (Dedicated Male & Female Slots)",
    confirmationStatus: "CONFIRMED",
    groups: [
      {
        id: "sat-thu",
        title: "Saturday – Thursday",
        slots: [
          {
            startHour: 7,
            endHour: 13,
            label: "07:00 AM – 01:00 PM",
            audience: "ONLY MALE",
            isFemaleOnly: false,
          },
          {
            startHour: 13,
            endHour: 17,
            label: "01:00 PM – 05:00 PM",
            audience: "ONLY FEMALE",
            isFemaleOnly: true,
          },
          {
            startHour: 17,
            endHour: 23,
            label: "05:00 PM – 11:00 PM",
            audience: "ONLY MALE",
            isFemaleOnly: false,
          },
        ],
      },
      {
        id: "friday",
        title: "Friday",
        badge: "Now Open Full Day",
        slots: [
          {
            startHour: 7,
            endHour: 12,
            label: "07:00 AM – 12:00 PM",
            audience: "ONLY MALE",
            isFemaleOnly: false,
          },
          {
            startHour: 12,
            endHour: 17,
            label: "12:00 PM – 05:00 PM",
            audience: "ONLY FEMALE",
            isFemaleOnly: true,
          },
          {
            startHour: 17,
            endHour: 23,
            label: "05:00 PM – 11:00 PM",
            audience: "ONLY MALE",
            isFemaleOnly: false,
          },
        ],
      },
    ] as DayScheduleGroup[],
  },
  plans: [
    {
      id: "starter",
      name: "Starter",
      duration: "1 Month",
      months: 1,
      tagline: "Essential access for beginners",
      priceBDT: 3500,
      discountBDT: 0,
      features: [
        "Admission 2,000/-",
        "Monthly 1,500/-",
      ],
      confirmationStatus: "CONFIRMED",
    },
    {
      id: "growth",
      name: "Growth",
      duration: "3 Months",
      months: 3,
      tagline: "Ideal for steady progress & results",
      priceBDT: 5000,
      discountBDT: 1500,
      badge: "Most Popular",
      features: [
        "Admission 2,000/-",
        "Monthly 4,500/-",
        "Discount 1,500/-",
      ],
      confirmationStatus: "CONFIRMED",
    },
    {
      id: "advance",
      name: "Advance",
      duration: "6 Months",
      months: 6,
      tagline: "Comprehensive training & conditioning",
      priceBDT: 8000,
      discountBDT: 3000,
      features: [
        "Admission 2,000/-",
        "Monthly 9,000/-",
        "Discount 3,000/-",
      ],
      confirmationStatus: "CONFIRMED",
    },
    {
      id: "professional",
      name: "Professional",
      duration: "12 Months",
      months: 12,
      tagline: "Year-round peak performance & perks",
      priceBDT: 12000,
      discountBDT: 8000,
      badge: "Best Value",
      features: [
        "Admission 2,000/-",
        "Monthly 18,000/-",
        "Discount 8,000/-",
      ],
      confirmationStatus: "CONFIRMED",
    },
  ] as MembershipPlan[],
  facilities: [
    {
      title: "Supplement Cafe",
      description:
        "Buy supplements or take them by the scoop — fuel before and after every session.",
      tag: "Nutrition",
      image: "/assets/cafe.jpg",
    },
    {
      title: "Advance Equipment",
      description:
        "State-of-the-art machines for every muscle group, maintained and updated regularly.",
      tag: "Training",
      image: "/assets/equipment.jpg",
    },
    {
      title: "Only Female Time Zone",
      description:
        "A private, comfortable space and dedicated schedule designed exclusively for women.",
      tag: "Exclusive",
      image: "/assets/female.jpg",
    },
    {
      title: "Aerobics & Zumba Classes for Women",
      description:
        "Energetic group fitness and Zumba sessions led by certified female trainers.",
      tag: "Classes",
      image: "/assets/zumba.jpg",
    },
    {
      title: "Recovery & Sauna",
      description:
        "Infrared heat therapy and Finnish cedar saunas for post-workout recovery.",
      tag: "Recovery",
      image: "/assets/sauna.jpg",
    },
    {
      title: "Boxing Zone",
      description:
        "Dedicated combat conditioning ring with heavy bags and speed drills.",
      tag: "Training",
      image: "/assets/boxing.jpg",
    },
  ],
} as const;
