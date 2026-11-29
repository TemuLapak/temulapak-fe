"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  completedSteps,
  MSME_CATEGORIES,
  STATUS_META,
  TIMELINE_STEPS,
} from "@/constants/registration";
import { fetchRegistrationById } from "@/services/msme/registration";
import type { Registration } from "@/types/registration";
import { formatDate } from "@/lib/format";
import { btn, ui } from "@/components/registration/classes";

export default function RegistrationDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [registration, setRegistration] = useState<Registration | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const data = await fetchRegistrationById(id);
        if (active) setRegistration(data);
      } catch (err) {
        if (active) {
          setErrorMsg(
            err instanceof Error ? err.message : "Gagal memuat detail."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  const doneCount = registration ? completedSteps(registration.status) : 0;
  const badge = registration ? STATUS_META[registration.status] : null;
  const categoryLabel =
    MSME_CATEGORIES.find((c) => c.value === registration?.category)?.label ??
    registration?.category ??
    "-";

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/my-registrations"
        className="inline-flex items-center gap-2 rounded-xl border-2 border-[#1F2937] bg-white px-3.5 py-2 text-sm font-bold text-[#1F2937] no-underline hover:bg-[#FFEDD5]"
      >
        <ArrowLeft size={16} />
        Kembali ke Pendaftaran Saya
      </Link>

      {loading && (
        <div className={ui.card}>
          <p className="m-0 text-sm text-[#4B5563]">Memuat detail...</p>
        </div>
      )}

      {!loading && errorMsg && (
        <div className="rounded-2xl border-2 border-[#DC2626] bg-[#FEF2F2] p-4 text-sm font-semibold text-[#DC2626]">
          {errorMsg}
        </div>
      )}

      {!loading && registration && badge && (
        <div className={`${ui.card} space-y-5`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="m-0 text-2xl font-extrabold text-[#1F2937]">
                {registration.eventName}
              </h1>
              <p className="mt-1 text-xs text-[#6B7280]">
                {formatDate(registration.eventDate)} · ID #{registration.id}
              </p>
            </div>
            <span
              className={`rounded-full px-3.5 py-1 text-xs font-bold ${badge.className}`}
            >
              {badge.label}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {TIMELINE_STEPS.map((stepLabel, idx) => {
              const isDone = idx < doneCount;
              return (
                <div
                  key={stepLabel}
                  className={`rounded-xl border px-3 py-2 text-center text-xs font-bold ${
                    isDone
                      ? "border-[#0F766E] bg-[#CCFBF1]/60 text-[#0F766E]"
                      : "border-[#E5E7EB] text-[#6B7280]"
                  }`}
                >
                  {idx + 1}. {stepLabel}
                </div>
              );
            })}
          </div>

          <div className="space-y-2 rounded-2xl border border-[#E5E7EB] bg-[#FFFDF9] p-4 text-sm">
            <div className="flex justify-between">
              <span className="text-[#4B5563]">Nama usaha</span>
              <span className="font-bold text-[#1F2937]">
                {registration.businessName || "-"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#4B5563]">Kategori</span>
              <span className="font-bold text-[#1F2937]">{categoryLabel}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#4B5563]">Jumlah lapak</span>
              <span className="font-bold text-[#1F2937]">
                {registration.boothCount}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#4B5563]">Nomor WhatsApp</span>
              <span className="font-bold text-[#1F2937]">
                {registration.phone || "-"}
              </span>
            </div>
          </div>

          {registration.description && (
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 text-sm text-[#374151]">
              <p className="mt-0 mb-1 text-xs font-bold text-[#6B7280]">
                Deskripsi produk
              </p>
              <p className="m-0">{registration.description}</p>
            </div>
          )}

          {registration.status === "rejected" &&
            registration.rejectionReason && (
              <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">
                <strong>Alasan penolakan:</strong> {registration.rejectionReason}
              </div>
            )}

          <div className="flex flex-wrap gap-3">
            <Link
              href={`/my-registrations/${id}/agreement`}
              className={btn("outline")}
            >
              Perjanjian MoU
            </Link>
            {registration.status === "approved" && (
              <Link
                href={`/my-registrations/${id}/payment`}
                className={btn("primary")}
              >
                Lanjut Pembayaran
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}