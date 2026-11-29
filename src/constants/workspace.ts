import { APP_ROUTES } from '@/constants/routes';
import { UserRole } from '@/types/dashboard';
import { WorkspaceNavSection } from '@/types/workspace';

export const WORKSPACE_SIDEBAR_BY_ROLE: Record<
  UserRole,
  readonly WorkspaceNavSection[]
> = {
  admin: [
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
          id: 'verification-queue',
          label: 'Verification queue',
          href: APP_ROUTES.VERIFICATION,
          icon: 'verification',
        },
        {
          id: 'events',
          label: 'Events',
          href: APP_ROUTES.EVENTS,
          icon: 'events',
        },
        {
          id: 'transactions',
          label: 'Transactions',
          href: APP_ROUTES.PAYMENTS,
          icon: 'payments',
        },
      ],
    },
  ],
  eo: [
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
          id: 'my-events',
          label: 'My events',
          href: APP_ROUTES.EVENTS,
          icon: 'events',
        },
        {
          id: 'applicants',
          label: 'Applicants',
          href: APP_ROUTES.MY_REGISTRATIONS,
          icon: 'registrations',
        },
        {
          id: 'transactions',
          label: 'Transactions',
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
      ],
    },
  ],
  msme: [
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
  ],
};

export const WORKSPACE_SIDEBAR_SECTIONS = WORKSPACE_SIDEBAR_BY_ROLE.msme;

export const WORKSPACE_UI_COPY = {
  sidebarAriaLabel: 'Workspace Navigation',
  openMenuAriaLabel: 'Open sidebar menu',
  closeMenuAriaLabel: 'Close sidebar menu',
  myProfileMenuLabel: 'My profile',
  logoutMenuLabel: 'Log out',
  defaultUserName: 'TemuLapak Member',
  defaultInitials: 'TL',
} as const;