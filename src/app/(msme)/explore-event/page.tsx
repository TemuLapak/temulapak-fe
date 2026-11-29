import type { Metadata } from 'next';
import { RoleAwareEventsEntry } from '@/components/events/RoleAwareEventsEntry';
import { EVENT_PAGE_COPY } from '@/constants/event';

export const metadata: Metadata = {
  title: `${EVENT_PAGE_COPY.browseEvents.titleLeading} ${EVENT_PAGE_COPY.browseEvents.titleHighlight} | TemuLapak`,
  description: EVENT_PAGE_COPY.browseEvents.subtitle,
};

export default function ExploreEventPage() {
  return <RoleAwareEventsEntry />;
}