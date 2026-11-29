import { ActivityFeedItem } from '@/types/dashboard';

interface ActivityFeedListProps {
  items: ActivityFeedItem[];
  emptyMessage: string;
}

export function ActivityFeedList({
  items,
  emptyMessage,
}: ActivityFeedListProps) {
  if (items.length === 0) {
    return <p className="text-[13px] text-[#6B7280] m-0">{emptyMessage}</p>;
  }

  return (
    <ul className="list-none m-0 p-0 divide-y divide-[#F3F4F6]">
      {items.map((item) => (
        <li key={item.id} className="py-3 first:pt-0 last:pb-0 flex gap-3">
          <span
            className={`mt-1.5 w-2.5 h-2.5 rounded-full shrink-0 ${
              item.tone === 'orange' ? 'bg-[#F97316]' : 'bg-[#0F766E]'
            }`}
          />
          <div className="min-w-0">
            <p className="text-[13px] font-bold text-[#1F2937] m-0 leading-snug">
              {item.title}
            </p>
            <p className="text-[11px] text-[#6B7280] mt-0.5 mb-0">
              {item.timestamp}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}