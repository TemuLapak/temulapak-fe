'use client';

import { useCallback, useEffect, useState } from 'react';
import { AdminDashboardView } from '@/components/dashboard/AdminDashboardView';
import { EoDashboardView } from '@/components/dashboard/EoDashboardView';
import { MsmeDashboardView } from '@/components/dashboard/MsmeDashboardView';
import { DASHBOARD_COPY } from '@/constants/dashboard';
import { useAuth } from '@/context/AuthContext';
import {
  fetchAdminDashboardData,
  fetchEoDashboardData,
  fetchMsmeDashboardData,
} from '@/services/dashboard/dashboardService';
import {
  AdminDashboardData,
  EoDashboardData,
  MsmeDashboardData,
  UserRole,
} from '@/types/dashboard';

export function DashboardContainer() {
  const { user, isLoading: authLoading } = useAuth();

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [adminData, setAdminData] = useState<AdminDashboardData | null>(null);
  const [eoData, setEoData] = useState<EoDashboardData | null>(null);
  const [msmeData, setMsmeData] = useState<MsmeDashboardData | null>(null);

  const role: UserRole = (user?.role as UserRole) || 'msme';
  const firstName =
    user?.name?.trim().split(/\s+/)[0] ||
    (role === 'admin' ? 'Admin' : role === 'eo' ? 'Organizer' : 'Partner');

  const loadDashboard = useCallback(async () => {
    if (!user?.id) {
      setError(DASHBOARD_COPY.common.unauthenticatedError);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      if (role === 'admin') {
        const result = await fetchAdminDashboardData();
        setAdminData(result);
      } else if (role === 'eo') {
        const result = await fetchEoDashboardData();
        setEoData(result);
      } else {
        const result = await fetchMsmeDashboardData(user.id);
        setMsmeData(result);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : DASHBOARD_COPY.common.loadErrorTitle
      );
    } finally {
      setIsLoading(false);
    }
  }, [role, user?.id]);

  useEffect(() => {
    if (authLoading) return;
    void loadDashboard();
  }, [authLoading, loadDashboard]);

  if (authLoading || isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-14 w-72 rounded-2xl bg-white border-2 border-[#1F2937] animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-36 rounded-[20px] bg-white border-2 border-[#1F2937] animate-pulse"
            />
          ))}
        </div>
        <div className="h-72 rounded-[24px] bg-white border-2 border-[#1F2937] animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-[24px] bg-white border-2 border-[#1F2937] p-8 flex flex-col items-start gap-4">
        <h2 className="text-[20px] font-extrabold text-[#991B1B] m-0">
          {DASHBOARD_COPY.common.loadErrorTitle}
        </h2>
        <p className="text-[14px] text-[#4B5563] m-0">{error}</p>
        <button
          type="button"
          onClick={() => void loadDashboard()}
          className="min-h-[44px] px-6 rounded-full bg-[#F97316] text-[#1F2937] text-[14px] font-extrabold border-2 border-[#1F2937] hover:bg-[#FB923C] cursor-pointer"
        >
          {DASHBOARD_COPY.common.retryButton}
        </button>
      </div>
    );
  }

  if (role === 'admin' && adminData) {
    return <AdminDashboardView data={adminData} onRefresh={loadDashboard} />;
  }

  if (role === 'eo' && eoData) {
    return (
      <EoDashboardView
        firstName={firstName}
        data={eoData}
        onRefresh={loadDashboard}
      />
    );
  }

  if (msmeData) {
    return <MsmeDashboardView firstName={firstName} data={msmeData} />;
  }

  return null;
}