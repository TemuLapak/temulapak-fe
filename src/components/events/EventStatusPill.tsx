export type EventPillTone = 'teal' | 'orange' | 'red' | 'neutral';

interface EventStatusPillProps {
  label: string;
  tone?: EventPillTone;
}

const PILL_STYLES: Record<EventPillTone, string> = {
  teal: 'bg-[#CCFBF1] text-[#0F766E]',
  orange: 'bg-[#FFEDD5] text-[#C2410C]',
  red: 'bg-[#FEE2E2] text-[#B91C1C]',
  neutral: 'bg-[#E5E7EB] text-[#374151]',
};

export function EventStatusPill({
  label,
  tone = 'teal',
}: EventStatusPillProps) {
  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-extrabold tracking-wide whitespace-nowrap ${PILL_STYLES[tone]}`}
    >
      {label}
    </span>
  );
}