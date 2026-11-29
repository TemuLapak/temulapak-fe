"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import {
  fetchRegistrationById,
  signAgreement,
} from "@/services/msme/registration";
import type { Registration } from "@/types/registration";
import { btn, ui } from "@/components/registration/classes";

export default function RegistrationAgreementPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [registration, setRegistration] = useState<Registration | null>(null);
  const [signatoryName, setSignatoryName] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [signedSuccess, setSignedSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const data = await fetchRegistrationById(id);
        if (active) {
          setRegistration(data);
          setAgreed(Boolean(data.agreementSigned));
        }
      } catch (err) {
        if (active) {
          setErrorMsg(
            err instanceof Error ? err.message : "Gagal memuat perjanjian MoU."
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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!agreed) {
      setErrorMsg("Centang persetujuan perjanjian MoU terlebih dahulu.");
      return;
    }
    if (!signatoryName.trim()) {
      setErrorMsg("Masukkan nama penanggung jawab usaha.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      await signAgreement(id, {
        agreed: true,
        signatoryName: signatoryName.trim(),
      });
      setSignedSuccess(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal menyimpan MoU.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/my-registrations"
        className="inline-flex items-center gap-2 rounded-xl border-2 border-[#1F2937] bg-white px-3.5 py-2 text-sm font-bold text-[#1F2937] no-underline hover:bg-[#FFEDD5]"
      >
        <ArrowLeft size={16} />
        Kembali ke Pendaftaran Saya
      </Link>

      <div>
        <h1 className="m-0 text-3xl font-extrabold text-[#1F2937]">
          Perjanjian MoU Vendor
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          {registration
            ? `${registration.eventName} · ID Pendaftaran #${registration.id}`
            : `ID Pendaftaran #${id}`}
        </p>
      </div>

      {loading && (
        <div className={ui.card}>
          <p className="m-0 text-sm text-[#4B5563]">Memuat dokumen MoU...</p>
        </div>
      )}

      {!loading && errorMsg && (
        <div className="rounded-2xl border-2 border-[#DC2626] bg-[#FEF2F2] p-4 text-sm font-semibold text-[#DC2626]">
          {errorMsg}
        </div>
      )}

      {!loading && signedSuccess && (
        <div className={ui.card}>
          <div className="mb-3 inline-flex size-11 items-center justify-center rounded-full bg-[#CCFBF1] text-[#0F766E]">
            <CheckCircle2 size={22} />
          </div>
          <h2 className="mt-0 text-xl font-extrabold text-[#1F2937]">
            MoU Berhasil Disetujui
          </h2>
          <p className="mt-1 text-sm text-[#4B5563]">
            Persetujuan perjanjian telah tercatat di database. Kamu dapat
            melanjutkan ke tahap pembayaran.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href={`/my-registrations/${id}/payment`}
              className={btn("primary")}
            >
              Lanjut ke Pembayaran
            </Link>
            <Link href="/my-registrations" className={btn("outline")}>
              Kembali ke Daftar
            </Link>
          </div>
        </div>
      )}

      {!loading && !signedSuccess && (
        <form onSubmit={handleSubmit} className={`${ui.card} space-y-5`}>
          <div className="max-h-64 overflow-y-auto rounded-2xl border border-[#E5E7EB] bg-[#FFFDF9] p-4 text-sm leading-relaxed text-[#374151]">
            <p className="mt-0 font-bold text-[#1F2937]">
              Ketentuan Kerja Sama & Penggunaan Lapak
            </p>
            <p>
              1. UMKM peserta wajib menjaga kebersihan area lapak dan mematuhi
              jadwal operasional event yang ditetapkan penyelenggara (EO).
            </p>
            <p>
              2. Kuota lapak berlaku setelah pendaftaran disetujui EO, MoU
              disetujui, dan pembayaran terkonfirmasi di sistem.
            </p>
            <p className="mb-0">
              3. Pembatalan dan pengembalian dana mengikuti kebijakan refund &
              MoU yang berlaku di platform TemuLapak.
            </p>
          </div>

          <div>
            <label className={ui.label}>
              Nama penanggung jawab / penandatangan
              <input
                type="text"
                value={signatoryName}
                onChange={(e) => setSignatoryName(e.target.value)}
                placeholder="Nama lengkap pemilik usaha"
                className={ui.field}
              />
            </label>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[#1F2937]">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="size-5"
            />
            <span>
              Saya telah membaca dan menyetujui seluruh isi perjanjian MoU
              event ini.
            </span>
          </label>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={submitting}
              className={btn("primary")}
            >
              {submitting ? "Menyimpan..." : "Setujui & Tandatangani MoU"}
            </button>
            <Link href="/my-registrations" className={btn("outline")}>
              Batal
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}