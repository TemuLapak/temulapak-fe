'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { EventBannerArtwork } from '@/components/events/EventBannerArtwork';
import {
  CalendarIcon,
  ClipboardListIcon,
  MapPinIcon,
  PencilIcon,
  TagIcon,
} from '@/components/events/EventIcons';
import { EventStatusPill } from '@/components/events/EventStatusPill';
import { BrandLogo } from '@/components/ui/brandlogo';
import { EVENT_PAGE_COPY } from '@/constants/event';
import { APP_ROUTES } from '@/constants/routes';
import { useAlert } from '@/context/AlertContext';
import { useAuth } from '@/context/AuthContext';
import {
  applyForEventBooth,
  fetchEventById,
  fetchMsmeProfileByUserId,
  fetchMsmeRegistrations,
  formatCurrencyIdr,
  formatEventDateRange,
  formatSingleShortDate,
  getRegistrationWindowSummary,
  getThemeDisplayLabel,
} from '@/services/event/eventService';
import {
  EventItem,
  MsmeEventRegistration,
  MsmeProfileSummary,
} from '@/types/event';

interface EventDetailViewProps {
  eventId: string;
}

export function EventDetailView({ eventId }: EventDetailViewProps) {
  const { user } = useAuth();
  const alert = useAlert();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [msmeProfile, setMsmeProfile] = useState<MsmeProfileSummary | null>(
    null
  );
  const [existingRegistration, setExistingRegistration] =
    useState<MsmeEventRegistration | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isApplying, setIsApplying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [organizerModalOpen, setOrganizerModalOpen] = useState(false);
  const [termsModalOpen, setTermsModalOpen] = useState(false);

  const loadPageData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const eventData = await fetchEventById(eventId);
      setEvent(eventData);

      if (user?.id && user.role === 'msme') {
        const msme = await fetchMsmeProfileByUserId(user.id);
        setMsmeProfile(msme);

        if (msme?.id) {
          const registrations = await fetchMsmeRegistrations(msme.id);
          const matched =
            registrations.find(
              (reg) => reg.event_id === eventId && reg.status !== 'cancelled'
            ) ?? null;
          setExistingRegistration(matched);
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : EVENT_PAGE_COPY.detail.notFoundTitle
      );
    } finally {
      setIsLoading(false);
    }
  }, [eventId, user?.id, user?.role]);

  useEffect(() => {
    void loadPageData();
  }, [loadPageData]);

  async function handleApplyForBooth() {
    if (!event) return;
    if (!msmeProfile?.id) {
      alert.error(EVENT_PAGE_COPY.detail.missingBusinessProfileError);
      return;
    }

    setIsApplying(true);
    try {
      const createdReg = await applyForEventBooth(msmeProfile.id, event.id);
      setExistingRegistration(createdReg);
      setEvent((prev) =>
        prev
          ? {
              ...prev,
              registered_count: Number(prev.registered_count || 0) + 1,
            }
          : prev
      );
      alert.success(EVENT_PAGE_COPY.detail.applySuccessMessage);
    } catch (err) {
      alert.error(
        err instanceof Error
          ? err.message
          : EVENT_PAGE_COPY.common.loadErrorTitle
      );
    } finally {
      setIsApplying(false);
    }
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        <div className="lg:col-span-8 h-[460px] rounded-[24px] bg-white border-2 border-[#1F2937] animate-pulse" />
        <div className="lg:col-span-4 h-[340px] rounded-[24px] bg-white border-2 border-[#1F2937] animate-pulse" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="rounded-[24px] bg-white border-2 border-[#1F2937] shadow-[0_6px_0_#1F2937] p-8 flex flex-col items-start gap-4">
        <h1 className="text-[24px] font-extrabold text-[#1F2937] m-0">
          {EVENT_PAGE_COPY.detail.notFoundTitle}
        </h1>
        <p className="text-[14px] text-[#6B7280] m-0">
          {error || EVENT_PAGE_COPY.detail.notFoundDescription}
        </p>
        <Link
          href={APP_ROUTES.EVENTS}
          className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-[#F97316] text-[#1F2937] text-[14px] font-extrabold border-2 border-[#1F2937] no-underline"
        >
          {user?.role === 'eo'
            ? EVENT_PAGE_COPY.detail.backToMyEventsLabel
            : EVENT_PAGE_COPY.detail.backToEventsLabel}
        </Link>
      </div>
    );
  }

  const isOwnerOrAdmin =
    user?.role === 'admin' ||
    (Boolean(user?.id) && user?.id === event.profile_id);

  const backLabel =
    user?.role === 'eo'
      ? EVENT_PAGE_COPY.detail.backToMyEventsLabel
      : EVENT_PAGE_COPY.detail.backToEventsLabel;

  const quota = Math.max(0, Number(event.booth_quota || 0));
  const registered = Math.max(0, Number(event.registered_count || 0));
  const remaining = Math.max(0, quota - registered);
  const fillPercentage =
    quota > 0 ? Math.min(100, Math.round((registered / quota) * 100)) : 0;

  const windowInfo = getRegistrationWindowSummary(event);
  const statusTone =
    windowInfo.state === 'open'
      ? 'teal'
      : windowInfo.state === 'upcoming'
        ? 'neutral'
        : 'red';

  const boothsRemainingText = EVENT_PAGE_COPY.detail.boothsRemainingTemplate
    .replace('{remaining}', String(remaining))
    .replace('{total}', String(quota));

  const windowHelperText = (() => {
    if (windowInfo.state === 'open') {
      if (windowInfo.daysUntilClose === 0) {
        return EVENT_PAGE_COPY.detail.closesTodayLabel;
      }
      if (windowInfo.daysUntilClose != null) {
        return EVENT_PAGE_COPY.detail.closesInDaysTemplate.replace(
          '{days}',
          String(windowInfo.daysUntilClose)
        );
      }
      return EVENT_PAGE_COPY.status.registrationOpen;
    }
    if (windowInfo.state === 'upcoming') {
      return EVENT_PAGE_COPY.detail.opensOnTemplate.replace(
        '{date}',
        formatSingleShortDate(event.registration_start)
      );
    }
    return EVENT_PAGE_COPY.detail.closedNoticeLabel;
  })();

  const organizerName =
    event.organizer?.name || EVENT_PAGE_COPY.common.defaultOrganizerName;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <Link
          href={APP_ROUTES.EVENTS}
          className="inline-flex items-center gap-1.5 text-[13px] font-extrabold text-[#0F766E] hover:underline no-underline"
        >
          <span aria-hidden="true">&lsaquo;</span>
          <span>{backLabel}</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="rounded-[20px] border-2 border-[#1F2937] overflow-hidden shadow-[0_4px_0_#1F2937]">
            <EventBannerArtwork
              bannerUrl={event.banner}
              alt={event.event_name}
              variant="hero"
            />
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <EventStatusPill
                label={getThemeDisplayLabel(event.theme)}
                tone="orange"
              />
              <EventStatusPill label={windowInfo.label} tone={statusTone} />
            </div>

            <h1 className="text-[28px] md:text-[34px] font-extrabold text-[#1F2937] m-0 leading-tight">
              {event.event_name}
            </h1>

            {event.description && (
              <p className="text-[15px] text-[#4B5563] leading-relaxed m-0 whitespace-pre-line">
                {event.description}
              </p>
            )}
          </div>

          <section className="rounded-[20px] bg-white border-2 border-[#1F2937] shadow-[0_4px_0_#1F2937] p-6 flex flex-col gap-5">
            <h2 className="text-[17px] font-extrabold text-[#1F2937] m-0">
              {EVENT_PAGE_COPY.detail.detailsCardTitle}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-[#CCFBF1] flex items-center justify-center text-[#0F766E] shrink-0">
                  <MapPinIcon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[12px] font-semibold text-[#6B7280] m-0">
                    {EVENT_PAGE_COPY.detail.locationLabel}
                  </p>
                  <p className="text-[14px] font-extrabold text-[#1F2937] mt-0.5 mb-0">
                    {event.location}, {event.city}, {event.province}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-[#CCFBF1] flex items-center justify-center text-[#0F766E] shrink-0">
                  <CalendarIcon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[12px] font-semibold text-[#6B7280] m-0">
                    {EVENT_PAGE_COPY.detail.eventDatesLabel}
                  </p>
                  <p className="text-[14px] font-extrabold text-[#1F2937] mt-0.5 mb-0">
                    {formatEventDateRange(event.start_date, event.end_date)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-[#CCFBF1] flex items-center justify-center text-[#0F766E] shrink-0">
                  <ClipboardListIcon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[12px] font-semibold text-[#6B7280] m-0">
                    {EVENT_PAGE_COPY.detail.registrationWindowLabel}
                  </p>
                  <p className="text-[14px] font-extrabold text-[#1F2937] mt-0.5 mb-0">
                    {formatSingleShortDate(event.registration_start)}{' '}
                    {EVENT_PAGE_COPY.detail.registrationWindowConnector}{' '}
                    {formatSingleShortDate(event.registration_end)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-[#CCFBF1] flex items-center justify-center text-[#0F766E] shrink-0">
                  <TagIcon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[12px] font-semibold text-[#6B7280] m-0">
                    {EVENT_PAGE_COPY.detail.themeLabel}
                  </p>
                  <p className="text-[14px] font-extrabold text-[#1F2937] mt-0.5 mb-0">
                    {getThemeDisplayLabel(event.theme)}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>

        <aside className="lg:col-span-4 flex flex-col gap-5">
          <div className="rounded-[20px] bg-white border-2 border-[#1F2937] shadow-[0_4px_0_#1F2937] overflow-hidden">
            <div className="h-1.5 bg-[#F97316]" />

            <div className="p-6 flex flex-col gap-4">
              <div>
                <p className="text-[12px] font-semibold text-[#6B7280] m-0">
                  {EVENT_PAGE_COPY.detail.boothPriceLabel}
                </p>
                <p className="text-[28px] font-extrabold text-[#1F2937] mt-1 mb-0 leading-none">
                  {formatCurrencyIdr(event.booth_price)}
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="w-full h-2 rounded-full bg-[#E5E7EB] overflow-hidden">
                  <div
                    style={{ width: `${fillPercentage}%` }}
                    className="h-full rounded-full bg-[#0F766E]"
                  />
                </div>

                <p className="text-[13px] font-extrabold text-[#1F2937] m-0">
                  {boothsRemainingText}
                </p>
                <p className="text-[12px] text-[#6B7280] m-0">
                  {windowHelperText}
                </p>
              </div>

              {isOwnerOrAdmin ? (
                <Link
                  href={APP_ROUTES.EVENT_EDIT(event.id)}
                  className="w-full min-h-[46px] px-5 rounded-full bg-[#F97316] text-[#1F2937] text-[14px] font-extrabold border-2 border-[#1F2937] hover:bg-[#FB923C] no-underline inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <PencilIcon className="w-4 h-4" />
                  <span>{EVENT_PAGE_COPY.detail.editEventButtonLabel}</span>
                </Link>
              ) : existingRegistration ? (
                <div className="w-full min-h-[46px] px-5 rounded-full bg-[#CCFBF1] text-[#0F766E] text-[14px] font-extrabold border-2 border-[#0F766E] flex items-center justify-center text-center">
                  {existingRegistration.status === 'approved' ||
                  existingRegistration.status === 'paid'
                    ? EVENT_PAGE_COPY.detail.approvedApplicationLabel
                    : existingRegistration.status === 'rejected'
                      ? EVENT_PAGE_COPY.detail.rejectedApplicationLabel
                      : EVENT_PAGE_COPY.detail.alreadyAppliedLabel}
                </div>
              ) : user?.role === 'msme' && !msmeProfile ? (
                <Link
                  href={APP_ROUTES.BUSINESS_PROFILE}
                  className="w-full min-h-[46px] px-5 rounded-full bg-[#F97316] text-[#1F2937] text-[14px] font-extrabold border-2 border-[#1F2937] hover:bg-[#FB923C] no-underline inline-flex items-center justify-center text-center transition-colors"
                >
                  {EVENT_PAGE_COPY.detail.setupBusinessFirstLabel}
                </Link>
              ) : (
                <button
                  type="button"
                  disabled={
                    isApplying ||
                    windowInfo.state !== 'open' ||
                    remaining <= 0 ||
                    user?.role !== 'msme'
                  }
                  onClick={() => void handleApplyForBooth()}
                  className="w-full min-h-[46px] px-5 rounded-full bg-[#F97316] text-[#1F2937] text-[14px] font-extrabold border-2 border-[#1F2937] hover:bg-[#FB923C] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isApplying
                    ? EVENT_PAGE_COPY.detail.applyingButtonLabel
                    : EVENT_PAGE_COPY.detail.applyButtonLabel}
                </button>
              )}

              <p className="text-[11px] text-[#6B7280] leading-relaxed m-0">
                {EVENT_PAGE_COPY.detail.paymentTermsPrefix}{' '}
                <button
                  type="button"
                  onClick={() => setTermsModalOpen(true)}
                  className="text-[#0F766E] font-bold underline bg-transparent border-0 p-0 cursor-pointer"
                >
                  {EVENT_PAGE_COPY.detail.paymentTermsLinkLabel}
                </button>
              </p>
            </div>
          </div>

          <div className="rounded-[20px] bg-white border-2 border-[#1F2937] shadow-[0_4px_0_#1F2937] p-6 flex flex-col gap-4">
            <p className="text-[12px] font-semibold text-[#6B7280] m-0">
              {EVENT_PAGE_COPY.detail.organizedByLabel}
            </p>

            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#CCFBF1] border-2 border-[#1F2937] flex items-center justify-center shrink-0">
                <BrandLogo size={24} />
              </div>

              <div className="flex flex-col items-start gap-1">
                <p className="text-[15px] font-extrabold text-[#1F2937] m-0 leading-tight">
                  {organizerName}
                </p>
                <EventStatusPill
                  label={EVENT_PAGE_COPY.common.verifiedOrganizerBadge}
                  tone="teal"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOrganizerModalOpen(true)}
              className="w-full min-h-[42px] px-4 rounded-full bg-white text-[#0F766E] text-[13px] font-extrabold border-2 border-[#0F766E] hover:bg-[#CCFBF1]/40 cursor-pointer transition-colors"
            >
              {EVENT_PAGE_COPY.detail.viewOrganizerProfileLabel}
            </button>
          </div>
        </aside>
      </div>

      {organizerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F2937]/45">
          <div className="w-full max-w-md rounded-[24px] bg-white border-2 border-[#1F2937] shadow-[0_8px_0_#1F2937] p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[20px] font-extrabold text-[#1F2937] m-0">
                {EVENT_PAGE_COPY.detail.organizerModalTitle}
              </h2>
              <EventStatusPill
                label={EVENT_PAGE_COPY.common.verifiedOrganizerBadge}
                tone="teal"
              />
            </div>

            <div className="flex items-center gap-3.5 pt-1">
              <div className="w-14 h-14 rounded-full bg-[#CCFBF1] border-2 border-[#1F2937] flex items-center justify-center shrink-0">
                <BrandLogo size={30} />
              </div>
              <div>
                <p className="text-[18px] font-extrabold text-[#1F2937] m-0">
                  {organizerName}
                </p>
                <p className="text-[13px] text-[#6B7280] mt-1 mb-0">
                  {EVENT_PAGE_COPY.detail.organizerPhoneLabel}:{' '}
                  <span className="font-bold text-[#1F2937]">
                    {event.organizer?.phone ||
                      EVENT_PAGE_COPY.detail.organizerNoPhoneLabel}
                  </span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOrganizerModalOpen(false)}
              className="mt-2 w-full min-h-[44px] rounded-full bg-[#F97316] text-[#1F2937] text-[14px] font-extrabold border-2 border-[#1F2937] hover:bg-[#FB923C] cursor-pointer"
            >
              {EVENT_PAGE_COPY.detail.closeModalLabel}
            </button>
          </div>
        </div>
      )}

      {termsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F2937]/45">
          <div className="w-full max-w-lg rounded-[24px] bg-white border-2 border-[#1F2937] shadow-[0_8px_0_#1F2937] p-6 flex flex-col gap-4">
            <h2 className="text-[20px] font-extrabold text-[#1F2937] m-0">
              {EVENT_PAGE_COPY.detail.termsModal.title}
            </h2>
            <p className="text-[14px] text-[#4B5563] m-0 leading-relaxed">
              {EVENT_PAGE_COPY.detail.termsModal.summary}
            </p>
            <ul className="pl-5 m-0 flex flex-col gap-2 text-[13px] text-[#374151]">
              {EVENT_PAGE_COPY.detail.termsModal.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setTermsModalOpen(false)}
              className="mt-2 w-full min-h-[44px] rounded-full bg-[#F97316] text-[#1F2937] text-[14px] font-extrabold border-2 border-[#1F2937] hover:bg-[#FB923C] cursor-pointer"
            >
              {EVENT_PAGE_COPY.detail.termsModal.acknowledgeLabel}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}