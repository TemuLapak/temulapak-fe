import type {
  EventTheme,
  MsmeCategory,
  RegistrationStatus,
  VerificationType,
} from "@/types/registration";
import type { PaymentMethod, PaymentStatus } from "@/types/payment";

export const MSME_CATEGORIES: { value: MsmeCategory; label: string }[] = [
  { value: "food", label: "Food & Beverage" },
  { value: "fashion", label: "Fashion" },
  { value: "services", label: "Services" },
  { value: "trade and retail", label: "Trade & Retail" },
  { value: "agribusiness", label: "Agribusiness" },
  { value: "creative", label: "Creative" },
];

const MSME_CATEGORY_ALIASES: Record<string, string> = {
  "makanan & minuman": "Food & Beverage",
  "perdagangan & ritel": "Trade & Retail",
  agribisnis: "Agribusiness",
  jasa: "Services",
  "kreatif & kriya": "Creative",
  kriya: "Creative",
};

export function getMsmeCategoryLabel(category: string): string {
  const normalized = category.trim().toLowerCase();
  const option = MSME_CATEGORIES.find(
    ({ value }) => value.toLowerCase() === normalized
  );
  return option?.label ?? MSME_CATEGORY_ALIASES[normalized] ?? category;
}

export const EVENT_THEME_LABELS: Record<EventTheme, string> = {
  culinary: "Food",
  fashion: "Fashion",
  craft: "Craft",
  technology: "Technology",
  agriculture: "Agriculture & Agribusiness",
  creative_economy: "Creative Economy",
  business: "Business",
  general: "General",
};

export const VERIFICATION_TYPE_LABELS: Record<VerificationType, string> = {
  ktp: "National ID Card (KTP)",
  nib: "Business Identification Number (NIB)",
  npwp: "Tax Identification Number (NPWP)",
  legalitas: "Legal Documents",
};

export const STATUS_META: Record<
  RegistrationStatus,
  { label: string; className: string }
> = {
  pending: { label: "Pending", className: "bg-[#FFEDD5] text-[#7C2D12]" },
  approved: { label: "Approved", className: "bg-[#CCFBF1] text-[#0F766E]" },
  rejected: { label: "Rejected", className: "bg-[#FEE2E2] text-[#991B1B]" },
  cancelled: { label: "Cancelled", className: "bg-gray-200 text-gray-700" },
  paid: { label: "Paid", className: "bg-[#0F766E] text-white" },
  refund_requested: {
    label: "Refund requested",
    className: "bg-[#FEF3C7] text-[#92400E]",
  },
  refunded: {
    label: "Refunded",
    className: "bg-[#E0E7FF] text-[#3730A3]",
  },
};

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  PENDING: { label: "Pending", className: "bg-[#FFEDD5] text-[#7C2D12]" },
  SUCCESS: { label: "Successful", className: "bg-[#0F766E] text-white" },
  FAILED: { label: "Failed", className: "bg-[#FEE2E2] text-[#991B1B]" },
  REFUNDED: { label: "Refunded", className: "bg-[#E0E7FF] text-[#3730A3]" },
};

export const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: "VIRTUAL_ACCOUNT", label: "Virtual Account Transfer" },
  { value: "QRIS", label: "QRIS" },
  { value: "EWALLET", label: "E-Wallet" },
];

export const TIMELINE_STEPS = ["Applied", "Under Review", "MoU", "Paid"] as const;

export const completedSteps = (s: RegistrationStatus): number =>
  ({
    pending: 1,
    cancelled: 1,
    approved: 2,
    rejected: 2,
    paid: 4,
    refund_requested: 4,
    refunded: 4,
  })[s];