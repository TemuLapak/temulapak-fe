import { AwningBanner } from '@/components/ui/awningbanner';

interface EventBannerArtworkProps {
  bannerUrl?: string | null;
  alt: string;
  variant?: 'hero' | 'preview';
  muted?: boolean;
}

export function EventBannerArtwork({
  bannerUrl,
  alt,
  variant = 'hero',
  muted = false,
}: EventBannerArtworkProps) {
  const heightClass =
    variant === 'hero' ? 'h-[220px] sm:h-[260px]' : 'h-[132px]';

  if (bannerUrl) {
    return (
      <div
        className={`relative w-full ${heightClass} overflow-hidden bg-[#F3F4F6]`}
      >
        <img
          src={bannerUrl}
          alt={alt}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full ${heightClass} overflow-hidden flex flex-col ${
        muted ? 'bg-[#CBD5E1]' : 'bg-[#0F766E]'
      }`}
    >
      {variant === 'hero' && (
        <AwningBanner flapCount={10} size="default" colorScheme="teal" />
      )}

      <div className="relative flex-1 w-full overflow-hidden">
        <svg
          viewBox="0 0 120 90"
          aria-hidden="true"
          className={`w-28 h-24 absolute -top-2 left-8 -rotate-12 ${
            muted ? 'text-white/35' : 'text-[#5EEAD4]/25'
          }`}
        >
          <path
            d="M15 35 L25 14 H95 L105 35 V74 C105 78 102 81 98 81 H22 C18 81 15 78 15 74 Z"
            fill="currentColor"
          />
          <circle cx="48" cy="54" r="10" fill={muted ? '#CBD5E1' : '#0F766E'} />
          <circle cx="72" cy="54" r="10" fill={muted ? '#CBD5E1' : '#0F766E'} />
        </svg>

        <svg
          viewBox="0 0 120 90"
          aria-hidden="true"
          className={`w-32 h-24 absolute -bottom-3 right-6 -rotate-12 ${
            muted ? 'text-white/35' : 'text-[#5EEAD4]/25'
          }`}
        >
          <path
            d="M15 35 L25 14 H95 L105 35 V74 C105 78 102 81 98 81 H22 C18 81 15 78 15 74 Z"
            fill="currentColor"
          />
          <circle cx="48" cy="54" r="10" fill={muted ? '#CBD5E1' : '#0F766E'} />
          <circle cx="72" cy="54" r="10" fill={muted ? '#CBD5E1' : '#0F766E'} />
        </svg>
      </div>
    </div>
  );
}