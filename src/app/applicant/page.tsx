'use client';

import { useState } from 'react';
import { WORKSPACE_UI_COPY } from '@/constants/workspace';
import { useAuth } from '@/context/AuthContext';
import { MsmeApplicantsView } from '@/components/eo/MsmeApplicantsView';

export default function EoApplicantsPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex bg-[#FFFBF2] text-[#1F2937]">

      {/* Area Konten Utama */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar Mobile */}
        <header className="lg:hidden h-[68px] px-4 bg-white border-b-2 border-[#1F2937] flex items-center justify-between sticky top-0 z-30">
          <button
            type="button"
            aria-label={WORKSPACE_UI_COPY.openMenuAriaLabel ?? 'Buka menu'}
            onClick={() => setMobileMenuOpen(true)}
            className="inline-flex items-center justify-center min-h-[40px] px-3.5 rounded-xl bg-white border-2 border-[#1F2937] text-[13px] font-extrabold text-[#1F2937] cursor-pointer"
          >
            ☰ Menu
          </button>

          {user?.name && (
            <span className="text-[13px] font-bold text-[#4B5563] truncate max-w-[180px]">
              {user.name}
            </span>
          )}
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          < MsmeApplicantsView
            detailHrefBuilder={(registrationId) =>
              `/eo/applicants/${registrationId}`
            }
          />
        </main>
      </div>
    </div>
  );
}