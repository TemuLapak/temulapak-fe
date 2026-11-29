'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AwningBanner } from '@/components/ui/awningbanner';
import { WorkspaceNavIcon } from '@/components/ui/WorkspaceIcons';
import { BRAND_INFO } from '@/constants/navigation';
import { APP_ROUTES } from '@/constants/routes';
import {
  WORKSPACE_SIDEBAR_BY_ROLE,
  WORKSPACE_UI_COPY,
} from '@/constants/workspace';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/types/dashboard';
import { WorkspaceNavItem } from '@/types/workspace';

interface WorkspaceSidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function isNavItemActive(pathname: string, item: WorkspaceNavItem): boolean {
  if (item.exact) {
    return pathname === item.href;
  }
  if (
    item.href === APP_ROUTES.EVENTS &&
    pathname.startsWith(APP_ROUTES.EVENT_WORKSPACE)
  ) {
    return true;
  }
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function WorkspaceSidebar({
  mobileOpen,
  onCloseMobile,
}: WorkspaceSidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();
  const activeRole: UserRole = (user?.role as UserRole) || 'msme';
  const sections =
    WORKSPACE_SIDEBAR_BY_ROLE[activeRole] ?? WORKSPACE_SIDEBAR_BY_ROLE.msme;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white">
      <div className="h-[68px] shrink-0 px-4 border-b-2 border-[#1F2937] flex items-center">
        <Link
          href={APP_ROUTES.HOME}
          onClick={onCloseMobile}
          className="inline-flex items-center w-full no-underline"
        >
          <img
            src={BRAND_INFO.logoWithTextPath}
            alt={BRAND_INFO.name}
            className="h-12 w-auto max-w-full object-contain object-left"
          />
        </Link>
      </div>

      <AwningBanner flapCount={5} size="default" colorScheme="teal" />

      <nav
        aria-label={WORKSPACE_UI_COPY.sidebarAriaLabel}
        className="flex-1 px-3 py-5 flex flex-col gap-6 overflow-y-auto"
      >
        {sections.map((section) => (
          <div key={section.id} className="flex flex-col gap-1.5">
            {section.title && (
              <p className="px-3 mb-1 text-[12px] font-bold text-[#6B7280] tracking-wide m-0">
                {section.title}
              </p>
            )}

            {section.items.map((item) => {
              const active = isNavItemActive(pathname, item);
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={onCloseMobile}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[14px] no-underline transition-colors ${
                    active
                      ? 'bg-[#F97316] text-[#1F2937] font-extrabold'
                      : 'text-[#1F2937] font-semibold hover:bg-[#FFF7ED]'
                  }`}
                >
                  <WorkspaceNavIcon name={item.icon} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[236px] shrink-0 bg-white border-r-2 border-[#1F2937]">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <button
            type="button"
            aria-label={WORKSPACE_UI_COPY.closeMenuAriaLabel}
            onClick={onCloseMobile}
            className="fixed inset-0 bg-[#1F2937]/40 cursor-pointer"
          />
          <aside className="relative w-[248px] max-w-[82vw] h-full bg-white border-r-2 border-[#1F2937] z-10">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}