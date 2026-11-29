"use client";

import { useEffect, useState } from "react";
import { Calendar, MapPin, Store } from "lucide-react";
import { EventRegistrationPanel } from "@/components/registration/EventRegistrationPanel";
import { fetchEvents } from "@/services/msme/registration";
import type { EventSummary } from "@/types/registration";
import { EVENT_THEME_LABELS } from "@/constants/registration";
import type { EventTheme } from "@/types/registration";
import { formatRupiah, formatLongDate } from "@/lib/format";
import { btn, ui } from "@/components/registration/classes";

export default function ExploreEventPage() {
  const [events, setEvents] = useState<EventSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<EventSummary | null>(
    null
  );

  const loadEvents = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchEvents();
      setEvents(data);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat memuat daftar event."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  if (selectedEvent) {
    return (
      <EventRegistrationPanel
        event={selectedEvent}
        onBack={() => {
          setSelectedEvent(null);
          loadEvents();
        }}
      />
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="m-0 text-3xl font-extrabold text-[#1F2937]">
          Jelajah Event
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          Pilih event dari penyelenggara (EO) lalu isi formulir pendaftaran usaha.
        </p>
      </div>

      {loading && (
        <div className={ui.card}>
          <p className="m-0 text-sm font-semibold text-[#4B5563]">
            Memuat daftar event dari database...
          </p>
        </div>
      )}

      {!loading && errorMsg && (
        <div className={ui.card}>
          <p className="m-0 text-sm font-bold text-[#DC2626]">{errorMsg}</p>
          <button
            type="button"
            onClick={loadEvents}
            className={`${btn("outline")} mt-4`}
          >
            Coba Muat Ulang
          </button>
        </div>
      )}

      {!loading && !errorMsg && events.length === 0 && (
        <div className={ui.card}>
          <p className="m-0 text-sm font-semibold text-[#4B5563]">
            Belum ada event yang tersedia saat ini.
          </p>
        </div>
      )}

      {!loading && !errorMsg && events.length > 0 && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {events.map((event) => {
            const themeKey = (event.theme ?? "").toLowerCase() as EventTheme;
            const themeLabel =
              EVENT_THEME_LABELS[themeKey] ?? event.theme ?? "Event";

            return (
              <article
                key={event.id}
                onClick={() => setSelectedEvent(event)}
                className={`${ui.card} flex cursor-pointer flex-col justify-between transition-transform hover:-translate-y-0.5`}
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-[#FFEDD5] px-2.5 py-1 text-xs font-bold text-[#C2410C]">
                      {themeLabel}
                    </span>
                    {typeof event.availableBooths === "number" && (
                      <span className="text-xs font-bold text-[#0F766E]">
                        {event.availableBooths} lapak tersisa
                      </span>
                    )}
                  </div>

                  <h2 className="m-0 text-xl font-extrabold text-[#1F2937]">
                    {event.name}
                  </h2>
                  {event.eoName && (
                    <p className="mt-0.5 text-xs text-[#6B7280]">
                      Diselenggarakan oleh {event.eoName}
                    </p>
                  )}

                  {event.description && (
                    <p className="mt-3 text-sm text-[#4B5563]">
                      {event.description}
                    </p>
                  )}

                  <div className="mt-4 space-y-1.5 text-xs font-medium text-[#374151]">
                    <div className="flex items-center gap-2">
                      <Calendar size={15} className="text-[#F97316]" />
                      <span>{formatLongDate(event.date)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin size={15} className="text-[#0F766E]" />
                      <span>{event.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Store size={15} className="text-[#1F2937]" />
                      <span>
                        Biaya lapak: <strong>{formatRupiah(event.boothFee)}</strong>
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedEvent(event);
                  }}
                  className={`${btn("primary")} mt-5 w-full`}
                >
                  Daftar Event
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}