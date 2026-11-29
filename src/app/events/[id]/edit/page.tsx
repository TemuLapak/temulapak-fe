'use client';

import { useParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { EventFormView } from '@/components/events/EventFormView';
import { EVENT_PAGE_COPY } from '@/constants/event';
import { fetchEventById } from '@/services/event/eventService';
import { EventItem } from '@/types/event';

export default function EditEventPage() {
  const params = useParams<{ id: string }>();
  const eventId = params?.id ?? '';

  const [event, setEvent] = useState<EventItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadEvent = useCallback(async () => {
    if (!eventId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchEventById(eventId);
      setEvent(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : EVENT_PAGE_COPY.detail.notFoundTitle
      );
    } finally {
      setIsLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    void loadEvent();
  }, [loadEvent]);

  if (isLoading) {
    return (
      <div className="h-96 rounded-[24px] bg-white border-2 border-[#1F2937] animate-pulse" />
    );
  }

  if (error || !event) {
    return (
      <div className="rounded-[24px] bg-white border-2 border-[#1F2937] p-8 flex flex-col items-start gap-4">
        <h1 className="text-[22px] font-extrabold text-[#991B1B] m-0">
          {EVENT_PAGE_COPY.detail.notFoundTitle}
        </h1>
        <p className="text-[14px] text-[#4B5563] m-0">
          {error || EVENT_PAGE_COPY.detail.notFoundDescription}
        </p>
        <button
          type="button"
          onClick={() => void loadEvent()}
          className="min-h-[44px] px-6 rounded-full bg-[#F97316] text-[#1F2937] text-[14px] font-extrabold border-2 border-[#1F2937] hover:bg-[#FB923C] cursor-pointer"
        >
          {EVENT_PAGE_COPY.common.retryButton}
        </button>
      </div>
    );
  }

  return <EventFormView mode="edit" initialEvent={event} />;
}