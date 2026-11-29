export type AgreementStatus = "DRAFT" | "SENT" | "SIGNED";

export interface Agreement {
  id: string;
  registrationId: string;
  title: string;
  terms: string[]; 
  status: AgreementStatus;
  signedAt?: string;
  documentUrl?: string;
}
