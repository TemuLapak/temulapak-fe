'use client';

import { BusinessProfileCtaCard } from '@/components/profile/BusinessProfileCtaCard';
import { ProfileStallCard } from '@/components/profile/ProfileStallCard';
import { PROFILE_PAGE_COPY } from '@/constants/profile';
import { useProfile } from '@/hooks/useProfile';

export function ProfileViewSection() {
  const { profile, isLoading, error, reloadProfile } = useProfile();

  return (
    <div className="flex flex-col gap-7">
      <header className="flex flex-col gap-1.5">
        <h1 className="text-[36px] md:text-[42px] font-extrabold tracking-tight text-[#1F2937] m-0 leading-tight">
          {PROFILE_PAGE_COPY.view.titleLeading}{' '}
          <span className="text-[#0F766E]">
            {PROFILE_PAGE_COPY.view.titleHighlight}
          </span>
        </h1>
        <p className="text-[16px] text-[#4B5563] m-0">
          {PROFILE_PAGE_COPY.view.subtitle}
        </p>
      </header>

      {isLoading ? (
        <div className="flex flex-col gap-6">
          <div className="h-[268px] rounded-[24px] bg-white border-2 border-[#1F2937] animate-pulse" />
          <div className="h-[164px] rounded-[20px] bg-white/80 border-2 border-[#1F2937] animate-pulse" />
        </div>
      ) : error || !profile ? (
        <div className="rounded-[24px] bg-white border-2 border-[#1F2937] p-8 flex flex-col items-start gap-4">
          <h2 className="text-[20px] font-extrabold text-[#991B1B] m-0">
            {PROFILE_PAGE_COPY.view.loadErrorTitle}
          </h2>
          <p className="text-[14px] text-[#4B5563] m-0">{error}</p>
          <button
            type="button"
            onClick={() => void reloadProfile()}
            className="min-h-[44px] px-6 rounded-full bg-[#F97316] text-[#1F2937] text-[14px] font-extrabold border-2 border-[#1F2937] hover:bg-[#FB923C] cursor-pointer"
          >
            {PROFILE_PAGE_COPY.view.retryButtonLabel}
          </button>
        </div>
      ) : (
        <>
          <ProfileStallCard profile={profile} />
          {profile.role === 'msme' && <BusinessProfileCtaCard />}
        </>
      )}
    </div>
  );
}