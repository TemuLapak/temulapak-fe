import Link from 'next/link';
import { StorefrontBoothIllustration } from '@/components/ui/WorkspaceIcons';
import { PROFILE_PAGE_COPY } from '@/constants/profile';
import { APP_ROUTES } from '@/constants/routes';

export function BusinessProfileCtaCard() {
  return (
    <section className="rounded-[20px] bg-[#FBEAD6]/75 border-2 border-[#1F2937] p-6 md:px-8 md:py-7 flex flex-col sm:flex-row items-start sm:items-center gap-6">
      <div className="shrink-0">
        <StorefrontBoothIllustration />
      </div>

      <div className="flex flex-col items-start gap-2.5">
        <h3 className="text-[20px] font-extrabold text-[#1F2937] m-0">
          {PROFILE_PAGE_COPY.businessCta.title}
        </h3>

        <p className="text-[14px] text-[#4B5563] leading-relaxed m-0 max-w-[560px]">
          {PROFILE_PAGE_COPY.businessCta.description}
        </p>

        <Link
          href={APP_ROUTES.BUSINESS_PROFILE}
          className="mt-1.5 inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-[#F97316] text-[#1F2937] text-[14px] font-extrabold border-2 border-[#1F2937] hover:bg-[#FB923C] no-underline transition-colors"
        >
          {PROFILE_PAGE_COPY.businessCta.actionLabel}
        </Link>
      </div>
    </section>
  );
}