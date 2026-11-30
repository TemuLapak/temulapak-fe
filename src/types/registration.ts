export type RegistrationStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled"
  | "paid"
  | "refund_requested"
  | "refunded";

export type MsmeCategory =
  | "food"
  | "fashion"
  | "services"
  | "trade and retail"
  | "agribusiness"
  | "creative";

export type EventTheme =
  | "culinary"
  | "fashion"
  | "craft"
  | "technology"
  | "agriculture"
  | "creative_economy"
  | "business"
  | "general";

export type VerificationType = "ktp" | "nib" | "npwp" | "legalitas";

export interface Registration {
  id: string;
  eventId: string;
  eventName: string;
  eventDate: string;
  msmeId?: string;
  profileId?: string; 
  businessName: string;
  category: MsmeCategory | string;
  description: string;
  boothCount: number;
  phone: string;
  documents: { name: string; url: string; type?: VerificationType }[];
  status: RegistrationStatus;
  rejectionReason?: string;
  agreementSigned?: boolean;
  createdAt: string;
}

export interface EventSummary {
  id: string;
  name: string;
  eoName?: string;
  date: string; // ISO
  location: string;
  boothFee: number;
  theme?: EventTheme | string;
  availableBooths?: number;
  description?: string;
}

export interface RegistrationFormValues {
  businessName: string;
  category: string;
  description: string;
  boothCount: number;
  phone: string;
  documents?: FileList;
  agree: boolean;
}