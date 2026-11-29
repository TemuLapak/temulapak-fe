'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ActivityFeedList } from '@/components/dashboard/ActivityFeedList';
import { DashboardCard } from '@/components/dashboard/DashboardCard';
import { StatCard } from '@/components/dashboard/StatCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { WorkspaceNavIcon } from '@/components/ui/WorkspaceIcons';
import {
  CATEGORY_LABELS,
  DASHBOARD_COPY,
  DASHBOARD_ROUTES,
} from '@/constants/dashboard';
import { useAlert } from '@/context/AlertContext';
import {
  formatCompactIdr,
  formatCurrencyIdr,
  formatDateRange,
  updateBoothRegistrationStatus,
} from '@/services/dashboard/dashboardService';
import { EoDashboardData } from '@/types/dashboard';

interface EoDashboardViewProps {
  firstName: string;
  data: EoDashboardData;
  onRefresh: () => Promise<void>;
}

export function EoDashboardView({
  firstName,
  data,
  onRefresh,
}: EoDashboardViewProps) {
  const alert = useAlert();
  const [busyRegId, setBusyRegId] = useState<string | null>(null);

  const openEventsCount = data.eventProgress.filter(
    (item) => item.statusTone !== 'neutral'
  ).length;
  const pendingApplications = data.registrations.filter(
    (reg) => reg.status === 'pending'
  );
  const totalQuota = data.events.reduce(
    (sum, ev) => sum + Number(ev.booth_quota || 0),
    0
  );
  const totalFilled = data.eventProgress.reduce(
    (sum, item) => sum + item.approvedCount,
    0
  );
  const fillPercent =
    totalQuota > 0 ? Math.round((totalFilled / totalQuota) * 100) : 0;

  const paidTotal = data.payments
    .filter((p) => p.status === 'paid')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const pendingTotal = data.payments
    .filter((p) => p.status === 'pending')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const refundedTotal = data.payments
    .filter(
      (p) =>
        p.status === 'refunded' ||
        p.status === 'expired' ||
        p.status === 'failed'
    )
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const paymentGrandTotal = Math.max(1, paidTotal + pendingTotal + refundedTotal);
  const paidStroke = Math.round((paidTotal / paymentGrandTotal) * 251);
  const pendingStroke = Math.round((pendingTotal / paymentGrandTotal) * 251);

  const maxWeeklyCount = Math.max(
    1,
    ...data.weeklyRegistrations.map((w) => w.count)
  );

  async function handleApplicationDecision(
    registrationId: string,
    status: 'approved' | 'rejected'
  ) {
    setBusyRegId(registrationId);
    try {
      await updateBoothRegistrationStatus(registrationId, status);
      alert.success(DASHBOARD_COPY.eo.applicationUpdatedSuccess);
      await onRefresh();
    } catch (err) {
      alert.error(
        err instanceof Error ? err.message : DASHBOARD_COPY.common.loadErrorTitle
      );
    } finally {
      setBusyRegId(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] md:text-[32px] font-extrabold text-[#1F2937] m-0">
            {DASHBOARD_COPY.eo.welcomePrefix}{' '}
            <span className="text-[#0F766E]">{firstName}</span>
          </h1>
          <p className="text-[14px] text-[#6B7280] mt-1 mb-0">
            {DASHBOARD_COPY.eo.subtitle}
          </p>
        </div>

        <Link
          href={DASHBOARD_ROUTES.CREATE_EVENT}
          className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-[#F97316] text-[#1F2937] text-[14px] font-extrabold border-2 border-[#1F2937] shadow-[0_3px_0_#1F2937] hover:bg-[#FB923C] no-underline transition-colors self-start sm:self-auto"
        >
          {DASHBOARD_COPY.eo.createEventButton}
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title={DASHBOARD_COPY.eo.stats.activeEventsTitle}
          value={data.events.length}
          subtitle={`${openEventsCount} open for registration`}
          accent="teal"
          icon={<WorkspaceNavIcon name="events" />}
        />
        <StatCard
          title={DASHBOARD_COPY.eo.stats.pendingApplicationsTitle}
          value={pendingApplications.length}
          subtitle={DASHBOARD_COPY.eo.stats.pendingApplicationsSub}
          accent="orange"
          icon={<WorkspaceNavIcon name="registrations" />}
        />
        <StatCard
          title={DASHBOARD_COPY.eo.stats.boothsFilledTitle}
          value={`${totalFilled} of ${totalQuota}`}
          subtitle={`${fillPercent}% of total capacity`}
          accent="teal"
          icon={<WorkspaceNavIcon name="business" />}
        />
        <StatCard
          title={DASHBOARD_COPY.eo.stats.revenueTitle}
          value={formatCompactIdr(paidTotal)}
          subtitle={DASHBOARD_COPY.eo.stats.revenueSub}
          accent="teal"
          icon={<WorkspaceNavIcon name="payments" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <DashboardCard
          title={DASHBOARD_COPY.eo.registrationsChartTitle}
          rightText={DASHBOARD_COPY.eo.registrationsChartRange}
          className="lg:col-span-7"
        >
          <div className="flex items-center gap-4 text-[12px] font-bold text-[#4B5563]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#0F766E]" />
              {DASHBOARD_COPY.eo.registrationsSeriesLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#F97316]" />
              {DASHBOARD_COPY.eo.latestWeekLabel}
            </span>
          </div>

          <div className="h-[175px] pt-4 flex items-end gap-3 border-b border-[#E5E7EB] pb-2">
            {data.weeklyRegistrations.map((week) => {
              const barHeight = Math.max(
                14,
                Math.round((week.count / maxWeeklyCount) * 130)
              );
              return (
                <div
                  key={week.label}
                  className="flex-1 flex flex-col items-center gap-2"
                >
                  <span className="text-[11px] font-extrabold text-[#1F2937]">
                    {week.count}
                  </span>
                  <div
                    style={{ height: `${barHeight}px` }}
                    className={`w-full max-w-[34px] rounded-t-lg transition-all ${
                      week.isLatest ? 'bg-[#F97316]' : 'bg-[#0F766E]'
                    }`}
                  />
                  <span className="text-[11px] font-bold text-[#6B7280]">
                    {week.label}
                  </span>
                </div>
              );
            })}
          </div>
        </DashboardCard>

        <DashboardCard
          title={DASHBOARD_COPY.eo.transactionSummaryTitle}
          actionHref={DASHBOARD_ROUTES.PAYMENTS}
          actionLabel={DASHBOARD_COPY.eo.transactionsLink}
          className="lg:col-span-5"
        >
          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-5 my-auto">
            <svg
              viewBox="0 0 100 100"
              className="w-28 h-28 shrink-0 -rotate-90"
              aria-hidden="true"
            >
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="#E5E7EB"
                strokeWidth="14"
              />
              {paidTotal > 0 && (
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="#0F766E"
                  strokeWidth="14"
                  strokeDasharray={`${paidStroke} 251`}
                />
              )}
              {pendingTotal > 0 && (
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="#F97316"
                  strokeWidth="14"
                  strokeDasharray={`${pendingStroke} 251`}
                  strokeDashoffset={-paidStroke}
                />
              )}
            </svg>

            <div className="flex-1 w-full flex flex-col gap-3 text-[12px]">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-bold text-[#1F2937]">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#0F766E]" />
                  {DASHBOARD_COPY.eo.paidLabel}
                </span>
                <span className="font-extrabold text-[#1F2937]">
                  {formatCurrencyIdr(paidTotal)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-bold text-[#1F2937]">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#F97316]" />
                  {DASHBOARD_COPY.eo.pendingLabel}
                </span>
                <span className="font-extrabold text-[#1F2937]">
                  {formatCurrencyIdr(pendingTotal)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-bold text-[#6B7280]">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#9CA3AF]" />
                  {DASHBOARD_COPY.eo.refundedLabel}
                </span>
                <span className="font-bold text-[#6B7280]">
                  {formatCurrencyIdr(refundedTotal)}
                </span>
              </div>
            </div>
          </div>
        </DashboardCard>
      </div>

      <DashboardCard
        title={DASHBOARD_COPY.eo.myActiveEventsTitle}
        actionHref={DASHBOARD_ROUTES.EVENTS}
        actionLabel={DASHBOARD_COPY.eo.manageEventsLink}
      >
        {data.eventProgress.length === 0 ? (
          <p className="text-[13px] text-[#6B7280] m-0">
            {DASHBOARD_COPY.eo.noEventsEmpty}
          </p>
        ) : (
          <div className="flex flex-col divide-y divide-[#F3F4F6]">
            {data.eventProgress.map(
              ({ event, approvedCount, statusLabel, statusTone }) => {
                const ratio =
                  event.booth_quota > 0
                    ? Math.min(
                        100,
                        Math.round((approvedCount / event.booth_quota) * 100)
                      )
                    : 0;

                return (
                  <div
                    key={event.id}
                    className="py-4 first:pt-0 last:pb-0 flex flex-col gap-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[15px] font-extrabold text-[#1F2937] m-0">
                          {event.event_name}
                        </p>
                        <p className="text-[12px] text-[#6B7280] mt-0.5 mb-0">
                          {event.city},{' '}
                          {formatDateRange(event.start_date, event.end_date)}
                        </p>
                      </div>
                      <StatusBadge label={statusLabel} tone={statusTone} />
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2.5 rounded-full bg-[#E5E7EB] overflow-hidden">
                        <div
                          style={{ width: `${ratio}%` }}
                          className="h-full rounded-full bg-[#0F766E] transition-all"
                        />
                      </div>
                      <span className="text-[12px] font-bold text-[#4B5563] whitespace-nowrap">
                        {approvedCount} of {event.booth_quota} booths
                      </span>
                    </div>
                  </div>
                );
              }
            )}
          </div>
        )}
      </DashboardCard>

      <DashboardCard
        title={DASHBOARD_COPY.eo.pendingApplicationsTitle}
        actionHref={DASHBOARD_ROUTES.MY_REGISTRATIONS}
        actionLabel={DASHBOARD_COPY.eo.allApplicantsLink}
      >
        {pendingApplications.length === 0 ? (
          <p className="text-[13px] text-[#6B7280] m-0">
            {DASHBOARD_COPY.eo.noPendingApplicationsEmpty}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E7EB] text-[11px] font-bold text-[#6B7280]">
                  <th className="pb-2.5 pr-4">
                    {DASHBOARD_COPY.eo.tableHeaders.business}
                  </th>
                  <th className="pb-2.5 pr-4">
                    {DASHBOARD_COPY.eo.tableHeaders.category}
                  </th>
                  <th className="pb-2.5 pr-4">
                    {DASHBOARD_COPY.eo.tableHeaders.event}
                  </th>
                  <th className="pb-2.5 text-right">
                    {DASHBOARD_COPY.eo.tableHeaders.actions}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4F6] text-[13px]">
                {pendingApplications.slice(0, 6).map((reg) => {
                  const businessName =
                    reg.msme?.msme_name ||
                    `MSME #${reg.msme_id.slice(0, 6).toUpperCase()}`;
                  const categoryLabel = reg.msme?.category
                    ? CATEGORY_LABELS[reg.msme.category]
                    : 'General';

                  return (
                    <tr key={reg.id}>
                      <td className="py-3 pr-4 font-extrabold text-[#1F2937]">
                        {businessName}
                      </td>
                      <td className="py-3 pr-4 text-[#4B5563]">
                        {categoryLabel}
                      </td>
                      <td className="py-3 pr-4 text-[#4B5563]">
                        {reg.event?.event_name || 'Event Booth'}
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            disabled={busyRegId === reg.id}
                            onClick={() =>
                              void handleApplicationDecision(reg.id, 'approved')
                            }
                            className="px-4 py-1.5 rounded-full text-[12px] font-extrabold bg-[#F97316] text-[#1F2937] border border-[#1F2937] hover:bg-[#FB923C] cursor-pointer disabled:opacity-50"
                          >
                            {DASHBOARD_COPY.eo.approveButton}
                          </button>
                          <button
                            type="button"
                            disabled={busyRegId === reg.id}
                            onClick={() =>
                              void handleApplicationDecision(reg.id, 'rejected')
                            }
                            className="px-4 py-1.5 rounded-full text-[12px] font-bold bg-white text-[#1F2937] border border-[#1F2937] hover:bg-[#F3F4F6] cursor-pointer disabled:opacity-50"
                          >
                            {DASHBOARD_COPY.eo.rejectButton}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </DashboardCard>

      <DashboardCard title={DASHBOARD_COPY.eo.recentActivitiesTitle}>
        <ActivityFeedList
          items={data.activities}
          emptyMessage={DASHBOARD_COPY.common.emptyActivity}
        />
      </DashboardCard>
    </div>
  );
}