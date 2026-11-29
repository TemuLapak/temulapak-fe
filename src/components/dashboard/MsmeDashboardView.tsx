'use client';

import Link from 'next/link';
import { ActivityFeedList } from '@/components/dashboard/ActivityFeedList';
import { DashboardCard } from '@/components/dashboard/DashboardCard';
import { StatCard } from '@/components/dashboard/StatCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { WorkspaceNavIcon } from '@/components/ui/WorkspaceIcons';
import {
  DASHBOARD_COPY,
  DASHBOARD_ROUTES,
  THEME_LABELS,
} from '@/constants/dashboard';
import {
  formatCurrencyIdr,
  formatDateRange,
} from '@/services/dashboard/dashboardService';
import { MsmeDashboardData } from '@/types/dashboard';

interface MsmeDashboardViewProps {
  firstName: string;
  data: MsmeDashboardData;
}

const CARD_BANNER_CLASSES = {
  teal: 'bg-[#0F766E]',
  orange: 'bg-[#F97316]',
  peach: 'bg-[#FDBA74]',
} as const;

export function MsmeDashboardView({
  firstName,
  data,
}: MsmeDashboardViewProps) {
  const awaitingApprovalCount = data.registrations.filter(
    (r) => r.status === 'pending'
  ).length;

  const paymentDueCount = data.registrations.filter(
    (r) =>
      r.status === 'approved' &&
      (!r.latestPayment || r.latestPayment.status === 'pending')
  ).length;

  const completedEventsCount = data.registrations.filter(
    (r) =>
      (r.status === 'approved' || r.status === 'paid') &&
      r.resolvedEvent &&
      new Date(r.resolvedEvent.end_date).getTime() < Date.now()
  ).length;

  const summarySentence = !data.msme
    ? DASHBOARD_COPY.msme.setupBusinessPrompt
    : `${awaitingApprovalCount} application${
        awaitingApprovalCount === 1 ? ' is' : 's are'
      } waiting for organizer approval, and ${paymentDueCount} booth payment${
        paymentDueCount === 1 ? ' is' : 's are'
      } due soon.`;

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-[24px] bg-white border-2 border-[#1F2937] shadow-[0_4px_0_#1F2937] p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-[#FFF7ED] border-2 border-[#1F2937] flex items-center justify-center shrink-0 text-[#0F766E]">
          <WorkspaceNavIcon name="business" className="w-8 h-8" />
        </div>

        <div className="flex-1 min-w-0">
          <h1 className="text-[26px] md:text-[30px] font-extrabold text-[#1F2937] m-0">
            {DASHBOARD_COPY.msme.welcomePrefix}{' '}
            <span className="text-[#0F766E]">{firstName}</span>
          </h1>
          <p className="text-[14px] text-[#4B5563] mt-1 mb-0">
            {summarySentence}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Link
              href={DASHBOARD_ROUTES.EXPLORE_EVENTS}
              className="inline-flex items-center justify-center min-h-[40px] px-5 rounded-full bg-[#F97316] text-[#1F2937] text-[13px] font-extrabold border-2 border-[#1F2937] hover:bg-[#FB923C] no-underline transition-colors"
            >
              {DASHBOARD_COPY.msme.browseEventsButton}
            </Link>

            {data.msme ? (
              <Link
                href={DASHBOARD_ROUTES.MY_REGISTRATIONS}
                className="inline-flex items-center justify-center min-h-[40px] px-5 rounded-full bg-white text-[#1F2937] text-[13px] font-extrabold border-2 border-[#1F2937] hover:bg-[#FFFBF2] no-underline transition-colors"
              >
                {DASHBOARD_COPY.msme.viewRegistrationsButton}
              </Link>
            ) : (
              <Link
                href={DASHBOARD_ROUTES.BUSINESS_PROFILE}
                className="inline-flex items-center justify-center min-h-[40px] px-5 rounded-full bg-white text-[#1F2937] text-[13px] font-extrabold border-2 border-[#1F2937] hover:bg-[#FFFBF2] no-underline transition-colors"
              >
                {DASHBOARD_COPY.msme.setupBusinessButton}
              </Link>
            )}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title={DASHBOARD_COPY.msme.stats.totalRegistrationsTitle}
          value={data.registrations.length}
          subtitle={DASHBOARD_COPY.msme.stats.totalRegistrationsSub}
          accent="teal"
          icon={<WorkspaceNavIcon name="registrations" />}
        />
        <StatCard
          title={DASHBOARD_COPY.msme.stats.awaitingApprovalTitle}
          value={awaitingApprovalCount}
          subtitle={DASHBOARD_COPY.msme.stats.awaitingApprovalSub}
          accent="orange"
          icon={<WorkspaceNavIcon name="events" />}
        />
        <StatCard
          title={DASHBOARD_COPY.msme.stats.paymentDueTitle}
          value={paymentDueCount}
          subtitle={DASHBOARD_COPY.msme.stats.paymentDueSub}
          accent="teal"
          icon={<WorkspaceNavIcon name="payments" />}
        />
        <StatCard
          title={DASHBOARD_COPY.msme.stats.eventsCompletedTitle}
          value={completedEventsCount}
          subtitle={DASHBOARD_COPY.msme.stats.eventsCompletedSub}
          accent="teal"
          icon={<WorkspaceNavIcon name="verification" />}
        />
      </div>

      <DashboardCard
        title={DASHBOARD_COPY.msme.recommendedTitle}
        actionHref={DASHBOARD_ROUTES.EVENTS}
        actionLabel={DASHBOARD_COPY.msme.browseAllLink}
      >
        {data.recommendedEvents.length === 0 ? (
          <p className="text-[13px] text-[#6B7280] m-0">
            {DASHBOARD_COPY.msme.noRecommendedEmpty}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {data.recommendedEvents.map(({ event, matchScore, accentTone }) => (
              <div
                key={event.id}
                className="rounded-2xl bg-white border-2 border-[#1F2937] overflow-hidden flex flex-col"
              >
                {event.banner ? (
                  <img
                    src={event.banner}
                    alt={event.event_name}
                    className="h-24 w-full object-cover border-b-2 border-[#1F2937]"
                  />
                ) : (
                  <div
                    className={`h-24 w-full border-b-2 border-[#1F2937] ${CARD_BANNER_CLASSES[accentTone]}`}
                  />
                )}

                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <StatusBadge
                        label={THEME_LABELS[event.theme] ?? event.theme}
                        tone="orange"
                      />
                      <StatusBadge label={`${matchScore}% match`} tone="teal" />
                    </div>

                    <p className="text-[15px] font-extrabold text-[#1F2937] m-0">
                      {event.event_name}
                    </p>
                    <p className="text-[12px] text-[#6B7280] mt-1 mb-0">
                      {event.city},{' '}
                      {formatDateRange(event.start_date, event.end_date)}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-[#F3F4F6] flex items-center justify-between gap-2">
                    <span className="text-[13px] font-extrabold text-[#1F2937]">
                      {formatCurrencyIdr(event.booth_price)}
                    </span>
                    <Link
                      href={`${DASHBOARD_ROUTES.EVENTS}/${event.id}`}
                      className="px-4 py-1 rounded-full text-[12px] font-extrabold bg-white text-[#1F2937] border border-[#1F2937] hover:bg-[#FFF7ED] no-underline"
                    >
                      {DASHBOARD_COPY.msme.viewEventButton}
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </DashboardCard>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <DashboardCard
          title={DASHBOARD_COPY.msme.registrationOverviewTitle}
          actionHref={DASHBOARD_ROUTES.MY_REGISTRATIONS}
          actionLabel={DASHBOARD_COPY.msme.allRegistrationsLink}
          className="lg:col-span-7"
        >
          {data.registrations.length === 0 ? (
            <p className="text-[13px] text-[#6B7280] m-0">
              {DASHBOARD_COPY.msme.noRegistrationsEmpty}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E7EB] text-[11px] font-bold text-[#6B7280]">
                    <th className="pb-2.5 pr-3">
                      {DASHBOARD_COPY.msme.tableHeaders.event}
                    </th>
                    <th className="pb-2.5 pr-3">
                      {DASHBOARD_COPY.msme.tableHeaders.registration}
                    </th>
                    <th className="pb-2.5">
                      {DASHBOARD_COPY.msme.tableHeaders.payment}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3F4F6] text-[13px]">
                  {data.registrations.slice(0, 5).map((reg) => {
                    const eventName =
                      reg.resolvedEvent?.event_name || 'Event Booth';
                    const isPayable =
                      reg.status === 'approved' &&
                      (!reg.latestPayment ||
                        reg.latestPayment.status === 'pending');

                    const paymentLabel = reg.latestPayment
                      ? reg.latestPayment.status.charAt(0).toUpperCase() +
                        reg.latestPayment.status.slice(1)
                      : reg.status === 'approved'
                        ? 'Unpaid'
                        : reg.status === 'pending'
                          ? 'Not due'
                          : 'None';

                    return (
                      <tr key={reg.id}>
                        <td className="py-3 pr-3 font-extrabold text-[#1F2937]">
                          {eventName}
                        </td>
                        <td className="py-3 pr-3">
                          <StatusBadge
                            label={
                              reg.status.charAt(0).toUpperCase() +
                              reg.status.slice(1)
                            }
                          />
                        </td>
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            <StatusBadge label={paymentLabel} />
                            {isPayable && (
                              <Link
                                href={DASHBOARD_ROUTES.PAYMENTS}
                                className="px-3 py-1 rounded-full text-[11px] font-extrabold bg-[#F97316] text-[#1F2937] border border-[#1F2937] hover:bg-[#FB923C] no-underline"
                              >
                                {DASHBOARD_COPY.msme.payNowButton}
                              </Link>
                            )}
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

        <DashboardCard
          title={DASHBOARD_COPY.msme.upcomingEventsTitle}
          actionHref={DASHBOARD_ROUTES.EVENTS}
          actionLabel={DASHBOARD_COPY.msme.calendarLink}
          className="lg:col-span-5"
        >
          {data.upcomingEvents.length === 0 ? (
            <p className="text-[13px] text-[#6B7280] m-0">
              {DASHBOARD_COPY.msme.noUpcomingEmpty}
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-[#F3F4F6]">
              {data.upcomingEvents.map((ev) => {
                const startDate = new Date(ev.start_date);
                const monthShort = startDate
                  .toLocaleDateString('en-US', { month: 'short' })
                  .toUpperCase();
                const dayNum = String(startDate.getDate()).padStart(2, '0');

                return (
                  <div
                    key={ev.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-center gap-3.5"
                  >
                    <div className="w-11 h-12 rounded-xl bg-[#F97316] border border-[#1F2937] text-[#1F2937] flex flex-col items-center justify-center shrink-0">
                      <span className="text-[9px] font-extrabold leading-none">
                        {monthShort}
                      </span>
                      <span className="text-[15px] font-extrabold leading-tight">
                        {dayNum}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <p className="text-[14px] font-extrabold text-[#1F2937] m-0 truncate">
                        {ev.event_name}
                      </p>
                      <p className="text-[12px] text-[#6B7280] mt-0.5 mb-0">
                        {ev.city} &middot;{' '}
                        {formatDateRange(ev.start_date, ev.end_date)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </DashboardCard>
      </div>

      <DashboardCard title={DASHBOARD_COPY.msme.recentActivitiesTitle}>
        <ActivityFeedList
          items={data.activities}
          emptyMessage={DASHBOARD_COPY.common.emptyActivity}
        />
      </DashboardCard>
    </div>
  );
}