import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { Registration } from "@/types/registration";
import { StatusBadge } from "./StatusBadge";
import { btn, ui } from "./classes";

function ActionLink({ r }: { r: Registration }) {
  const base = `/my-registrations/${r.id}`;
  switch (r.status.toLowerCase()) {
    case "approved":
      return <Link href={`${base}/payment`} className={btn("primary", true)}>Bayar sekarang</Link>;
    case "paid":
      return <Link href={`${base}/agreement`} className={btn("outline", true)}>Lihat MoU</Link>;
    case "rejected":
      return <Link href={base} className={btn("outline", true)}>Lihat alasan</Link>;
    default:
      return <Link href={base} className={btn("outline", true)}>Lihat detail</Link>;
  }
}

/** Tabel "Pendaftaran Saya" untuk UMKM. */
export function RegistrationTable({ items }: { items: Registration[] }) {
  if (items.length === 0) {
    return (
      <div className={ui.card}>
        <p className="m-0">Belum ada pendaftaran. Cari event dan daftar jadi vendor.</p>
        <Link href="/explore-event" className={`${btn("primary")} mt-4`}>Jelajah event</Link>
      </div>
    );
  }
  return (
    <div className={`${ui.card} overflow-x-auto`}>
      <table className="w-full min-w-[640px] border-collapse">
        <caption className="sr-only">Daftar pendaftaran saya</caption>
        <thead>
          <tr>
            {["Event", "Tanggal", "Lapak", "Status", "Aksi"].map((h) => (
              <th key={h} scope="col" className={ui.th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((r) => (
            <tr key={r.id}>
              <td className={`${ui.td} font-bold`}>{r.eventName}</td>
              <td className={ui.td}>{formatDate(r.eventDate)}</td>
              <td className={ui.td}>{r.boothCount}</td>
              <td className={ui.td}><StatusBadge status={r.status} /></td>
              <td className={ui.td}><ActionLink r={r} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}