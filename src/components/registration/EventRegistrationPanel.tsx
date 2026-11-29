"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { RegistrationForm } from "@/components/registration/RegistrationForm";
import { createRegistration } from "@/services/msme/registration";
import type {
  EventSummary,
  RegistrationFormValues,
} from "@/types/registration";
import { APP_ROUTES } from "@/constants/routes";
import { formatRupiah, formatLongDate } from "@/lib/format";
import { btn, ui } from "@/components/registration/classes";

interface EventRegistrationPanelProps {
  event: EventSummary;
  onBack: () => void;
}

const STEPS = [
  { step: 1, label: "Daftar" },
  { step: 2, label: "Ditinjau EO" },
  { step: 3, label: "Tanda tangan MoU" },
  { step: 4, label: "Pembayaran" },
];

export function EventRegistrationPanel({
  event,
  onBack,
}: EventRegistrationPanelProps) {
  const [submittedValues, setSubmittedValues] =
    useState<RegistrationFormValues | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleFormSubmit = async (values: RegistrationFormValues) => {
    setSubmitError(null);
    try {
      await createRegistration(event.id, values);
      setSubmittedValues(values);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Gagal mengirim pendaftaran ke server."
      );
    }
  };

  if (submittedValues) {
    const total = event.boothFee * (submittedValues.boothCount || 1);
    return (
      <div className="mx-auto max-w-2xl">
        <div className={ui.card}>
          <div className="mb-3 inline-flex size-11 items-center justify-center rounded-full bg-[#CCFBF1] text-[#0F766E]">
            <CheckCircle2 size={22} />
          </div>
          <h2 className="mt-0 text-2xl font-extrabold text-[#1F2937]">
            Pendaftaran Berhasil Dikirim
          </h2>
          <p className="mt-2 text-sm text-[#4B5563]">
            Usaha <strong>{submittedValues.businessName}</strong> sudah didaftarkan
            untuk event <strong>{event.name}</strong> (
            {submittedValues.boothCount} lapak · {formatRupiah(total)}). Status saat
            ini menunggu peninjauan EO.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href={APP_ROUTES.MY_REGISTRATIONS ?? "/my-registrations"}
              className={btn("primary")}
            >
              Lihat Pendaftaran Saya
            </Link>
            <button type="button" onClick={onBack} className={btn("outline")}>
              Kembali ke Jelajah Event
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl">
      <button
        type="button"
        onClick={onBack}
        className="mb-4 inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-[#1F2937] bg-white px-3.5 py-2 text-sm font-bold text-[#1F2937] hover:bg-[#FFEDD5]"
      >
        <ArrowLeft size={16} />
        Kembali ke Daftar Event
      </button>

      <div className="mb-6">
        <h1 className="m-0 text-3xl font-extrabold text-[#1F2937]">
          Daftar Jadi Vendor
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          Isi data usahamu. Penyelenggara akan meninjau pendaftaranmu.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {submitError && (
            <div className="rounded-2xl border-2 border-[#DC2626] bg-[#FEF2F2] p-4 text-sm font-semibold text-[#DC2626]">
              {submitError}
            </div>
          )}

          <RegistrationForm
            onSubmit={handleFormSubmit}
            cancelHref={APP_ROUTES.EVENTS ?? "/explore-event"}
            onCancel={onBack}
          />
        </div>

        <aside className={`${ui.card} space-y-4 lg:col-span-4`}>
          <span className="inline-block rounded-lg bg-[#FFEDD5] px-2.5 py-1 text-xs font-bold text-[#C2410C]">
            Event
          </span>

          <div>
            <h2 className="m-0 text-xl font-extrabold text-[#1F2937]">
              {event.name}
            </h2>
            <p className="mt-1 text-xs text-[#6B7280]">
              {formatLongDate(event.date)} · {event.location}
            </p>
            {event.eoName && (
              <p className="mt-1 text-xs text-[#4B5563]">
                EO: <span className="font-semibold">{event.eoName}</span>
              </p>
            )}
          </div>

          <div className="flex items-baseline justify-between border-b-2 border-dashed border-[#E5E7EB] pb-4">
            <span className="text-sm text-[#4B5563]">Biaya lapak</span>
            <span className="text-lg font-extrabold text-[#1F2937]">
              {formatRupiah(event.boothFee)}
            </span>
          </div>

          <ol className="m-0 list-none space-y-3 p-0">
            {STEPS.map(({ step, label }) => (
              <li key={step} className="flex items-center gap-3">
                <span
                  className={`flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-extrabold ${
                    step === 1
                      ? "border-[#0F766E] bg-[#CCFBF1]/60 text-[#0F766E]"
                      : "border-[#D1D5DB] text-[#4B5563]"
                  }`}
                >
                  {step}
                </span>
                <span
                  className={`text-sm ${
                    step === 1
                      ? "font-bold text-[#1F2937]"
                      : "font-medium text-[#4B5563]"
                  }`}
                >
                  {label}
                </span>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </div>
  );
}