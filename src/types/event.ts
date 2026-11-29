export interface BazaarEvent {
  id: string;
  slug: string;
  title: string;
  theme: string;
  city: string;
  dateLabel: string;
  remainingQuota: number;
  boothPriceFormatted: string;
  bannerUrl?: string | null;
  description?: string | null;
  cardAccentHex?: string;
  rotationDeg?: number;
}

export type EventTheme =
  | 'culinary'
  | 'fashion'
  | 'craft'
  | 'technology'
  | 'agriculture'
  | 'creative_economy'
  | 'business'
  | 'general';

export type EventRegistrationStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'cancelled'
  | 'paid';

export type EventFilterTab = 'all' | 'active' | 'past';

export type RegistrationWindowState = 'open' | 'upcoming' | 'closed' | 'full';

export interface EventOrganizer {
  id: string;
  name: string;
  phone?: string | null;
  role?: string;
}

export interface EventItem {
  id: string;
  profile_id: string;
  event_name: string;
  description: string | null;
  theme: EventTheme;
  location: string;
  city: string;
  province: string;
  start_date: string;
  end_date: string;
  registration_start: string;
  registration_end: string;
  booth_price: number | string;
  booth_quota: number;
  banner: string | null;
  registered_count?: number;
  organizer?: EventOrganizer | null;
}

export interface EventFormValues {
  event_name: string;
  theme: EventTheme | '';
  description: string;
  location: string;
  city: string;
  province: string;
  start_date: string;
  end_date: string;
  registration_start: string;
  registration_end: string;
  booth_price: string;
  booth_quota: string;
  banner: string;
}

export type EventFormFieldKey = keyof EventFormValues;

export type EventFormErrors = Partial<Record<EventFormFieldKey, string>>;

export interface UpsertEventPayload {
  event_name: string;
  theme: EventTheme;
  description: string | null;
  location: string;
  city: string;
  province: string;
  start_date: string;
  end_date: string;
  registration_start: string;
  registration_end: string;
  booth_price: number;
  booth_quota: number;
  banner: string | null;
}

export interface MsmeProfileSummary {
  id: string;
  profile_id: string;
  msme_name: string;
}

export interface MsmeEventRegistration {
  id: string;
  msme_id: string;
  event_id: string;
  status: EventRegistrationStatus;
  registered_at: string;
}