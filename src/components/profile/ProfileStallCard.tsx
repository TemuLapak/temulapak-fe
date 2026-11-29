'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { AwningBanner } from '@/components/ui/awningbanner';
import { BrandLogo } from '@/components/ui/brandlogo';
import {
  DecorativeFourPointStar,
  PencilOutlineIcon,
  PhoneOutlineIcon,
} from '@/components/ui/WorkspaceIcons';
import { PROFILE_PAGE_COPY, ROLE_DISPLAY_META } from '@/constants/profile';
import { APP_ROUTES } from '@/constants/routes';
import { useAlert } from '@/context/AlertContext';
import { UserProfile } from '@/types/profile';

interface ProfileStallCardProps {
  profile: UserProfile;
}

function resolveFirstName(fullName: string): string {
  const tokens = fullName.trim().split(/\s+/).filter(Boolean);
  return tokens[0] || fullName;
}

export function ProfileStallCard({ profile }: ProfileStallCardProps) {
  const alert = useAlert();
  const [actionsOpen, setActionsOpen] = useState(false);
  const actionsMenuRef = useRef<HTMLDivElement>(null);

  const roleMeta = ROLE_DISPLAY_META[profile.role] ?? ROLE_DISPLAY_META.msme;
  const firstName = resolveFirstName(profile.name);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        actionsMenuRef.current &&
        !actionsMenuRef.current.contains(event.target as Node)
      ) {
        setActionsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  async function handleCopyUserId() {
    try {
      await navigator.clipboard.writeText(profile.id);
      alert.success(PROFILE_PAGE_COPY.view.copiedIdSuccessMessage);
    } finally {
      setActionsOpen(false);
    }
  }

  return (
    <section className="relative rounded-[24px] bg-[#F97316] border-2 border-[#1F2937] shadow-[0_6px_0_#1F2937] overflow-visible">
      <DecorativeFourPointStar
        fill="#5EEAD4"
        className="w-7 h-7 absolute -top-3.5 -right-3.5 z-20 pointer-events-none"
      />
      <DecorativeFourPointStar
        fill="#FDBA74"
        className="w-7 h-7 absolute top-1/2 -left-3.5 -translate-y-1/2 z-20 pointer-events-none"
      />

      <div className="rounded-t-[22px] overflow-hidden">
        <AwningBanner flapCount={11} size="default" colorScheme="teal" />
      </div>

      <div className="px-4 pt-3 pb-3.5 md:px-5 md:pt-3.5">
        <div className="relative rounded-[18px] bg-white border-2 border-[#1F2937] px-6 py-7 md:px-8 md:py-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              <div className="w-[104px] h-[104px] md:w-[116px] md:h-[116px] shrink-0 rounded-full bg-[#CCFBF1] border-2 border-[#1F2937] flex items-center justify-center">
                <BrandLogo size={64} />
              </div>

              <div className="flex flex-col items-start gap-2">
                <h2 className="text-[26px] md:text-[32px] font-extrabold text-[#1F2937] leading-tight m-0">
                  {profile.name}
                </h2>

                <span className="inline-flex items-center px-3 py-1 rounded-full text-[12px] font-extrabold uppercase tracking-wide bg-[#FFEDD5] text-[#C2410C]">
                  {roleMeta.badgeLabel}
                </span>

                <div className="flex items-center gap-2 text-[15px] font-bold text-[#1F2937] mt-1">
                  <PhoneOutlineIcon className="w-4 h-4 text-[#0F766E] shrink-0" />
                  {profile.phone ? (
                    <span>{profile.phone}</span>
                  ) : (
                    <span className="font-medium text-[#6B7280]">
                      {PROFILE_PAGE_COPY.view.missingPhoneLabel}
                    </span>
                  )}
                </div>

                <p className="text-[14px] text-[#6B7280] m-0 mt-0.5">
                  {roleMeta.description}
                </p>
              </div>
            </div>

            <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-4 self-stretch">
              <div ref={actionsMenuRef} className="relative order-2 md:order-1">
                <button
                  type="button"
                  onClick={() => setActionsOpen((prev) => !prev)}
                  aria-label={PROFILE_PAGE_COPY.view.moreActionsAriaLabel}
                  aria-expanded={actionsOpen}
                  className="w-10 h-10 rounded-full bg-white border-2 border-[#1F2937] flex items-center justify-center text-[#1F2937] hover:bg-[#FFF7ED] transition-colors cursor-pointer"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-5 h-5"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="5" r="1.8" />
                    <circle cx="12" cy="12" r="1.8" />
                    <circle cx="12" cy="19" r="1.8" />
                  </svg>
                </button>

                {actionsOpen && (
                  <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-white border-2 border-[#1F2937] shadow-[0_6px_0_#1F2937] p-1.5 z-30">
                    <Link
                      href={APP_ROUTES.PROFILE_EDIT}
                      onClick={() => setActionsOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-[13px] font-bold text-[#1F2937] hover:bg-[#FFF7ED] no-underline"
                    >
                      <PencilOutlineIcon className="w-3.5 h-3.5" />
                      <span>{PROFILE_PAGE_COPY.view.editButtonLabel}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => void handleCopyUserId()}
                      className="w-full text-left px-3 py-2 rounded-xl text-[13px] font-bold text-[#4B5563] hover:bg-[#FFF7ED] cursor-pointer"
                    >
                      {PROFILE_PAGE_COPY.view.copyIdActionLabel}
                    </button>
                  </div>
                )}
              </div>

              <Link
                href={APP_ROUTES.PROFILE_EDIT}
                className="order-1 md:order-2 inline-flex items-center justify-center gap-2 min-h-[46px] px-6 rounded-full bg-white border-2 border-[#1F2937] text-[15px] font-extrabold text-[#1F2937] hover:bg-[#FFF7ED] no-underline transition-colors whitespace-nowrap"
              >
                <PencilOutlineIcon className="w-4 h-4" />
                <span>{PROFILE_PAGE_COPY.view.editButtonLabel}</span>
              </Link>
            </div>
          </div>
        </div>

        <p className="text-center text-[14px] font-extrabold text-[#1F2937] mt-3 mb-0">
          {firstName}
          {roleMeta.stallSuffix}
        </p>
      </div>
    </section>
  );
}