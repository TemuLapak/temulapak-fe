"use client";

import Link from "next/link";
import { formatDate } from "@/lib/format";
import { MSME_CATEGORIES } from "@/constants/registration";
import type { Registration } from "@/types/registration";
import { StatusBadge } from "./StatusBadge";
import { btn, ui } from "./classes";

interface Props {
  items: Registration[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  busyId?: string | null;
}

function getCategoryLabel(category: string): string {
  const normalized = category.toLowerCase();
  return (
    MSME_CATEGORIES.find((c) => c.value === normalized)?.label ?? category
  );
}

/** Tabel "Pelamar Vendor" untuk EO. */
export function ApplicationTable({ items, onApprove, onReject, busyId }: Props) {
  if (items.length === 0) {
    return <div className={ui.card}>Belum ada pelamar untuk event ini.</div>;
  }

  return (
    <div className={`${ui.card} overflow-x-auto`}>
      <table className="w-full min-w-[640px] border-collapse">
        <caption className="sr-only">Daftar pelamar vendor</caption>
        <thead>
          <tr>
            {["Usaha", "Kategori", "Didaftarkan", "Status", "Aksi"].map((h) => (
              <th key={h} scope="col" className={ui.th}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((r) => {
            const isPending = r.status.toUpperCase() === "PENDING";
            const isBusy = busyId === r.id;

            return (
              <tr key={r.id}>
                <td className={`${ui.td} font-bold`}>
                  <Link
                    href={`/vendor-applications/${r.id}`}
                    className="hover:text-[#0F766E]"
                  >
                    {r.businessName}
                  </Link>
                </td>
                <td className={ui.td}>{getCategoryLabel(r.category)}</td>
                <td className={ui.td}>{formatDate(r.createdAt)}</td>
                <td className={ui.td}>
                  <StatusBadge status={r.status} />
                </td>
                <td className={ui.td}>
                  {isPending ? (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onApprove(r.id)}
                        className={btn("teal", true)}
                      >
                        Terima
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onReject(r.id)}
                        className={btn("danger", true)}
                      >
                        Tolak
                      </button>
                    </div>
                  ) : (
                    <Link
                      href={`/vendor-applications/${r.id}`}
                      className={btn("outline", true)}
                    >
                      Detail
                    </Link>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}