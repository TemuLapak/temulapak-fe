import Link from 'next/link';
import { ReactNode } from 'react';

interface DashboardCardProps {
  title: string;
  rightText?: string;
  actionHref?: string;
  actionLabel?: string;
  children: ReactNode;
  className?: string;
}

export function DashboardCard({
  title,
  rightText,
  actionHref,
  actionLabel,
  children,
  className = '',
}: DashboardCardProps) {
  return (
    <section
      className={`rounded-[24px] bg-white border-2 border-[#1F2937] shadow-[0_4px_0_#1F2937] p-6 flex flex-col gap-4 ${className}`}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[17px] font-extrabold text-[#1F2937] m-0">
          {title}
        </h2>

        {rightText && (
          <span className="text-[12px] font-bold text-[#0F766E]">
            {rightText}
          </span>
        )}

        {actionHref && actionLabel && (
          <Link
            href={actionHref}
            className="text-[13px] font-bold text-[#0F766E] hover:underline no-underline"
          >
            {actionLabel}
          </Link>
        )}
      </div>

      {children}
    </section>
  );
}