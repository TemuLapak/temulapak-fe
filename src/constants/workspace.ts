import { APP_ROUTES } from '@/constants/routes';
import { WorkspaceNavSection } from '@/types/workspace';

export const WORKSPACE_SIDEBAR_SECTIONS: readonly WorkspaceNavSection[] = [
  {
    id: 'primary',
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        href: APP_ROUTES.DASHBOARD,
        icon: 'dashboard',
        exact: true,
      },
      {
        id: 'browse-events',
        label: 'Browse events',
        href: APP_ROUTES.EVENTS,
        icon: 'events',
      },
      {
        id: 'my-registrations',
        label: 'My registrations',
        href: APP_ROUTES.MY_REGISTRATIONS,
        icon: 'registrations',
      },
      {
        id: 'payments',
        label: 'Payments',
        href: APP_ROUTES.PAYMENTS,
        icon: 'payments',
      },
    ],
  },
  {
    id: 'account',
    title: 'Account',
    items: [
      {
        id: 'verification',
        label: 'Verification',
        href: APP_ROUTES.VERIFICATION,
        icon: 'verification',
      },
      {
        id: 'business-profile',
        label: 'Business profile',
        href: APP_ROUTES.BUSINESS_PROFILE,
        icon: 'business',
      },
    ],
  },
];

export const WORKSPACE_UI_COPY = {
  sidebarAriaLabel: 'Workspace Navigation',
  openMenuAriaLabel: 'Open sidebar menu',
  closeMenuAriaLabel: 'Close sidebar menu',
  myProfileMenuLabel: 'My profile',
  logoutMenuLabel: 'Log out',
  defaultUserName: 'TemuLapak Member',
  defaultInitials: 'TL',
} as const;