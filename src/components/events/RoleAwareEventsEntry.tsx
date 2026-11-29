'use client';

import { BrowseEventsView } from '@/components/events/BrowseEventsView';
import { MyEventsView } from '@/components/events/MyEventsView';
import { useAuth } from '@/context/AuthContext';

export function RoleAwareEventsEntry() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="h-80 rounded-[24px] bg-white border-2 border-[#1F2937] animate-pulse" />
    );
  }

  if (user?.role === 'eo') {
    return <MyEventsView />;
  }

  return <BrowseEventsView />;
}