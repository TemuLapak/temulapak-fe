'use client';

import { MsmeApplicantsView } from '@/components/eo/MsmeApplicantsView';
import { APP_ROUTES } from '@/constants/routes';

export default function EoApplicantsPage() {

  return (
    <div className="min-h-screen flex bg-[#FFFBF2] text-[#1F2937]">

      {/* Area Konten Utama */}
      <div className="flex-1 min-w-0 flex flex-col">
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          <MsmeApplicantsView
            detailHrefBuilder={(registrationId) =>
              APP_ROUTES.APPLICANT_DETAIL(registrationId)
            }
          />
        </main>
      </div>
    </div>
  );
}