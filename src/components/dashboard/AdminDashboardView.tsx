'use client';

import { useState } from 'react';
import { DashboardCard } from '@/components/dashboard/DashboardCard';
import { StatCard } from '@/components/dashboard/StatCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { WorkspaceNavIcon } from '@/components/ui/WorkspaceIcons';
import {
  DASHBOARD_COPY,
  DASHBOARD_ROUTES,
  VERIFICATION_TYPE_LABELS,
} from '@/constants/dashboard';
import { useAlert } from '@/context/AlertContext';
import {
  confirmPaymentPaid,
  deletePlatformEvent,
  formatCompactIdr,
  formatCurrencyIdr,
  formatRelativeTime,
  reviewVerificationItem,
} from '@/services/dashboard/dashboardService';
import { AdminDashboardData } from '@/types/dashboard';

interface AdminDashboardViewProps {
  data: AdminDashboardData;
  onRefresh: () => Promise<void>;
}

export function AdminDashboardView({
  data,
  onRefresh,
}: AdminDashboardViewProps) {
  const alert = useAlert();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [expandedVerificationId, setExpandedVerificationId] = useState<
    string | null
  >(null);

  const pendingVerifications = data.verifications.filter(
    (v) => v.status === 'pending'
  );
  const paidPayments = data.transactions.filter(
    (t) => t.payment.status === 'paid'
  );
  const pendingPayments = data.transactions.filter(
    (t) => t.payment.status === 'pending'
  );
  const exceptionPayments = data.transactions.filter(
    (t) =>
      t.payment.status === 'refunded' ||
      t.payment.status === 'failed' ||
      t.payment.status === 'expired'
  );

  const paidRevenue = paidPayments.reduce(
    (sum, item) => sum + Number(item.payment.amount || 0),
    0
  );

  const maxTrendValue = Math.max(
    1,
    ...data.monthlySeries.map((s) =>
      Math.max(s.eventsCount, s.registrationsCount)
    )
  );

  async function handleReviewVerification(
    verificationId: string,
    status: 'approved' | 'rejected'
  ) {
    setBusyId(verificationId);
    try {
      await reviewVerificationItem(verificationId, status);
      alert.success(DASHBOARD_COPY.admin.reviewSuccess);
      setExpandedVerificationId(null);
      await onRefresh();
    } catch (err) {
      alert.error(
        err instanceof Error ? err.message : DASHBOARD_COPY.common.loadErrorTitle
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleRemoveEvent(eventId: string) {
    setBusyId(eventId);
    try {
      await deletePlatformEvent(eventId);
      alert.success(DASHBOARD_COPY.admin.removeEventSuccess);
      await onRefresh();
    } catch (err) {
      alert.error(
        err instanceof Error ? err.message : DASHBOARD_COPY.common.loadErrorTitle
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmPaid(paymentId: string) {
    setBusyId(paymentId);
    try {
      await confirmPaymentPaid(paymentId);
      alert.success(DASHBOARD_COPY.admin.confirmPaidSuccess);
      await onRefresh();
    } catch (err) {
      alert.error(
        err instanceof Error ? err.message : DASHBOARD_COPY.common.loadErrorTitle
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-[28px] md:text-[32px] font-extrabold text-[#1F2937] m-0">
          {DASHBOARD_COPY.admin.titleLeading}{' '}
          <span className="text-[#0F766E]">
            {DASHBOARD_COPY.admin.titleHighlight}
          </span>
        </h1>
        <p className="text-[14px] text-[#6B7280] mt-1 mb-0">
          {DASHBOARD_COPY.admin.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title={DASHBOARD_COPY.admin.stats.verificationsTitle}
          value={data.verifications.length}
          subtitle={DASHBOARD_COPY.admin.stats.verificationsSub}
          accent="teal"
          icon={<WorkspaceNavIcon name="verification" />}
        />
        <StatCard
          title={DASHBOARD_COPY.admin.stats.activeEventsTitle}
          value={data.events.length}
          subtitle={DASHBOARD_COPY.admin.stats.activeEventsSub}
          accent="teal"
          icon={<WorkspaceNavIcon name="events" />}
        />
        <StatCard
          title={DASHBOARD_COPY.admin.stats.pendingVerificationsTitle}
          value={pendingVerifications.length}
          subtitle={DASHBOARD_COPY.admin.stats.pendingVerificationsSub}
          accent="orange"
          icon={<WorkspaceNavIcon name="registrations" />}
        />
        <StatCard
          title={DASHBOARD_COPY.admin.stats.transactionsTitle}
          value={formatCompactIdr(paidRevenue)}
          subtitle={DASHBOARD_COPY.admin.stats.transactionsSub}
          accent="teal"
          icon={<WorkspaceNavIcon name="payments" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DashboardCard
          title={DASHBOARD_COPY.admin.trendTitle}
          rightText={`${data.registrations.length} registrations`}
        >
          <div className="flex items-center gap-4 text-[12px] font-bold text-[#4B5563]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#0F766E]" />
              {DASHBOARD_COPY.admin.trendRegistrationsLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#F97316]" />
              {DASHBOARD_COPY.admin.trendEventsLabel}
            </span>
          </div>

          <div className="h-[190px] pt-4 flex items-end gap-3 border-b border-[#E5E7EB] pb-2">
            {data.monthlySeries.map((point) => {
              const regHeight = Math.max(
                10,
                Math.round((point.registrationsCount / maxTrendValue) * 140)
              );
              const evHeight = Math.max(
                10,
                Math.round((point.eventsCount / maxTrendValue) * 140)
              );
              return (
                <div
                  key={point.month}
                  className="flex-1 flex flex-col items-center gap-2"
                >
                  <div className="w-full flex items-end justify-center gap-1.5 h-[145px]">
                    <div
                      style={{ height: `${regHeight}px` }}
                      className="w-3.5 rounded-t-md bg-[#0F766E] transition-all"
                      title={`${point.registrationsCount} registrations`}
                    />
                    <div
                      style={{ height: `${evHeight}px` }}
                      className="w-3.5 rounded-t-md bg-[#F97316] transition-all"
                      title={`${point.eventsCount} events`}
                    />
                  </div>
                  <span className="text-[11px] font-bold text-[#6B7280]">
                    {point.month}
                  </span>
                </div>
              );
            })}
          </div>
        </DashboardCard>

        <DashboardCard
          title={DASHBOARD_COPY.admin.verificationQueueTitle}
          rightText={`${pendingVerifications.length} pending`}
        >
          {pendingVerifications.length === 0 ? (
            <p className="text-[13px] text-[#6B7280] m-0">
              {DASHBOARD_COPY.admin.verificationEmpty}
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-[#F3F4F6]">
              {pendingVerifications.slice(0, 5).map((item) => {
                const displayName =
                  item.profiles?.name ||
                  `Profile #${item.profile_id.slice(0, 6).toUpperCase()}`;
                const roleBadge = (item.profiles?.role || 'msme').toUpperCase();
                const isExpanded = expandedVerificationId === item.id;

                return (
                  <div
                    key={item.id}
                    className="py-3 first:pt-0 last:pb-0 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[14px] font-extrabold text-[#1F2937] m-0 truncate">
                          {displayName}
                        </p>
                        <p className="text-[12px] text-[#6B7280] m-0">
                          {VERIFICATION_TYPE_LABELS[item.type] ?? item.type}{' '}
                          &middot; {formatRelativeTime(item.created_at)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <StatusBadge label={roleBadge} />
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedVerificationId(
                              isExpanded ? null : item.id
                            )
                          }
                          className="px-3.5 py-1.5 rounded-full text-[12px] font-extrabold bg-[#F97316] text-[#1F2937] border border-[#1F2937] hover:bg-[#FB923C] cursor-pointer"
                        >
                          {DASHBOARD_COPY.admin.reviewButton}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="p-3 rounded-xl bg-[#FFFBF2] border border-[#1F2937] flex flex-wrap items-center justify-between gap-2">
                        <a
                          href={item.document}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[12px] font-bold text-[#0F766E] underline truncate max-w-[240px]"
                        >
                          View submitted document
                        </a>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() =>
                              void handleReviewVerification(item.id, 'approved')
                            }
                            className="px-3 py-1 rounded-full text-[11px] font-extrabold bg-[#0F766E] text-white cursor-pointer disabled:opacity-50"
                          >
                            {DASHBOARD_COPY.admin.approveButton}
                          </button>
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() =>
                              void handleReviewVerification(item.id, 'rejected')
                            }
                            className="px-3 py-1 rounded-full text-[11px] font-extrabold bg-white text-[#DC2626] border border-[#DC2626] cursor-pointer disabled:opacity-50"
                          >
                            {DASHBOARD_COPY.admin.rejectButton}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </DashboardCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DashboardCard
          title={DASHBOARD_COPY.admin.eventModerationTitle}
          actionHref={DASHBOARD_ROUTES.EVENTS}
          actionLabel={DASHBOARD_COPY.admin.allEventsLink}
        >
          {data.events.length === 0 ? (
            <p className="text-[13px] text-[#6B7280] m-0">
              {DASHBOARD_COPY.admin.eventModerationEmpty}
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-[#F3F4F6]">
              {data.events.slice(0, 4).map((ev) => (
                <div
                  key={ev.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-[14px] font-extrabold text-[#1F2937] m-0 truncate">
                      {ev.event_name}
                    </p>
                    <p className="text-[12px] text-[#6B7280] m-0">
                      {ev.city}, {ev.province} &middot; {ev.booth_quota} booths
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge
                      label={ev.theme.replace('_', ' ')}
                      tone="teal"
                    />
                    <button
                      type="button"
                      disabled={busyId === ev.id}
                      onClick={() => void handleRemoveEvent(ev.id)}
                      className="px-3 py-1 rounded-full text-[12px] font-bold bg-white text-[#1F2937] border border-[#1F2937] hover:bg-[#FEE2E2] hover:text-[#B91C1C] cursor-pointer disabled:opacity-50"
                    >
                      {DASHBOARD_COPY.admin.removeEventButton}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </DashboardCard>

        <DashboardCard
          title={DASHBOARD_COPY.admin.transactionMonitoringTitle}
          actionHref={DASHBOARD_ROUTES.PAYMENTS}
          actionLabel={DASHBOARD_COPY.admin.allTransactionsLink}
        >
          {data.transactions.length === 0 ? (
            <p className="text-[13px] text-[#6B7280] m-0">
              {DASHBOARD_COPY.admin.transactionEmpty}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E7EB] text-[11px] font-bold text-[#6B7280]">
                    <th className="pb-2 pr-3">
                      {DASHBOARD_COPY.admin.tableHeaders.reference}
                    </th>
                    <th className="pb-2 pr-3">
                      {DASHBOARD_COPY.admin.tableHeaders.payerAndEvent}
                    </th>
                    <th className="pb-2 pr-3">
                      {DASHBOARD_COPY.admin.tableHeaders.amount}
                    </th>
                    <th className="pb-2">
                      {DASHBOARD_COPY.admin.tableHeaders.status}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3F4F6] text-[12px]">
                  {data.transactions.slice(0, 5).map(({ payment, payerName, eventName }) => (
                    <tr key={payment.id}>
                      <td className="py-2.5 pr-3 font-bold text-[#4B5563] whitespace-nowrap">
                        {payment.gateway_ref ||
                          `TL-${payment.id.slice(0, 4).toUpperCase()}`}
                      </td>
                      <td className="py-2.5 pr-3">
                        <p className="font-extrabold text-[#1F2937] m-0">
                          {payerName}
                        </p>
                        <p className="text-[11px] text-[#6B7280] m-0">
                          {eventName}
                        </p>
                      </td>
                      <td className="py-2.5 pr-3 font-bold text-[#1F2937] whitespace-nowrap">
                        {formatCurrencyIdr(payment.amount)}
                      </td>
                      <td className="py-2.5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <StatusBadge
                            label={
                              payment.status.charAt(0).toUpperCase() +
                              payment.status.slice(1)
                            }
                          />
                          {payment.status === 'pending' && (
                            <button
                              type="button"
                              disabled={busyId === payment.id}
                              onClick={() => void handleConfirmPaid(payment.id)}
                              className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#F97316] text-[#1F2937] cursor-pointer disabled:opacity-50"
                            >
                              {DASHBOARD_COPY.admin.confirmPaidButton}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </DashboardCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DashboardCard title={DASHBOARD_COPY.admin.paymentOverviewTitle}>
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-[#FFFBEB] border border-[#1F2937]">
              <p className="text-[20px] font-extrabold text-[#1F2937] m-0">
                {pendingPayments.length}
              </p>
              <p className="text-[12px] font-bold text-[#92400E] mt-0.5 mb-0">
                {DASHBOARD_COPY.admin.paymentPendingLabel}
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#ECFDF5] border border-[#1F2937]">
              <p className="text-[20px] font-extrabold text-[#1F2937] m-0">
                {paidPayments.length}
              </p>
              <p className="text-[12px] font-bold text-[#065F46] mt-0.5 mb-0">
                {DASHBOARD_COPY.admin.paymentPaidLabel}
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#FEF2F2] border border-[#1F2937]">
              <p className="text-[20px] font-extrabold text-[#1F2937] m-0">
                {exceptionPayments.length}
              </p>
              <p className="text-[12px] font-bold text-[#991B1B] mt-0.5 mb-0">
                {DASHBOARD_COPY.admin.paymentExceptionLabel}
              </p>
            </div>
          </div>

          <div className="flex flex-col divide-y divide-[#F3F4F6]">
            {exceptionPayments.slice(0, 2).map(({ payment, payerName, eventName }) => (
              <div
                key={payment.id}
                className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2"
              >
                <div>
                  <p className="text-[13px] font-extrabold text-[#1F2937] m-0">
                    {payerName}
                  </p>
                  <p className="text-[11px] text-[#6B7280] m-0">
                    {formatCurrencyIdr(payment.amount)} &middot; {eventName}
                  </p>
                </div>
                <StatusBadge label={payment.status} tone="red" />
              </div>
            ))}
          </div>
        </DashboardCard>

        <DashboardCard title={DASHBOARD_COPY.admin.activityLogsTitle}>
          {data.activityLogs.length === 0 ? (
            <p className="text-[13px] text-[#6B7280] m-0">
              {DASHBOARD_COPY.admin.activityLogsEmpty}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E7EB] text-[11px] font-bold text-[#6B7280]">
                    <th className="pb-2 pr-3">
                      {DASHBOARD_COPY.admin.tableHeaders.time}
                    </th>
                    <th className="pb-2 pr-3">
                      {DASHBOARD_COPY.admin.tableHeaders.actor}
                    </th>
                    <th className="pb-2">
                      {DASHBOARD_COPY.admin.tableHeaders.action}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3F4F6] text-[12px]">
                  {data.activityLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-2.5 pr-3 text-[#6B7280] font-semibold whitespace-nowrap">
                        {log.timeLabel}
                      </td>
                      <td className="py-2.5 pr-3 whitespace-nowrap">
                        <StatusBadge label={log.actorRole.toUpperCase()} />
                      </td>
                      <td className="py-2.5 font-semibold text-[#1F2937]">
                        {log.action}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </DashboardCard>
      </div>
    </div>
  );
}