"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { PaymentMethodPicker } from "@/components/registration/PaymentMethodPicker";
import { PaymentSummary } from "@/components/registration/PaymentSummary";
import { btn, ui } from "@/components/registration/classes";
import {
  fetchEvents,
  fetchRegistrationById,
  submitPayment,
} from "@/services/msme/registration";
import type { EventSummary, Registration } from "@/types/registration";
import type { PaymentLine, PaymentMethod } from "@/types/payment";

export default function RegistrationPaymentPage() {
  const { id } = useParams<{ id: string }>();

  const [registration, setRegistration] = useState<Registration | null>(null);
  const [matchedEvent, setMatchedEvent] = useState<EventSummary | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("QRIS");
  const [loading, setLoading] = useState(true);
  const [isPaying, setIsPaying] = useState(false);
  const [paidSuccess, setPaidSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const reg = await fetchRegistrationById(id);
        if (!active) return;
        setRegistration(reg);

        if (reg.eventId) {
          const allEvents = await fetchEvents().catch(() => []);
          const found = allEvents.find((ev) => ev.id === reg.eventId) ?? null;
          if (active) setMatchedEvent(found);
        }
      } catch (err) {
        if (active) {
          setErrorMsg(
            err instanceof Error
              ? err.message
              : "Gagal memuat rincian pembayaran."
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

  const handlePay = async () => {
    setIsPaying(true);
    setErrorMsg(null);
    try {
      await submitPayment(id, { paymentMethod });
      setPaidSuccess(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal memproses pembayaran."
      );
    } finally {
      setIsPaying(false);
    }
  };

  const boothCount = registration?.boothCount ?? 1;
  const boothFee = matchedEvent?.boothFee ?? 0;

  const lines: PaymentLine[] = [
    {
      label: `Sewa lapak (${boothCount} × ${registration?.eventName ?? "Event"})`,
      amount: boothFee * boothCount,
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link href="/my-registrations" className={btn("outline", true)}>
        <ArrowLeft size={16} className="mr-2" />
        Kembali ke Pendaftaran Saya
      </Link>

      <div>
        <h1 className="m-0 text-3xl font-extrabold">Pembayaran Lapak</h1>
        <p className="mt-1 text-sm text-gray-600">
          {registration
            ? `${registration.eventName} · ${registration.businessName}`
            : `ID Pendaftaran #${id}`}
        </p>
      </div>

      {loading && <div className={ui.card}>Memuat rincian pembayaran...</div>}

      {errorMsg && (
        <div className={ui.card}>
          <p className={`${ui.error} m-0`}>{errorMsg}</p>
        </div>
      )}

      {!loading && paidSuccess && (
        <div className={ui.card}>
          <div className="mb-3 inline-flex size-11 items-center justify-center rounded-full bg-[#CCFBF1] text-[#0F766E]">
            <CheckCircle2 size={22} />
          </div>
          <h2 className="mt-0 text-2xl font-extrabold">
            Pembayaran Berhasil Tercatat
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            Pembayaran untuk <strong>{registration?.eventName}</strong> sudah
            diproses dan tersimpan di database.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/my-registrations" className={btn("primary")}>
              Kembali ke Pendaftaran Saya
            </Link>
            <Link
              href={`/my-registrations/${id}/agreement`}
              className={btn("outline")}
            >
              Lihat MoU
            </Link>
          </div>
        </div>
      )}

      {!loading && !paidSuccess && registration && (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <PaymentMethodPicker
              value={paymentMethod}
              onChange={setPaymentMethod}
            />
          </div>
          <div className="lg:col-span-5">
            <PaymentSummary
              lines={lines}
              onPay={handlePay}
              isPaying={isPaying}
            />
          </div>
        </div>
      )}
    </div>
  );
}