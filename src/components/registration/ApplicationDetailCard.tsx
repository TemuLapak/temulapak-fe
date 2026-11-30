import { formatDate } from "@/lib/format";
import type { Registration } from "@/types/registration";
import { btn, ui } from "./classes";

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3 py-2">
      <dt className="text-gray-600">{label}</dt>
      <dd className="m-0 font-bold">{value}</dd>
    </div>
  );
}

export function ApplicationDetailCard({ registration: r }: { registration: Registration }) {
  return (
    <section className={ui.card}>
      <h2 className="mb-2 mt-0 text-xl font-extrabold">Business Details</h2>
      <dl className="m-0 border-b-2 border-dashed border-[#1F2937] pb-2">
        <Row label="Category" value={r.category} />
        <Row label="Number of booths" value={r.boothCount} />
        <Row label="WhatsApp" value={r.phone} />
        <Row label="Applied" value={formatDate(r.createdAt)} />
      </dl>
      <h3 className="mb-1 mt-4 text-sm font-normal text-gray-600">Product description</h3>
      <p className="m-0 border-b-2 border-dashed border-[#1F2937] pb-4">{r.description}</p>
      <h2 className="mb-3 mt-4 text-xl font-extrabold">Dokumen</h2>
      {r.documents.length === 0 ? (
        <p className="m-0 text-gray-600">No documents have been uploaded yet.</p>
      ) : (
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {r.documents.map((d) => (
            <li key={d.url}>
              <a href={d.url} target="_blank" rel="noreferrer" className={btn("outline", true)}>
                {d.name}
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
