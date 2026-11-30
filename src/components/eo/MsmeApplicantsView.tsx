'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchMyEvents } from '@/services/event/eventService';
import {
  fetchApplicantsByEvent,
  updateApplicantStatus,
} from '@/services/eo/registration';
import type { EventItem } from '@/types/event';
import type { Registration, RegistrationStatus } from '@/types/registration';
import { formatDate } from '@/lib/format';
import { APP_ROUTES } from '@/constants/routes';
import { getMsmeCategoryLabel } from '@/constants/registration';

type ApplicantFilterTab = 'all' | 'approved' | 'paid' | 'rejected';

const APPLICANT_FILTER_TABS: { id: ApplicantFilterTab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Rejected' },
];

function getStatusPillStyle(status: RegistrationStatus) {
  switch (status) {
    case 'approved':
      return {
        label: 'Approved',
        className: 'bg-[#CCFBF1] text-[#0F766E] border-[#1F2937]',
      };
    case 'paid':
      return {
        label: 'Paid',
        className: 'bg-[#0F766E] text-white border-[#1F2937]',
      };
    case 'rejected':
      return {
        label: 'Rejected',
        className: 'bg-[#FEE2E2] text-[#991B1B] border-[#1F2937]',
      };
    case 'cancelled':
      return {
        label: 'Cancelled',
        className: 'bg-[#F3F4F6] text-[#4B5563] border-[#1F2937]',
      };
    default:
      return {
        label: 'Pending',
        className: 'bg-[#FEF3C7] text-[#92400E] border-[#1F2937]',
      };
  }
}

interface MsmeApplicantsViewProps {
  detailHrefBuilder?: (registrationId: string) => string;
}

export function MsmeApplicantsView({
  detailHrefBuilder = (id) => APP_ROUTES.APPLICANT_DETAIL(id),
}: MsmeApplicantsViewProps) {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<ApplicantFilterTab>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [applicants, setApplicants] = useState<Registration[]>([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState<boolean>(true);
  const [isLoadingApplicants, setIsLoadingApplicants] = useState<boolean>(false);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadEoEvents = useCallback(async () => {
    setIsLoadingEvents(true);
    setError(null);
    try {
      const myEvents = await fetchMyEvents();
      setEvents(myEvents);
      if (myEvents.length > 0) {
        setSelectedEventId((prev) => prev || myEvents[0].id);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load your events.'
      );
    } finally {
      setIsLoadingEvents(false);
    }
  }, []);

  useEffect(() => {
    void loadEoEvents();
  }, [loadEoEvents]);

  const loadApplicants = useCallback(async (eventId: string) => {
    if (!eventId) {
      setApplicants([]);
      return;
    }

    setIsLoadingApplicants(true);
    setError(null);
    try {
      const data = await fetchApplicantsByEvent(eventId);
      setApplicants(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load applicants.'
      );
    } finally {
      setIsLoadingApplicants(false);
    }
  }, []);

  useEffect(() => {
    void loadApplicants(selectedEventId);
  }, [loadApplicants, selectedEventId]);

  const filteredApplicants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applicants.filter((item) => {
      const matchesTab =
        activeTab === 'all' ? true : item.status === activeTab;
      const matchesSearch =
        !q ||
        item.businessName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesTab && matchesSearch;
    });
  }, [activeTab, applicants, searchQuery]);

  async function handleDecision(
    registrationId: string,
    decision: 'approved' | 'rejected'
  ) {
    setProcessingId(registrationId);
    setError(null);
    try {
      await updateApplicantStatus(registrationId, { status: decision });
      setApplicants((prev) =>
        prev.map((row) =>
          row.id === registrationId ? { ...row, status: decision } : row
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to update application status.'
      );
    } finally {
      setProcessingId(null);
    }
  }

  const countLabel = `${filteredApplicants.length} ${
    filteredApplicants.length === 1 ? 'applicant' : 'applicants'
  }`;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] md:text-[34px] font-extrabold text-[#1F2937] m-0 leading-tight">
            <span className="text-[#0F766E]">MSME</span> Applicants
          </h1>
          <p className="text-[14px] text-[#6B7280] mt-1 mb-0">
            Review MSME applications for the events you manage.
          </p>
        </div>
      </div>

      {/* Business search and event filter */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-[13px] font-extrabold text-[#1F2937] mb-1.5">
            Search businesses
          </label>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Business name or category..."
            className="w-full min-h-[44px] px-4 rounded-full bg-white text-[14px] font-medium text-[#1F2937] border-2 border-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
          />
        </div>

        <div>
          <label className="block text-[13px] font-extrabold text-[#1F2937] mb-1.5">
            My Events
          </label>
          <select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            disabled={isLoadingEvents || events.length === 0}
            className="w-full min-h-[44px] px-4 rounded-full bg-white text-[14px] font-bold text-[#1F2937] border-2 border-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#0F766E] disabled:bg-[#F3F4F6]"
          >
            {isLoadingEvents ? (
              <option value="">Loading events...</option>
            ) : events.length === 0 ? (
              <option value="">You have not created any events yet</option>
            ) : (
              events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.event_name}
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      {isLoadingEvents || isLoadingApplicants ? (
        <div className="h-80 rounded-[24px] bg-white border-2 border-[#1F2937] animate-pulse" />
      ) : error ? (
        <div className="rounded-[24px] bg-white border-2 border-[#1F2937] p-8 flex flex-col items-start gap-4">
          <h2 className="text-[20px] font-extrabold text-[#991B1B] m-0">
            Failed to load applicants
          </h2>
          <p className="text-[14px] text-[#4B5563] m-0">{error}</p>
          <button
            type="button"
            onClick={() => void loadApplicants(selectedEventId)}
            className="min-h-[44px] px-6 rounded-full bg-[#F97316] text-[#1F2937] text-[14px] font-extrabold border-2 border-[#1F2937] hover:bg-[#FB923C] cursor-pointer"
          >
            Try Again
          </button>
        </div>
      ) : events.length === 0 ? (
        <section className="rounded-[24px] bg-white border-2 border-[#1F2937] shadow-[0_6px_0_#1F2937] px-6 py-14 text-center flex flex-col items-center gap-3">
          <h2 className="text-[20px] font-extrabold text-[#1F2937] m-0">
            No events created yet
          </h2>
          <p className="text-[14px] text-[#6B7280] max-w-md m-0">
            Create an event to start receiving and reviewing MSME applications.
          </p>
        </section>
      ) : (
        <section className="rounded-[24px] bg-white border-2 border-[#1F2937] shadow-[0_6px_0_#1F2937] p-6 flex flex-col gap-5">
          {/* Application status filters */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap items-center p-1 rounded-full bg-white border-2 border-[#1F2937]">
              {APPLICANT_FILTER_TABS.map((tab) => {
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

          {filteredApplicants.length === 0 ? (
            <div className="py-10 text-center flex flex-col items-center gap-2">
              <p className="text-[17px] font-extrabold text-[#1F2937] m-0">
                No applicants yet
              </p>
              <p className="text-[14px] text-[#6B7280] max-w-md m-0">
                No MSMEs have applied or match the selected filter for this
                event.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E7EB] text-[12px] font-extrabold text-[#4B5563]">
                    <th className="pb-3 pr-4">Business</th>
                    <th className="pb-3 pr-4">Category</th>
                    <th className="pb-3 pr-4">Applied</th>
                    <th className="pb-3 pr-4">Status</th>
                    <th className="pb-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3F4F6] text-[14px]">
                  {filteredApplicants.map((item) => {
                    const pill = getStatusPillStyle(item.status);
                    const isPending = item.status === 'pending';
                    const isBusy = processingId === item.id;

                    return (
                      <tr key={item.id}>
                        <td className="py-4 pr-4">
                          <p className="font-extrabold text-[#1F2937] m-0">
                            {item.businessName}
                          </p>
                          {item.boothCount > 1 && (
                            <p className="text-[12px] text-[#6B7280] mt-0.5 mb-0">
                              {item.boothCount} booths
                            </p>
                          )}
                        </td>

                        <td className="py-4 pr-4 text-[13px] font-semibold text-[#1F2937] capitalize whitespace-nowrap">
                          {getMsmeCategoryLabel(item.category) || '-'}
                        </td>

                        <td className="py-4 pr-4 text-[13px] font-semibold text-[#1F2937] whitespace-nowrap">
                          {formatDate(item.createdAt)}
                        </td>

                        <td className="py-4 pr-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full text-[12px] font-extrabold border-2 ${pill.className}`}
                          >
                            {pill.label}
                          </span>
                        </td>

                        <td className="py-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            {isPending && (
                              <>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    void handleDecision(item.id, 'approved')
                                  }
                                  className="inline-flex items-center justify-center min-h-[34px] px-4 rounded-full bg-[#0F766E] text-white text-[12px] font-extrabold border-2 border-[#1F2937] hover:bg-[#115E59] disabled:opacity-50 cursor-pointer transition-colors"
                                >
                                  Approve
                                </button>

                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    void handleDecision(item.id, 'rejected')
                                  }
                                  className="inline-flex items-center justify-center min-h-[34px] px-4 rounded-full bg-white text-[#991B1B] text-[12px] font-extrabold border-2 border-[#991B1B] hover:bg-[#FEE2E2] disabled:opacity-50 cursor-pointer transition-colors"
                                >
                                  Reject
                                </button>
                              </>
                            )}

                            <Link
                              href={detailHrefBuilder(item.id)}
                              className="inline-flex items-center justify-center min-h-[34px] px-4 rounded-full bg-white text-[#1F2937] text-[12px] font-extrabold border-2 border-[#1F2937] hover:bg-[#FFFBF2] no-underline transition-colors"
                            >
                              Detail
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