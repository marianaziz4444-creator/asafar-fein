/** What we know about one fact. "unknown" must never be shown as "no". */
export type FactState = 'yes' | 'no' | 'unknown' | 'unverified' | 'na';

export type City = 'hurghada' | 'sharm';

/** Keep in step with fact_types in supabase/migrations; a test compares them. */
export const FACT_KEYS = [
  'beach', 'meals', 'aquaPark', 'kidsClub', 'kidsPool', 'familyRooms', 'wifi', 'heatedPool',
  'airportTransfer', 'wheelchair', 'pool', 'snorkeling', 'diving', 'gym', 'spa', 'parking',
] as const;

export type FactKey = (typeof FACT_KEYS)[number];

export interface Fact {
  state: FactState;
  /** Short value shown instead of the plain "yes", such as "All inclusive". */
  detail?: string;
  source?: string;
  /** ISO date, YYYY-MM-DD. */
  checkedOn?: string;
}

export interface Confirmation {
  source: string;
  /** ISO date, YYYY-MM-DD. */
  on: string;
}

/** A pro or a con. It rests on a recorded fact or on our own visit, never on reviews (P-12). */
export interface Point {
  kind: 'pro' | 'con';
  text: string;
  fact?: FactKey;
  /** ISO date, YYYY-MM-DD. */
  visitedOn?: string;
}

export interface Photo {
  /** Up to 1600 pixels wide. */
  src: string;
  /** Up to 800 pixels wide. */
  small: string;
  alt: string;
  credit?: string;
  /** The cover only: 1200x630, for links shared on Facebook and WhatsApp. */
  share?: string;
}

export interface Hotel {
  slug: string;
  name: string;
  /** Other spellings and old names, used by search only. */
  otherNames?: string[];
  country: string;
  city: City;
  area: string;
  address: string;
  latitude?: number;
  longitude?: number;
  /** Star class exactly as the Ministry directory lists it. */
  stars?: { count: 1 | 2 | 3 | 4 | 5; source: string };
  summary: string;
  officialUrl?: string;
  verification: 'pending' | 'verified' | 'rejected';
  publication: 'draft' | 'in_review' | 'published' | 'needs_update' | 'suspended' | 'archived';
  /** Official directory match or licence (P-14, first half). */
  officialRecord?: Confirmation;
  /** Confirmation that the hotel operates now (P-14, second half). */
  recentConfirmation?: Confirmation;
  facts: Partial<Record<FactKey, Fact>>;
  points?: Point[];
  /** Approved photos of this exact hotel, cover first. */
  photos?: Photo[];
}
