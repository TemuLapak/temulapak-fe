'use client';
import { BusinessProfileView } from '@/components/business-profile/BusinessProfileView';

export default function BusinessProfilePage() {
  return (
    <div className="min-h-screen flex bg-[#FFFBF2] text-[#1F2937]">
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          <BusinessProfileView />
        </main>
      </div>
  );
}