"use client";

import { formatRupiah } from "@/lib/format";
import type { PaymentLine } from "@/types/payment";
import { btn, ui } from "./classes";

interface Props {
  lines: PaymentLine[];
  onPay: () => void;
  isPaying?: boolean;
  expiresLabel?: string;
}

export function PaymentSummary({ lines, onPay, isPaying, expiresLabel }: Props) {
  const total = lines.reduce((sum, l) => sum + l.amount, 0);
  return (
    <aside className={ui.card}>
      <span className="inline-block rounded-full bg-[#FFEDD5] px-3 py-0.5 text-[13px] font-bold text-[#7C2D12]">
        Menunggu pembayaran
      </span>
      <h2 className="mb-3 mt-2.5 text-xl font-extrabold">Ringkasan</h2>
      {lines.map((l) => (
        <div key={l.label} className="flex justify-between gap-3 py-2">
          <span>{l.label}</span>
          <b>{formatRupiah(l.amount)}</b>
        </div>
      ))}
      <div className="my-3 border-t-2 border-dashed border-[#1F2937]" />
      <div className="flex justify-between gap-3 text-xl font-extrabold">
        <span>Total</span>
        <span>{formatRupiah(total)}</span>
      </div>
      <button onClick={onPay} disabled={isPaying} className={`${btn("primary")} mt-4 w-full`}>
        {isPaying ? "Memproses..." : "Bayar sekarang"}
      </button>
      {expiresLabel && <p className="mb-0 mt-3 text-sm text-gray-600">{expiresLabel}</p>}
    </aside>
  );
}
