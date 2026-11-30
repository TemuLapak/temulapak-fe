import { FooterLink, NavItem } from '@/types/navigation';
import { APP_ROUTES } from './routes';

export const BRAND_INFO = {
  name: 'TemuLapak',
  tagline: 'Find Your Booth, Meet Your Stage!',
  description:
    'A curated platform that transparently connects MSMEs with verified bazaar organizers.',
  iconPath: '/logo.svg',
  appleIconPath: '/apple-touch-icon.png',
  logoWithTextPath: '/logowtext.svg',
} as const;

export const MAIN_NAV_ITEMS: NavItem[] = [
  {
    id: 'home',
    label: 'Home',
    href: APP_ROUTES.HOME,
    segment: null,
  },
  {
    id: 'explore',
    label: 'Explore Events',
    href: APP_ROUTES.EVENT_SECTION,
    segment: 'event',
  },
  {
    id: 'eo',
    label: 'Host an Event',
    href: APP_ROUTES.EO_SECTION,
    segment: 'host-event',
  },
  {
    id: 'trust',
    label: 'Trust & Safety',
    href: APP_ROUTES.TRUST_SECTION,
    segment: 'aman',
  },
];

export const FOOTER_LINKS: FooterLink[] = [
  { id: 'refund', label: 'Refunds and MoU', href: APP_ROUTES.REFUND_MOU },
  { id: 'privacy', label: 'Privacy Policy', href: APP_ROUTES.PRIVACY },
  { id: 'contact', label: 'Contact Us', href: APP_ROUTES.CONTACT },
];

export const NAVBAR_SCROLL_CONFIG = {
  TOP_VISIBILITY_THRESHOLD_PX: 80,
  SCROLL_DIRECTION_DELTA_PX: 8,
} as const;