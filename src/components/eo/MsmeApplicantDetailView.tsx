'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import {
  fetchApplicantById,
  fetchMsmeDetailForEo,
  updateApplicantStatus,
} from '@/services/eo/registration';
import type { Registration, RegistrationStatus } from '@/types/registration';
import type { MsmeBusinessProfile } from '@/services/msme/profile';
import { APP_ROUTES } from '@/constants/routes'

interface MsmeApplicantDetailViewProps {
  registrationId: string;
  backHref?: string;
}

function getStatusBadge(status: RegistrationStatus) {
  switch (status) {
    case 'approved':
      return {
        label: 'Disetujui',
        className: 'bg-[#CCFBF1] text-[#0F766E] border-[#1F2937]',
      };
    case 'paid':
      return {
        label: 'Lunas',
        className: 'bg-[#0F766E] text-white border-[#1F2937]',
      };
    case 'rejected':
      return {
        label: 'Ditolak',
        className: 'bg-[#FEE2E2] text-[#991B1B] border-[#1F2937]',
      };
    default:
      return {
        label: 'Menunggu',
        className: 'bg-[#FEF3C7] text-[#92400E] border-[#1F2937]',
      };
  }
}

export function MsmeApplicantDetailView({
  registrationId,
  backHref = APP_ROUTES.APPLICANTS,
}: MsmeApplicantDetailViewProps) {
  const [applicant, setApplicant] = useState<Registration | null>(null);
  const [msme, setMsme] = useState<MsmeBusinessProfile | null>(null);
  const [isLoadingMsme, setIsLoadingMsme] = useState<boolean>(false);
  const [msmeError, setMsmeError] = useState<string | null>(null);
  const [note, setNote] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const loadDetail = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchApplicantById(registrationId);
      setApplicant(data);
      if (data.rejectionReason) {
        setNote(data.rejectionReason);
      }
      setMsme(null);
      setMsmeError(null);
      if (data.msmeId || data.profileId) {
        setIsLoadingMsme(true);
        try {
          setMsme(
            await fetchMsmeDetailForEo({
              msmeId: data.msmeId,
              profileId: data.profileId,
            })
          );
        } catch (msmeErr) {
          setMsmeError(
            msmeErr instanceof Error ? msmeErr.message : 'Gagal memuat detail UMKM'
          );
        } finally {
          setIsLoadingMsme(false);
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal memuat detail pelamar UMKM'
      );
    } finally {
      setIsLoading(false);
    }
  }, [registrationId]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  async function handleDecision(decision: 'approved' | 'rejected') {
    setFormError(null);
    if (decision === 'rejected' && !note.trim()) {
      setFormError('Catatan untuk UMKM wajib diisi jika pendaftaran ditolak.');
      return;
    }

    setIsSubmitting(true);
    try {
      await updateApplicantStatus(registrationId, {
        status: decision,
        rejectionReason: note.trim() || undefined,
      });
      setApplicant((prev) =>
        prev
          ? {
              ...prev,
              status: decision,
              rejectionReason: note.trim() || prev.rejectionReason,
            }
          : prev
      );
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan keputusan pendaftaran'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="h-96 rounded-[24px] bg-white border-2 border-[#1F2937] animate-pulse" />
    );
  }

  if (error || !applicant) {
    return (
      <div className="rounded-[24px] bg-white border-2 border-[#1F2937] p-8 flex flex-col items-start gap-4">
        <h2 className="text-[20px] font-extrabold text-[#991B1B] m-0">
          Detail pendaftaran tidak tersedia
        </h2>
        <p className="text-[14px] text-[#4B5563] m-0">
          {error || 'Data tidak ditemukan'}
        </p>
        <Link
          href={backHref}
          className="min-h-[44px] px-6 inline-flex items-center rounded-full bg-[#F97316] text-[#1F2937] text-[14px] font-extrabold border-2 border-[#1F2937] no-underline"
        >
          Kembali ke Pelamar Msme
        </Link>
      </div>
    );
  }

  const badge = getStatusBadge(applicant.status);
  const currentStep =
    applicant.status === 'paid'
      ? 4
      : applicant.agreementSigned
        ? 3
        : applicant.status === 'approved'
          ? 2
          : 1;

  const steps = [
    { step: 1, label: 'Terdaftar' },
    { step: 2, label: 'Ditinjau' },
    { step: 3, label: 'MoU' },
    { step: 4, label: 'Dibayar' },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Link
          href={backHref}
          className="text-[13px] font-extrabold text-[#0F766E] hover:underline no-underline w-fit"
        >
          ← Pelamar Msme
        </Link>

        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-[28px] md:text-[34px] font-extrabold text-[#1F2937] m-0 leading-tight">
            {applicant.businessName}
          </h1>
          <span
            className={`inline-flex items-center px-3.5 py-1 rounded-full text-[12px] font-extrabold border-2 ${badge.className}`}
          >
            {badge.label}
          </span>
        </div>

        <p className="text-[14px] text-[#6B7280] m-0">
          Pendaftaran untuk{' '}
          <span className="font-bold text-[#1F2937]">
            {applicant.eventName}
          </span>
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Kolom Kiri: Data Usaha & Dokumen */}
        <section className="lg:col-span-2 rounded-[24px] bg-white border-2 border-[#1F2937] shadow-[0_6px_0_#1F2937] p-6 flex flex-col gap-5">
          <h2 className="text-[18px] font-extrabold text-[#1F2937] m-0">
            Data Usaha
          </h2>

          <div className="flex flex-col gap-3 text-[14px]">
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#6B7280] font-semibold">Kategori</span>
              <span className="font-extrabold text-[#1F2937] capitalize">
                {applicant.category || '-'}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-[#6B7280] font-semibold">Jumlah lapak</span>
              <span className="font-extrabold text-[#1F2937]">
                {applicant.boothCount}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-[#6B7280] font-semibold">WhatsApp</span>
              <span className="font-extrabold text-[#1F2937]">
                {applicant.phone || '-'}
              </span>
            </div>
          </div>

          <hr className="border-t-2 border-dashed border-[#E5E7EB] my-0" />

            <div className="flex flex-col gap-3">
              <h3 className="text-[16px] font-extrabold text-[#1F2937] m-0">
                Profil UMKM
              </h3>

              {isLoadingMsme ? (
                <div className="h-24 rounded-2xl bg-[#FFFBF2] border-2 border-[#1F2937] animate-pulse" />
              ) : msmeError ? (
                <p className="text-[13px] font-bold text-[#991B1B] m-0">{msmeError}</p>
              ) : !msme ? (
                <p className="text-[13px] text-[#6B7280] m-0">Detail UMKM tidak tersedia.</p>
              ) : (
                <div className="flex flex-col gap-3 text-[14px]">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[#6B7280] font-semibold">Nama usaha</span>
                    <span className="font-extrabold text-[#1F2937] text-right">
                      {msme.msme_name || '-'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[#6B7280] font-semibold">Kategori</span>
                    <span className="font-extrabold text-[#1F2937] capitalize">
                      {msme.category || '-'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[#6B7280] font-semibold">Lokasi</span>
                    <span className="font-extrabold text-[#1F2937] text-right">
                      {[msme.city, msme.province].filter(Boolean).join(', ') || '-'}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[13px] font-bold text-[#6B7280]">Deskripsi usaha</span>
                    <p className="text-[14px] font-semibold text-[#1F2937] m-0 leading-relaxed">
                      {msme.description || 'Belum ada deskripsi usaha.'}
                    </p>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[13px] font-bold text-[#6B7280]">Produk</span>
                    {msme.products.length === 0 ? (
                      <p className="text-[13px] text-[#6B7280] m-0">Belum ada produk terdaftar.</p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {msme.products.map((prod) => (
                          <span
                            key={prod.id}
                            className="inline-flex items-center px-3 py-1 rounded-full bg-[#FFFBF2] text-[#1F2937] text-[12px] font-extrabold border-2 border-[#1F2937]"
                          >
                            {prod.product_name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

          <hr className="border-t-2 border-dashed border-[#E5E7EB] my-0" />

          <div className="flex flex-col gap-3">
            <h3 className="text-[16px] font-extrabold text-[#1F2937] m-0">
              Dokumen
            </h3>
            {applicant.documents.length === 0 ? (
              <p className="text-[13px] text-[#6B7280] m-0">
                Tidak ada dokumen yang dilampirkan.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2.5">
                {applicant.documents.map((doc, idx) => (
                  <a
                    key={`${doc.name}-${idx}`}
                    href={doc.url || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center min-h-[36px] px-4 rounded-full bg-white text-[#0F766E] text-[13px] font-extrabold border-2 border-[#0F766E] hover:bg-[#CCFBF1] no-underline transition-colors"
                  >
                    {doc.name}
                  </a>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Kolom Kanan: Keputusan & Alur Status */}
        <div className="flex flex-col gap-6">
          <section className="rounded-[24px] bg-white border-2 border-[#1F2937] shadow-[0_6px_0_#1F2937] p-6 flex flex-col gap-4">
            <h2 className="text-[18px] font-extrabold text-[#1F2937] m-0">
              Keputusan
            </h2>

            <div className="flex flex-col gap-1.5">
              <label className="text-[13px] font-bold text-[#4B5563]">
                Catatan untuk UMKM
              </label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Wajib diisi jika ditolak"
                className="w-full p-3 rounded-2xl bg-white text-[13px] text-[#1F2937] border-2 border-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
              />
            </div>

            {formError && (
              <p className="text-[12px] font-bold text-[#991B1B] m-0">
                {formError}
              </p>
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void handleDecision('approved')}
                className="flex-1 min-h-[42px] px-5 rounded-full bg-[#0F766E] text-white text-[13px] font-extrabold border-2 border-[#1F2937] hover:bg-[#115E59] disabled:opacity-50 cursor-pointer transition-colors"
              >
                Terima
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void handleDecision('rejected')}
                className="flex-1 min-h-[42px] px-5 rounded-full bg-white text-[#991B1B] text-[13px] font-extrabold border-2 border-[#991B1B] hover:bg-[#FEE2E2] disabled:opacity-50 cursor-pointer transition-colors"
              >
                Tolak
              </button>
            </div>
          </section>

          <section className="rounded-[24px] bg-white border-2 border-[#1F2937] shadow-[0_6px_0_#1F2937] p-6 flex flex-col gap-4">
            <h2 className="text-[18px] font-extrabold text-[#1F2937] m-0">
              Alur Status
            </h2>

            <div className="flex flex-col gap-3">
              {steps.map((s) => {
                const isDone = currentStep >= s.step;
                return (
                  <div key={s.step} className="flex items-center gap-3">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-extrabold border-2 border-[#1F2937] ${
                        isDone
                          ? 'bg-[#0F766E] text-white'
                          : 'bg-white text-[#1F2937]'
                      }`}
                    >
                      {s.step}
                    </span>
                    <span
                      className={`text-[14px] ${
                        isDone
                          ? 'font-extrabold text-[#1F2937]'
                          : 'font-semibold text-[#6B7280]'
                      }`}
                    >
                      {s.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}