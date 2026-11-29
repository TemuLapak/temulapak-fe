import { formatDate, formatRupiah } from "@/lib/format";
import type { EventSummary } from "@/types/registration";
import { StatusTimeline } from "./StatusTimeline";
import { ui } from "./classes";

export function EventSummaryCard({ event }: { event: EventSummary }) {
  return (
    <aside className={ui.card}>
      <h2 className="m-0 text-xl font-extrabold">{event.name}</h2>
      <p className="mb-3 mt-1 text-sm text-gray-600">
        {formatDate(event.date)} · {event.location}
      </p>
      <div className="flex justify-between gap-3 border-b-2 border-dashed border-[#1F2937] pb-3">
        <span>Biaya lapak</span>
        <b>{formatRupiah(event.boothFee)}</b>
      </div>
      <StatusTimeline completed={0} />
    </aside>
  );
}
