export type PaymentMethod = "VIRTUAL_ACCOUNT" | "QRIS" | "EWALLET";
export type PaymentStatus = "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";

export interface PaymentLine {
  label: string;
  amount: number;
}

export interface Transaction {
  id: string;
  reference: string;
  eventName: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  paidAt?: string;
}
