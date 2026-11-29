export type UserRole = 'admin' | 'msme' | 'eo';

export type EventTheme =
  | 'culinary'
  | 'fashion'
  | 'craft'
  | 'technology'
  | 'agriculture'
  | 'creative_economy'
  | 'business'
  | 'general';

export type MsmeCategory =
  | 'culinary'
  | 'fashion'
  | 'craft'
  | 'technology'
  | 'agriculture'
  | 'creative_economy'
  | 'services'
  | 'other';

export type RegistrationStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'cancelled'
  | 'paid';

export type PaymentStatus =
  | 'pending'
  | 'paid'
  | 'failed'
  | 'expired'
  | 'refunded';

export type VerificationType =
  | 'identity'
  | 'business_license'
  | 'event_permit'
  | 'tax_id';

export type VerificationStatus = 'pending' | 'approved' | 'rejected';

export interface ProfileRecord {
  id: string;
  name: string;
  phone: string | null;
  role: UserRole;
}

export interface EventRecord {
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
  profiles?: Pick<ProfileRecord, 'id' | 'name'> | null;
}

export interface MsmeRecord {
  id: string;
  profile_id: string;
  msme_name: string;
  description: string | null;
  category: MsmeCategory;
  city: string | null;
  province: string | null;
}

export interface MsmeProductRecord {
  id: string;
  msme_id: string;
  product_name: string;
}

export interface EventRegistrationRecord {
  id: string;
  msme_id: string;
  event_id: string;
  status: RegistrationStatus;
  registered_at: string;
  event?: EventRecord | null;
  msme?: MsmeRecord | null;
}

export interface PaymentRecord {
  id: string;
  amount: number | string;
  gateway: string | null;
  gateway_ref: string | null;
  method: string | null;
  status: PaymentStatus;
  paid_at: string | null;
  expires_at: string | null;
  registration_id: string | null;
}

export interface VerificationRecord {
  id: string;
  profile_id: string;
  type: VerificationType;
  document: string;
  status: VerificationStatus;
  reviewed_by: string | null;
  notes: string | null;
  reviewed_at: string | null;
  created_at?: string;
  profiles?: Pick<ProfileRecord, 'id' | 'name' | 'role'> | null;
}

export interface ActivityFeedItem {
  id: string;
  title: string;
  timestamp: string;
  tone: 'teal' | 'orange';
}

export interface EnrichedRegistrationItem extends EventRegistrationRecord {
  resolvedEvent?: EventRecord | null;
  latestPayment?: PaymentRecord | null;
}

export interface AdminTransactionRow {
  payment: PaymentRecord;
  payerName: string;
  eventName: string;
}

export interface AdminActivityLogRow {
  id: string;
  timeLabel: string;
  actorRole: UserRole;
  action: string;
  sortTime: number;
}

export interface AdminDashboardData {
  events: EventRecord[];
  verifications: VerificationRecord[];
  registrations: EventRegistrationRecord[];
  transactions: AdminTransactionRow[];
  activityLogs: AdminActivityLogRow[];
  monthlySeries: {
    month: string;
    eventsCount: number;
    registrationsCount: number;
  }[];
}

export interface EoEventProgressItem {
  event: EventRecord;
  approvedCount: number;
  pendingCount: number;
  statusLabel: string;
  statusTone: 'teal' | 'orange' | 'neutral';
}

export interface EoDashboardData {
  events: EventRecord[];
  registrations: EventRegistrationRecord[];
  payments: PaymentRecord[];
  eventProgress: EoEventProgressItem[];
  weeklyRegistrations: {
    label: string;
    count: number;
    isLatest: boolean;
  }[];
  activities: ActivityFeedItem[];
}

export interface RecommendedEventItem {
  event: EventRecord;
  matchScore: number;
  accentTone: 'teal' | 'orange' | 'peach';
}

export interface MsmeDashboardData {
  msme: MsmeRecord | null;
  products: MsmeProductRecord[];
  registrations: EnrichedRegistrationItem[];
  recommendedEvents: RecommendedEventItem[];
  upcomingEvents: EventRecord[];
  activities: ActivityFeedItem[];
}