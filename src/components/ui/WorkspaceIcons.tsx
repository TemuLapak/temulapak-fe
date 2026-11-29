import { WorkspaceIconName } from '@/types/workspace';

interface IconProps {
  className?: string;
}

export function WorkspaceNavIcon({
  name,
  className = 'w-[18px] h-[18px]',
}: {
  name: WorkspaceIconName;
  className?: string;
}) {
  switch (name) {
    case 'dashboard':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case 'events':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="17" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      );
    case 'registrations':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <rect x="4" y="3" width="16" height="18" rx="2" />
          <line x1="8" y1="8" x2="16" y2="8" />
          <line x1="8" y1="12" x2="16" y2="12" />
          <line x1="8" y1="16" x2="12" y2="16" />
        </svg>
      );
    case 'payments':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <rect x="2" y="5" width="20" height="14" rx="2" />
          <line x1="2" y1="10" x2="22" y2="10" />
          <line x1="6" y1="15" x2="10" y2="15" />
        </svg>
      );
    case 'verification':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <polyline points="9 12 11 14 15 10" />
        </svg>
      );
    case 'business':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M3 9l1.5-5h15L21 9" />
          <path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
          <path d="M5 12v8h14v-8" />
        </svg>
      );
    case 'profile':
    default:
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20c1.8-3.8 5-5.5 8-5.5s6.2 1.7 8 5.5" />
        </svg>
      );
  }
}

export function PhoneOutlineIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

export function PencilOutlineIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
    </svg>
  );
}

export function LockOutlineIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

export function LogoutOutlineIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

export function StorefrontBoothIllustration({
  className = 'w-[92px] h-[76px]',
}: IconProps) {
  return (
    <svg
      viewBox="0 0 112 92"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="14"
        y="34"
        width="84"
        height="48"
        rx="4"
        fill="#FFFFFF"
        stroke="#1F2937"
        strokeWidth="2.5"
      />
      <path
        d="M10 14H102L106 34H6L10 14Z"
        fill="#F97316"
        stroke="#1F2937"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M8 34C8 40.5 14 45 20.5 45C27 45 32.5 40.5 32.5 34H8Z"
        fill="#0F766E"
        stroke="#1F2937"
        strokeWidth="2.2"
      />
      <path
        d="M32.5 34C32.5 40.5 38 45 44.5 45C51 45 56 40.5 56 34H32.5Z"
        fill="#FFFBF2"
        stroke="#1F2937"
        strokeWidth="2.2"
      />
      <path
        d="M56 34C56 40.5 61.5 45 68 45C74.5 45 80 40.5 80 34H56Z"
        fill="#0F766E"
        stroke="#1F2937"
        strokeWidth="2.2"
      />
      <path
        d="M80 34C80 40.5 85.5 45 92 45C98.5 45 104 40.5 104 34H80Z"
        fill="#FFFBF2"
        stroke="#1F2937"
        strokeWidth="2.2"
      />
      <rect
        x="24"
        y="56"
        width="16"
        height="16"
        rx="2"
        fill="#F97316"
        stroke="#1F2937"
        strokeWidth="2.2"
      />
      <rect
        x="48"
        y="56"
        width="16"
        height="16"
        rx="2"
        fill="#0F766E"
        stroke="#1F2937"
        strokeWidth="2.2"
      />
      <rect
        x="72"
        y="56"
        width="16"
        height="16"
        rx="2"
        fill="#FDBA74"
        stroke="#1F2937"
        strokeWidth="2.2"
      />
      <line
        x1="8"
        y1="82"
        x2="104"
        y2="82"
        stroke="#1F2937"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function DecorativeFourPointStar({
  fill,
  className = 'w-6 h-6',
}: {
  fill: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M14 2L17.2 10.8L26 14L17.2 17.2L14 26L10.8 17.2L2 14L10.8 10.8L14 2Z"
        fill={fill}
        stroke="#1F2937"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}