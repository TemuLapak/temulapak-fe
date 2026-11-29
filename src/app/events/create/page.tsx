import type { Metadata } from 'next';
import { EventFormView } from '@/components/events/EventFormView';
import { EVENT_PAGE_COPY } from '@/constants/event';

export const metadata: Metadata = {
  title: `${EVENT_PAGE_COPY.form.createTitleLeading} ${EVENT_PAGE_COPY.form.createTitleHighlight} | TemuLapak`,
  description: EVENT_PAGE_COPY.form.createSubtitle,
};

export default function CreateEventPage() {
  return <EventFormView mode="create" />;
}