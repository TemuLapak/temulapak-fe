import type {
  EventTheme,
  MsmeCategory,
  RegistrationStatus,
  VerificationType,
} from "@/types/registration";
import type { PaymentMethod, PaymentStatus } from "@/types/payment";

export const MSME_CATEGORIES: { value: MsmeCategory; label: string }[] = [
  { value: "food", label: "Makanan & Minuman" },
  { value: "fashion", label: "Fashion" },
  { value: "services", label: "Jasa" },
  { value: "trade and retail", label: "Perdagangan & Ritel" },
  { value: "agribusiness", label: "Agribisnis" },
  { value: "creative", label: "Kreatif" },
];

export const EVENT_THEME_LABELS: Record<EventTheme, string> = {
  culinary: "Kuliner",
  fashion: "Fashion",
  craft: "Kerajinan / Kriya",
  technology: "Teknologi",
  agriculture: "Pertanian & Agribisnis",
  creative_economy: "Ekonomi Kreatif",
  business: "Bisnis",
  general: "Umum",
};

export const VERIFICATION_TYPE_LABELS: Record<VerificationType, string> = {
  ktp: "KTP",
  nib: "NIB",
  npwp: "NPWP",
  legalitas: "Dokumen Legalitas",
};

export const STATUS_META: Record<
  RegistrationStatus,
  { label: string; className: string }
> = {
  pending: { label: "Menunggu", className: "bg-[#FFEDD5] text-[#7C2D12]" },
  approved: { label: "Disetujui", className: "bg-[#CCFBF1] text-[#0F766E]" },
  rejected: { label: "Ditolak", className: "bg-[#FEE2E2] text-[#991B1B]" },
  cancelled: { label: "Dibatalkan", className: "bg-gray-200 text-gray-700" },
  paid: { label: "Lunas", className: "bg-[#0F766E] text-white" },
  refund_requested: {
    label: "Refund diajukan",
    className: "bg-[#FEF3C7] text-[#92400E]",
  },
  refunded: {
    label: "Dana dikembalikan",
    className: "bg-[#E0E7FF] text-[#3730A3]",
  },
};

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  PENDING: { label: "Menunggu", className: "bg-[#FFEDD5] text-[#7C2D12]" },
  SUCCESS: { label: "Berhasil", className: "bg-[#0F766E] text-white" },
  FAILED: { label: "Gagal", className: "bg-[#FEE2E2] text-[#991B1B]" },
  REFUNDED: { label: "Dikembalikan", className: "bg-[#E0E7FF] text-[#3730A3]" },
};

export const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: "VIRTUAL_ACCOUNT", label: "Transfer Virtual Account" },
  { value: "QRIS", label: "QRIS" },
  { value: "EWALLET", label: "E-Wallet" },
];

export const TIMELINE_STEPS = ["Terdaftar", "Ditinjau", "MoU", "Dibayar"] as const;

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