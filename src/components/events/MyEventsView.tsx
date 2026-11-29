'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarIcon, PencilIcon } from '@/components/events/EventIcons';
import { EventStatusPill } from '@/components/events/EventStatusPill';
import {
  EVENT_PAGE_COPY,
  MY_EVENTS_FILTER_TABS,
} from '@/constants/event';
import { APP_ROUTES } from '@/constants/routes';
import {
  fetchMyEvents,
  formatEventDateRange,
  getRegistrationWindowSummary,
} from '@/services/event/eventService';
import { EventFilterTab, EventItem } from '@/types/event';

export function MyEventsView() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [activeTab, setActiveTab] = useState<EventFilterTab>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadEvents = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchMyEvents();
      setEvents(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : EVENT_PAGE_COPY.common.loadErrorTitle
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  const filteredEvents = useMemo(() => {
    const now = Date.now();
    return events.filter((ev) => {
      const endMs = new Date(ev.end_date).getTime();
      if (activeTab === 'active') {
        return Number.isNaN(endMs) || endMs >= now;
      }
      if (activeTab === 'past') {
        return !Number.isNaN(endMs) && endMs < now;
      }
      return true;
    });
  }, [activeTab, events]);

  const countLabel = `${filteredEvents.length} ${
    filteredEvents.length === 1
      ? EVENT_PAGE_COPY.myEvents.countSingular
      : EVENT_PAGE_COPY.myEvents.countPlural
  }`;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] md:text-[34px] font-extrabold text-[#1F2937] m-0 leading-tight">
            {EVENT_PAGE_COPY.myEvents.titleLeading}{' '}
            <span className="text-[#0F766E]">
              {EVENT_PAGE_COPY.myEvents.titleHighlight}
            </span>
          </h1>
          <p className="text-[14px] text-[#6B7280] mt-1 mb-0">
            {EVENT_PAGE_COPY.myEvents.subtitle}
          </p>
        </div>

        <Link
          href={APP_ROUTES.EVENT_CREATE}
          className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-[#F97316] text-[#1F2937] text-[14px] font-extrabold border-2 border-[#1F2937] shadow-[0_3px_0_#1F2937] hover:bg-[#FB923C] no-underline transition-colors self-start sm:self-auto"
        >
          {EVENT_PAGE_COPY.myEvents.createButtonLabel}
        </Link>
      </div>

      {isLoading ? (
        <div className="h-80 rounded-[24px] bg-white border-2 border-[#1F2937] animate-pulse" />
      ) : error ? (
        <div className="rounded-[24px] bg-white border-2 border-[#1F2937] p-8 flex flex-col items-start gap-4">
          <h2 className="text-[20px] font-extrabold text-[#991B1B] m-0">
            {EVENT_PAGE_COPY.common.loadErrorTitle}
          </h2>
          <p className="text-[14px] text-[#4B5563] m-0">{error}</p>
          <button
            type="button"
            onClick={() => void loadEvents()}
            className="min-h-[44px] px-6 rounded-full bg-[#F97316] text-[#1F2937] text-[14px] font-extrabold border-2 border-[#1F2937] hover:bg-[#FB923C] cursor-pointer"
          >
            {EVENT_PAGE_COPY.common.retryButton}
          </button>
        </div>
      ) : events.length === 0 ? (
        <section className="rounded-[24px] bg-white border-2 border-[#1F2937] shadow-[0_6px_0_#1F2937] px-6 py-14 text-center flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#CCFBF1] border-2 border-[#1F2937] flex items-center justify-center text-[#0F766E]">
            <CalendarIcon className="w-7 h-7" />
          </div>

          <div className="flex flex-col items-center gap-1.5 max-w-md">
            <h2 className="text-[20px] font-extrabold text-[#1F2937] m-0">
              {EVENT_PAGE_COPY.myEvents.emptyTitle}
            </h2>
            <p className="text-[14px] text-[#6B7280] m-0 leading-relaxed">
              {EVENT_PAGE_COPY.myEvents.emptyDescription}
            </p>
          </div>

          <Link
            href={APP_ROUTES.EVENT_CREATE}
            className="mt-1 inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-[#F97316] text-[#1F2937] text-[14px] font-extrabold border-2 border-[#1F2937] shadow-[0_3px_0_#1F2937] hover:bg-[#FB923C] no-underline transition-colors"
          >
            {EVENT_PAGE_COPY.myEvents.createFirstButtonLabel}
          </Link>
        </section>
      ) : (
        <section className="rounded-[24px] bg-white border-2 border-[#1F2937] shadow-[0_6px_0_#1F2937] p-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center p-1 rounded-full bg-white border-2 border-[#1F2937]">
              {MY_EVENTS_FILTER_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-1.5 rounded-full text-[13px] font-extrabold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#F97316] text-[#1F2937]'
                        : 'bg-transparent text-[#4B5563] hover:text-[#1F2937]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <span className="text-[13px] font-bold text-[#6B7280]">
              {countLabel}
            </span>
          </div>

          {filteredEvents.length === 0 ? (
            <div className="py-10 text-center flex flex-col items-center gap-2">
              <p className="text-[17px] font-extrabold text-[#1F2937] m-0">
                {EVENT_PAGE_COPY.myEvents.emptyFilteredTitle}
              </p>
              <p className="text-[14px] text-[#6B7280] max-w-md m-0">
                {EVENT_PAGE_COPY.myEvents.emptyFilteredDescription}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E7EB] text-[12px] font-extrabold text-[#4B5563]">
                    <th className="pb-3 pr-4">
                      {EVENT_PAGE_COPY.myEvents.tableHeaders.event}
                    </th>
                    <th className="pb-3 pr-4">
                      {EVENT_PAGE_COPY.myEvents.tableHeaders.dates}
                    </th>
                    <th className="pb-3 pr-4">
                      {EVENT_PAGE_COPY.myEvents.tableHeaders.boothsFilled}
                    </th>
                    <th className="pb-3 pr-4">
                      {EVENT_PAGE_COPY.myEvents.tableHeaders.registration}
                    </th>
                    <th className="pb-3 text-right">
                      <span className="sr-only">
                        {EVENT_PAGE_COPY.myEvents.tableHeaders.actions}
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3F4F6] text-[14px]">
                  {filteredEvents.map((ev) => {
                    const registered = Number(ev.registered_count || 0);
                    const windowInfo = getRegistrationWindowSummary(ev);
                    const pillTone =
                      windowInfo.state === 'open'
                        ? 'teal'
                        : windowInfo.state === 'upcoming'
                          ? 'neutral'
                          : 'red';

                    return (
                      <tr key={ev.id}>
                        <td className="py-4 pr-4">
                          <p className="font-extrabold text-[#1F2937] m-0">
                            {ev.event_name}
                          </p>
                          <p className="text-[12px] text-[#6B7280] mt-0.5 mb-0">
                            {ev.city}
                          </p>
                        </td>

                        <td className="py-4 pr-4 text-[13px] font-semibold text-[#1F2937] whitespace-nowrap">
                          {formatEventDateRange(ev.start_date, ev.end_date)}
                        </td>

                        <td className="py-4 pr-4 text-[13px] font-bold text-[#1F2937] whitespace-nowrap">
                          {registered}{' '}
                          {EVENT_PAGE_COPY.myEvents.boothsOfConnector}{' '}
                          {ev.booth_quota}
                        </td>

                        <td className="py-4 pr-4 whitespace-nowrap">
                          <EventStatusPill
                            label={windowInfo.label}
                            tone={pillTone}
                          />
                        </td>

                        <td className="py-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <Link
                              href={APP_ROUTES.EVENT_DETAIL(ev.id)}
                              className="inline-flex items-center justify-center min-h-[34px] px-4 rounded-full bg-white text-[#1F2937] text-[12px] font-extrabold border-2 border-[#1F2937] hover:bg-[#FFFBF2] no-underline transition-colors"
                            >
                              {EVENT_PAGE_COPY.myEvents.viewButtonLabel}
                            </Link>

                            <Link
                              href={APP_ROUTES.EVENT_EDIT(ev.id)}
                              className="inline-flex items-center justify-center gap-1.5 min-h-[34px] px-4 rounded-full bg-[#F97316] text-[#1F2937] text-[12px] font-extrabold border-2 border-[#1F2937] hover:bg-[#FB923C] no-underline transition-colors"
                            >
                              <PencilIcon className="w-3.5 h-3.5" />
                              <span>
                                {EVENT_PAGE_COPY.myEvents.editButtonLabel}
                              </span>
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}