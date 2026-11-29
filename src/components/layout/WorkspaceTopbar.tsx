'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { BrandLogo } from '@/components/ui/brandlogo';
import {
  LogoutOutlineIcon,
  WorkspaceNavIcon,
} from '@/components/ui/WorkspaceIcons';
import { BRAND_INFO } from '@/constants/navigation';
import { ROLE_DISPLAY_META } from '@/constants/profile';
import { APP_ROUTES } from '@/constants/routes';
import { WORKSPACE_UI_COPY } from '@/constants/workspace';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/types/profile';

interface WorkspaceTopbarProps {
  onToggleMobileMenu: () => void;
}

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return WORKSPACE_UI_COPY.defaultInitials;
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function getFirstName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  return parts[0] || WORKSPACE_UI_COPY.defaultUserName;
}

export function WorkspaceTopbar({
  onToggleMobileMenu,
}: WorkspaceTopbarProps) {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const displayName = user?.name || WORKSPACE_UI_COPY.defaultUserName;
  const firstName = getFirstName(displayName);
  const initials = getInitials(displayName);
  const userRole: UserRole = (user?.role as UserRole) || 'msme';
  const roleBadgeLabel =
    ROLE_DISPLAY_META[userRole]?.badgeLabel || userRole.toUpperCase();

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  function handleLogout() {
    logout();
    setMenuOpen(false);
    router.push(APP_ROUTES.LOGIN);
  }

  return (
    <header className="sticky top-0 z-30 h-[68px] bg-white border-b-2 border-[#1F2937] px-4 md:px-8 flex items-center justify-between lg:justify-end">
      <div className="flex items-center gap-3 lg:hidden">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          aria-label={WORKSPACE_UI_COPY.openMenuAriaLabel}
          className="inline-flex items-center justify-center w-10 h-10 rounded-xl border-2 border-[#1F2937] bg-white text-[#1F2937] hover:bg-[#FFF7ED] cursor-pointer"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            className="w-5 h-5"
            aria-hidden="true"
          >
            <line x1="4" y1="7" x2="20" y2="7" />
            <line x1="4" y1="12" x2="20" y2="12" />
            <line x1="4" y1="17" x2="20" y2="17" />
          </svg>
        </button>

        <Link
          href={APP_ROUTES.HOME}
          className="inline-flex items-center no-underline"
        >
          <img
            src={BRAND_INFO.logoWithTextPath}
            alt={BRAND_INFO.name}
            className="h-11 w-auto max-w-[180px] object-contain object-left"
          />
        </Link>
      </div>

      <div ref={dropdownRef} className="relative">
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          className="inline-flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 rounded-full bg-white border-2 border-[#1F2937] hover:bg-[#FFFBF2] transition-colors cursor-pointer"
        >
          <span className="w-8 h-8 rounded-full bg-[#0F766E] text-white text-xs font-extrabold flex items-center justify-center">
            {initials}
          </span>
          <span className="text-[14px] font-bold text-[#1F2937]">
            {firstName}
          </span>
          <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`w-4 h-4 text-[#4B5563] transition-transform ${
              menuOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          >
            <polyline points="5 8 10 13 15 8" />
          </svg>
        </button>

        {menuOpen && (
          <div className="absolute right-0 mt-2.5 w-60 rounded-2xl bg-white border-2 border-[#1F2937] shadow-[0_6px_0_#1F2937] overflow-hidden z-50">
            <div className="px-4 py-3.5 border-b border-[#E5E7EB]">
              <p className="text-[15px] font-extrabold text-[#1F2937] m-0 truncate">
                {displayName}
              </p>
              <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase bg-[#FFEDD5] text-[#C2410C]">
                {roleBadgeLabel}
              </span>
            </div>

            <div className="p-2 flex flex-col gap-1">
              <Link
                href={APP_ROUTES.PROFILE}
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[14px] font-bold text-[#1F2937] hover:bg-[#FFF7ED] no-underline transition-colors"
              >
                <WorkspaceNavIcon name="profile" className="w-4 h-4" />
                <span>{WORKSPACE_UI_COPY.myProfileMenuLabel}</span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[14px] font-bold text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer text-left"
              >
                <LogoutOutlineIcon className="w-4 h-4" />
                <span>{WORKSPACE_UI_COPY.logoutMenuLabel}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}