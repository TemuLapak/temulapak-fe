"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { STATUS_META } from "@/constants/registration";
import { fetchMyRegistrations } from "@/services/msme/registration";
import type { Registration, RegistrationStatus } from "@/types/registration";
import { formatDate } from "@/lib/format";
import { ui } from "@/components/registration/classes";

type FilterTab = "ALL" | RegistrationStatus;

const TABS: { key: FilterTab; label: string }[] = [
  { key: "ALL", label: "Semua" },
  { key: "pending", label: STATUS_META.pending.label },
  { key: "approved", label: STATUS_META.approved.label },
  { key: "paid", label: STATUS_META.paid.label },
  { key: "rejected", label: STATUS_META.rejected.label },
];

export default function MyRegistrationsPage() {
  const [items, setItems] = useState<Registration[]>([]);
  const [activeTab, setActiveTab] = useState<FilterTab>("ALL");
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const data = await fetchMyRegistrations();
        if (active) setItems(data);
      } catch (err) {
        if (active) {
          setErrorMsg(
            err instanceof Error ? err.message : "Gagal memuat data pendaftaran."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    if (activeTab === "ALL") return items;
    return items.filter((item) => item.status === activeTab);
  }, [items, activeTab]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="m-0 text-3xl font-extrabold text-[#1F2937]">
          Pendaftaran Saya
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          Pantau status setiap event yang kamu daftar.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`cursor-pointer rounded-full px-4 py-1.5 text-sm font-bold transition-colors ${
                isActive
                  ? "bg-[#0F766E] text-white"
                  : "bg-[#FFEDD5] text-[#4B5563] hover:bg-[#FED7AA]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {loading && (
        <div className={ui.card}>
          <p className="m-0 text-sm font-semibold text-[#4B5563]">
            Memuat data pendaftaran dari database...
          </p>
        </div>
      )}

      {!loading && errorMsg && (
        <div className={ui.card}>
          <p className="m-0 text-sm font-bold text-[#DC2626]">{errorMsg}</p>
        </div>
      )}

      {!loading && !errorMsg && (
        <div className={`${ui.card} overflow-x-auto p-0`}>
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5E7EB] text-xs font-bold text-[#6B7280]">
                <th className="px-6 py-4">Event</th>
                <th className="px-4 py-4">Tanggal</th>
                <th className="px-4 py-4">Lapak</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-8 text-center text-sm text-[#6B7280]"
                  >
                    Belum ada pendaftaran untuk filter ini.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const badge = STATUS_META[item.status];
                  return (
                    <tr key={item.id} className="hover:bg-[#FFFDF9]">
                      <td className="px-6 py-4 font-bold text-[#1F2937]">
                        {item.eventName}
                      </td>
                      <td className="px-4 py-4 text-[#4B5563]">
                        {formatDate(item.eventDate)}
                      </td>
                      <td className="px-4 py-4 text-[#1F2937]">
                        {item.boothCount}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {item.status === "approved" && (
                          <Link
                            href={`/my-registrations/${item.id}/payment`}
                            className="inline-flex rounded-full bg-[#F97316] px-4 py-1.5 text-xs font-bold text-[#1F2937] no-underline hover:bg-[#FB923C]"
                          >
                            Bayar Sekarang
                          </Link>
                        )}
                        {item.status === "paid" && (
                          <Link
                            href={`/my-registrations/${item.id}/agreement`}
                            className="inline-flex rounded-full border border-[#0F766E] px-4 py-1.5 text-xs font-bold text-[#0F766E] no-underline hover:bg-[#CCFBF1]/40"
                          >
                            Lihat MoU
                          </Link>
                        )}
                        {item.status === "pending" && (
                          <Link
                            href={`/my-registrations/${item.id}`}
                            className="inline-flex rounded-full border border-[#0F766E] px-4 py-1.5 text-xs font-bold text-[#0F766E] no-underline hover:bg-[#CCFBF1]/40"
                          >
                            Lihat Detail
                          </Link>
                        )}
                        {item.status === "rejected" && (
                          <Link
                            href={`/my-registrations/${item.id}`}
                            className="inline-flex rounded-full border border-[#0F766E] px-4 py-1.5 text-xs font-bold text-[#0F766E] no-underline hover:bg-[#CCFBF1]/40"
                          >
                            Lihat Alasan
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}