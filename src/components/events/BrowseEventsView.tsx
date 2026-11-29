'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { EventBannerArtwork } from '@/components/events/EventBannerArtwork';
import { EventStatusPill } from '@/components/events/EventStatusPill';
import {
  EVENT_PAGE_COPY,
  EVENT_THEME_OPTIONS,
} from '@/constants/event';
import { APP_ROUTES } from '@/constants/routes';
import {
  fetchAllEvents,
  fetchEventRecommendations,
  formatCurrencyIdr,
  formatEventDateRange,
  getRegistrationWindowSummary,
  getThemeDisplayLabel,
} from '@/services/event/eventService';
import {
  EventItem,
  EventRecommendation,
  EventTheme,
} from '@/types/event';

export function BrowseEventsView() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTheme, setSelectedTheme] = useState<EventTheme | ''>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<
    EventRecommendation[] | null
  >(null);
  const [isLoadingRecommendations, setIsLoadingRecommendations] =
    useState(false);
  const [recommendationError, setRecommendationError] = useState<string | null>(
    null
  );
  const [showRecommendations, setShowRecommendations] = useState(false);

  const loadEvents = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchAllEvents();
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
    const query = searchQuery.trim().toLowerCase();
    return events.filter((ev) => {
      if (selectedTheme && ev.theme !== selectedTheme) return false;
      if (!query) return true;
      return (
        ev.event_name.toLowerCase().includes(query) ||
        ev.city.toLowerCase().includes(query) ||
        ev.province.toLowerCase().includes(query) ||
        ev.location.toLowerCase().includes(query)
      );
    });
  }, [events, searchQuery, selectedTheme]);

  const recommendedEvents = useMemo(
    () =>
      (recommendations ?? []).flatMap((recommendation) => {
        const event = events.find(
          (item) => String(item.id) === String(recommendation.event_id)
        );
        return event ? [{ event, recommendation }] : [];
      }),
    [events, recommendations]
  );

  const displayedEvents = useMemo(
    () =>
      showRecommendations
        ? recommendedEvents
        : filteredEvents.map((event) => ({ event, recommendation: null })),
    [filteredEvents, recommendedEvents, showRecommendations]
  );

  const handleRecommendationsClick = useCallback(async () => {
    if (showRecommendations) {
      setShowRecommendations(false);
      return;
    }

    if (recommendations !== null) {
      setShowRecommendations(true);
      return;
    }

    setIsLoadingRecommendations(true);
    setRecommendationError(null);
    try {
      const data = await fetchEventRecommendations();
      setRecommendations(data);
      setShowRecommendations(true);
    } catch (err) {
      setRecommendationError(
        err instanceof Error
          ? err.message
          : EVENT_PAGE_COPY.browseEvents.recommendationsErrorTitle
      );
    } finally {
      setIsLoadingRecommendations(false);
    }
  }, [recommendations, showRecommendations]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-[28px] md:text-[34px] font-extrabold text-[#1F2937] m-0 leading-tight">
          {EVENT_PAGE_COPY.browseEvents.titleLeading}{' '}
          <span className="text-[#0F766E]">
            {EVENT_PAGE_COPY.browseEvents.titleHighlight}
          </span>
        </h1>
        <p className="text-[14px] text-[#6B7280] mt-1 mb-0">
          {EVENT_PAGE_COPY.browseEvents.subtitle}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={EVENT_PAGE_COPY.browseEvents.searchPlaceholder}
          aria-label={EVENT_PAGE_COPY.browseEvents.searchPlaceholder}
          className="flex-1 min-h-[44px] px-4 rounded-xl bg-white border-2 border-[#1F2937] text-[14px] text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
        />

        <select
          value={selectedTheme}
          onChange={(e) => setSelectedTheme(e.target.value as EventTheme | '')}
          aria-label={EVENT_PAGE_COPY.browseEvents.allThemesLabel}
          className="sm:w-56 min-h-[44px] px-4 rounded-xl bg-white border-2 border-[#1F2937] text-[14px] font-bold text-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
        >
          <option value="">{EVENT_PAGE_COPY.browseEvents.allThemesLabel}</option>
          {EVENT_THEME_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => void handleRecommendationsClick()}
          disabled={isLoadingRecommendations}
          aria-pressed={showRecommendations}
          className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-xl border-2 border-[#1F2937] bg-[var(--tl-orange)] px-5 text-[14px] font-extrabold text-[#1F2937] transition-colors hover:bg-[var(--tl-orange-hover)] focus:outline-none focus:ring-2 focus:ring-[#0F766E] disabled:cursor-wait disabled:opacity-70"
        >
          {isLoadingRecommendations
            ? EVENT_PAGE_COPY.browseEvents.recommendationsLoadingLabel
            : showRecommendations
              ? EVENT_PAGE_COPY.browseEvents.showAllEventsButtonLabel
              : EVENT_PAGE_COPY.browseEvents.recommendationsButtonLabel}
        </button>
      </div>

      {recommendationError && (
        <div
          role="alert"
          className="rounded-xl border-2 border-[#1F2937] bg-white px-4 py-3 text-[14px] text-[#991B1B]"
        >
          <strong>{EVENT_PAGE_COPY.browseEvents.recommendationsErrorTitle}:</strong>{' '}
          {recommendationError}
        </div>
      )}

      {showRecommendations && (
        <p className="m-0 text-[14px] text-[#6B7280]">
          {EVENT_PAGE_COPY.browseEvents.recommendationsIntro}
        </p>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-80 rounded-[22px] bg-white border-2 border-[#1F2937] animate-pulse"
            />
          ))}
        </div>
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
      ) : displayedEvents.length === 0 ? (
        <div className="rounded-[24px] bg-white border-2 border-[#1F2937] shadow-[0_6px_0_#1F2937] p-12 text-center flex flex-col items-center gap-2">
          <h2 className="text-[18px] font-extrabold text-[#1F2937] m-0">
            {showRecommendations
              ? EVENT_PAGE_COPY.browseEvents.recommendationsEmptyTitle
              : EVENT_PAGE_COPY.browseEvents.emptyTitle}
          </h2>
          <p className="text-[14px] text-[#6B7280] max-w-md m-0">
            {showRecommendations
              ? EVENT_PAGE_COPY.browseEvents.recommendationsEmptyDescription
              : EVENT_PAGE_COPY.browseEvents.emptyDescription}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {displayedEvents.map(({ event: ev, recommendation }) => {
            const quota = Math.max(0, Number(ev.booth_quota || 0));
            const registered = Math.max(0, Number(ev.registered_count || 0));
            const remaining = Math.max(0, quota - registered);
            const fillRatio =
              quota > 0 ? Math.min(100, Math.round((registered / quota) * 100)) : 0;

            const windowInfo = getRegistrationWindowSummary(ev);
            const statusTone =
              windowInfo.state === 'open'
                ? 'teal'
                : windowInfo.state === 'upcoming'
                  ? 'neutral'
                  : 'red';

            return (
              <article
                key={ev.id}
                className="rounded-[22px] bg-white border-2 border-[#1F2937] shadow-[0_6px_0_#1F2937] overflow-hidden flex flex-col"
              >
                <div className="border-b-2 border-[#1F2937]">
                  <EventBannerArtwork
                    bannerUrl={ev.banner}
                    alt={ev.event_name}
                    variant="preview"
                  />
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="flex flex-col gap-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <EventStatusPill
                        label={getThemeDisplayLabel(ev.theme)}
                        tone="orange"
                      />
                      {recommendation && (
                        <EventStatusPill
                          label={`${EVENT_PAGE_COPY.browseEvents.recommendationRankPrefix}${recommendation.ranking}`}
                          tone="teal"
                        />
                      )}
                      <EventStatusPill
                        label={windowInfo.label}
                        tone={statusTone}
                      />
                    </div>

                    <h2 className="text-[18px] font-extrabold text-[#1F2937] m-0 leading-snug">
                      {ev.event_name}
                    </h2>

                    <p className="text-[13px] text-[#6B7280] m-0">
                      {ev.city}, {ev.province}
                    </p>

                    <p className="text-[13px] font-semibold text-[#374151] m-0">
                      {formatEventDateRange(ev.start_date, ev.end_date)}
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 pt-2 border-t border-[#F3F4F6]">
                    <div className="flex items-center gap-2.5">
                      <div className="flex-1 h-2 rounded-full bg-[#E5E7EB] overflow-hidden">
                        <div
                          style={{ width: `${fillRatio}%` }}
                          className="h-full rounded-full bg-[#0F766E]"
                        />
                      </div>
                      <span className="text-[12px] font-extrabold text-[#1F2937] whitespace-nowrap">
                        {remaining} {EVENT_PAGE_COPY.common.boothsLeftSuffix}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-baseline gap-1">
                        <span className="text-[15px] font-extrabold text-[#1F2937]">
                          {formatCurrencyIdr(ev.booth_price)}
                        </span>
                        <span className="text-[11px] text-[#6B7280]">
                          {EVENT_PAGE_COPY.common.perBoothSuffix}
                        </span>
                      </div>

                      <Link
                        href={APP_ROUTES.EVENT_DETAIL(ev.id)}
                        className="inline-flex items-center justify-center min-h-[38px] px-4 rounded-full bg-[#F97316] text-[#1F2937] text-[13px] font-extrabold border-2 border-[#1F2937] hover:bg-[#FB923C] no-underline transition-colors"
                      >
                        {EVENT_PAGE_COPY.browseEvents.viewDetailsLabel}
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}