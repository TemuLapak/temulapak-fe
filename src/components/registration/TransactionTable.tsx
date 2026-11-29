import { PAYMENT_METHODS, PAYMENT_STATUS_META } from "@/constants/registration";
import { formatDate, formatRupiah } from "@/lib/format";
import type { Transaction } from "@/types/payment";
import { cx, ui } from "./classes";

export function TransactionTable({ items }: { items: Transaction[] }) {
  if (items.length === 0) {
    return <div className={ui.card}>Belum ada transaksi.</div>;
  }
  return (
    <div className={`${ui.card} overflow-x-auto`}>
      <table className="w-full min-w-[720px] border-collapse">
        <caption className="sr-only">Riwayat transaksi</caption>
        <thead>
          <tr>
            {["Referensi", "Event", "Metode", "Jumlah", "Tanggal", "Status"].map((h) => (
              <th key={h} scope="col" className={ui.th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((t) => {
            const s = PAYMENT_STATUS_META[t.status];
            return (
              <tr key={t.id}>
                <td className={`${ui.td} font-mono text-sm`}>{t.reference}</td>
                <td className={`${ui.td} font-bold`}>{t.eventName}</td>
                <td className={ui.td}>{PAYMENT_METHODS.find((m) => m.value === t.method)?.label}</td>
                <td className={ui.td}>{formatRupiah(t.amount)}</td>
                <td className={ui.td}>{t.paidAt ? formatDate(t.paidAt) : "-"}</td>
                <td className={ui.td}>
                  <span className={cx("inline-block rounded-full px-3 py-0.5 text-[13px] font-bold", s.className)}>
                    {s.label}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
