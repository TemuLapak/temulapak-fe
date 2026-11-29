import { ReactNode } from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  accent?: 'teal' | 'orange';
  icon: ReactNode;
}

export function StatCard({
  title,
  value,
  subtitle,
  accent = 'teal',
  icon,
}: StatCardProps) {
  const topBarClass = accent === 'orange' ? 'bg-[#F97316]' : 'bg-[#0F766E]';
  const iconBadgeClass =
    accent === 'orange'
      ? 'bg-[#FFEDD5] text-[#C2410C]'
      : 'bg-[#CCFBF1] text-[#0F766E]';

  return (
    <div className="rounded-[20px] bg-white border-2 border-[#1F2937] shadow-[0_4px_0_#1F2937] overflow-hidden flex flex-col">
      <div className={`h-1.5 w-full ${topBarClass}`} />
      <div className="p-5 flex flex-col gap-3">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center ${iconBadgeClass}`}
        >
          {icon}
        </div>
        <div>
          <p className="text-[26px] leading-tight font-extrabold text-[#1F2937] m-0">
            {value}
          </p>
          <p className="text-[13px] font-bold text-[#1F2937] mt-1 mb-0">
            {title}
          </p>
          <p className="text-[12px] text-[#6B7280] mt-0.5 mb-0">{subtitle}</p>
        </div>
      </div>
    </div>
  );
}