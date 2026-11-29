type BadgeTone = 'teal' | 'orange' | 'red' | 'neutral';

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  teal: 'bg-[#DCFCE7] text-[#15803D]',
  orange: 'bg-[#FFEDD5] text-[#C2410C]',
  red: 'bg-[#FEE2E2] text-[#B91C1C]',
  neutral: 'bg-[#F3F4F6] text-[#4B5563]',
};

export function resolveStatusTone(status: string): BadgeTone {
  const normalized = status.toLowerCase();
  if (
    normalized === 'approved' ||
    normalized === 'paid' ||
    normalized === 'eo'
  ) {
    return 'teal';
  }
  if (
    normalized === 'pending' ||
    normalized === 'msme' ||
    normalized === 'awaiting review' ||
    normalized === 'closing soon'
  ) {
    return 'orange';
  }
  if (
    normalized === 'rejected' ||
    normalized === 'failed' ||
    normalized === 'refunded' ||
    normalized === 'unpaid'
  ) {
    return 'red';
  }
  return 'neutral';
}

export function StatusBadge({ label, tone }: StatusBadgeProps) {
  const resolved = tone ?? resolveStatusTone(label);
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-extrabold tracking-wide whitespace-nowrap ${TONE_CLASSES[resolved]}`}
    >
      {label}
    </span>
  );
}