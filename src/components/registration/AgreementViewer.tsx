"use client";

import { useState } from "react";
import { formatDate } from "@/lib/format";
import type { Agreement } from "@/types/agreement";
import { btn, ui } from "./classes";

interface Props {
  agreement: Agreement;
  /** Isi hanya untuk pihak yang boleh menandatangani (UMKM). */
  onSign?: () => void | Promise<void>;
}

export function AgreementViewer({ agreement, onSign }: Props) {
  const [read, setRead] = useState(false);
  const [signing, setSigning] = useState(false);
  const signed = agreement.status === "SIGNED";

  const sign = async () => {
    setSigning(true);
    try {
      await onSign?.();
    } finally {
      setSigning(false);
    }
  };

  return (
    <section className={ui.card}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="m-0 text-xl font-extrabold">{agreement.title}</h2>
        <span
          className={`rounded-full px-3 py-0.5 text-[13px] font-bold ${
            signed ? "bg-[#0F766E] text-white" : "bg-[#FFEDD5] text-[#7C2D12]"
          }`}
        >
          {signed ? "Sudah ditandatangani" : "Menunggu tanda tangan"}
        </span>
      </div>

      <div className="max-h-96 overflow-y-auto rounded-[14px] border-2 border-[#1F2937] p-4" tabIndex={0} aria-label="Isi perjanjian">
        {agreement.terms.map((p, i) => (
          <p key={i} className="mb-3 mt-0 last:mb-0">{p}</p>
        ))}
      </div>

      {signed ? (
        <p className="mb-0 mt-4 text-sm text-gray-600">
          Ditandatangani pada {agreement.signedAt ? formatDate(agreement.signedAt) : "-"}.
        </p>
      ) : onSign ? (
        <div className="mt-4">
          <label className="mb-4 flex items-center gap-2.5 text-sm">
            <input type="checkbox" className="size-5" checked={read} onChange={(e) => setRead(e.target.checked)} />
            Saya sudah membaca dan menyetujui isi perjanjian ini.
          </label>
          <button disabled={!read || signing} onClick={sign} className={btn("teal")}>
            {signing ? "Menyimpan..." : "Tanda tangan MoU"}
          </button>
        </div>
      ) : null}

      {agreement.documentUrl && (
        <a href={agreement.documentUrl} target="_blank" rel="noreferrer" className={`${btn("outline", true)} mt-4`}>
          Unduh dokumen
        </a>
      )}
    </section>
  );
}
