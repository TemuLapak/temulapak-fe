import { BazaarEvent } from '@/types/event';
import {
  AccordionFeatureItem,
  EoStepItem,
  HeroContent,
  TrustPillarItem,
  WatermarkPosition,
} from '@/types/landing';
import { APP_ROUTES } from './routes';

export const HERO_CONTENT: HeroContent = {
  badge: 'Find · Match · Grow',
  titleHighlight: 'Find Your Booth,',
  titleMain: 'Meet Your Stage!',
  subtitleBold: 'Where MSMEs and bazaar organizers connect',
  description:
    'Tell us about your business once. We will help you find events that match your products, city, and theme.',
  primaryCta: { label: 'Find Events', href: APP_ROUTES.LOGIN },
  secondaryCta: { label: 'Find MSMEs', href: APP_ROUTES.EO_SECTION },
  tickerHeader: 'Recommended for you',
  tickerFooter: 'TemuLapak · Digital storefront for MSMEs',
};

export const FALLBACK_FEATURED_EVENTS: BazaarEvent[] = [
  {
    id: 'evt-1',
    slug: 'pasar-rasa-nusantara-jogja',
    title: 'Nusantara Flavors Market',
    theme: 'Food',
    city: 'Yogyakarta',
    dateLabel: 'Dec 12–14, 2026',
    boothPriceFormatted: 'Rp 1.250.000',
    remainingQuota: 8,
    cardAccentHex: '#0F766E',
    rotationDeg: -4,
  },
  {
    id: 'evt-2',
    slug: 'lokal-wardrobe-week-bandung',
    title: 'Lokal Wardrobe Week',
    theme: 'Fashion',
    city: 'Bandung',
    dateLabel: 'Dec 19–21, 2026',
    boothPriceFormatted: 'Rp 1.750.000',
    remainingQuota: 5,
    cardAccentHex: '#F97316',
    rotationDeg: 4,
  },
  {
    id: 'evt-3',
    slug: 'pesta-kriya-senayan-jakarta',
    title: 'Craft & Ceramics Fair',
    theme: 'Craft',
    city: 'Jakarta',
    dateLabel: 'Dec 26–28, 2026',
    boothPriceFormatted: 'Rp 1.500.000',
    remainingQuota: 11,
    cardAccentHex: '#FDBA74',
    rotationDeg: 0,
  },
];

export const BAZAAR_SHOWCASE_CONTENT = {
  headingAccent: 'Events that',
  headingMain: 'fit you best',
  ctaLabel: 'Start Exploring',
  ctaHref: APP_ROUTES.LOGIN,
} as const;

export const BAZAAR_ACCORDION_ITEMS: AccordionFeatureItem[] = [
  {
    id: 'explore-events',
    title: 'Explore events',
    description:
      'Browse bazaars across cities, with schedules, themes, and booth pricing.',
    variant: 'c1',
    defaultOpen: true,
  },
  {
    id: 'filter-needs',
    title: 'Filter by your needs',
    description:
      'Choose a city, date, or theme to find events that fit your products.',
    variant: 'c2',
  },
  {
    id: 'track-status',
    title: 'Track applications',
    description:
      'Track every status in one place, from pending approval to payment completed.',
    variant: 'c3',
  },
];

export const EO_SECTION_CONTENT = {
  headingAccent: 'Fill your booths',
  headingMain: 'with the best MSMEs',
  description:
    'Hosting a bazaar or exhibition? Share the details, review interested vendors, and choose MSMEs that bring your event to life.',
  ctaLabel: 'Host an Event',
  ctaHref: APP_ROUTES.LOGIN,
} as const;

export const EO_STEPS: EoStepItem[] = [
  {
    stepNumber: 1,
    title: 'Create an event',
    description:
      'Add dates, venue, pricing, and booth capacity, then upload your event banner.',
    awningVariant: 'teal',
    offsetTopPx: 0,
  },
  {
    stepNumber: 2,
    title: 'Select MSMEs',
    description:
      'Review applicants’ profiles and products, then approve those that best fit your event.',
    awningVariant: 'orange',
    offsetTopPx: 28,
  },
  {
    stepNumber: 3,
    title: 'Track payments',
    description:
      'See who has paid for their booths without tracking everything manually.',
    awningVariant: 'teal',
    offsetTopPx: 0,
  },
];

export const TRUST_SECTION_CONTENT = {
  headingPrefix: 'Serious about',
  headingAccent: 'trust',
} as const;

export const TRUST_PILLARS: TrustPillarItem[] = [
  {
    id: 'verified-profile',
    title: 'Verified profiles',
    description:
      'Admins verify MSME and event organizer identities before granting a verified badge.',
    iconType: 'shield',
  },
  {
    id: 'clear-payment',
    title: 'Clear payments, clear refunds',
    description:
      'Payment amounts, deadlines, and refund rules are clearly stated upfront.',
    iconType: 'payment',
  },
  {
    id: 'written-mou',
    title: 'Written agreements',
    description: 'An MoU protects both MSMEs and event organizers.',
    iconType: 'document',
  },
];

export const BOTTOM_CTA_CONTENT = {
  title: 'Your booth is ready to open',
  description:
    'Sign up for free, complete your profile, and let the right events find you.',
  ctaLabel: 'Sign Up for Free',
  ctaHref: APP_ROUTES.REGISTER,
} as const;

export const BAZAAR_WATERMARKS: WatermarkPosition[] = [
  { id: 'wm-1', left: '3%', top: '8%', sizePx: 70, rotateDeg: -12 },
  { id: 'wm-2', left: '22%', top: '70%', sizePx: 56, rotateDeg: 10 },
  { id: 'wm-3', left: '42%', top: '6%', sizePx: 60, rotateDeg: 8 },
  { id: 'wm-4', left: '48%', top: '78%', sizePx: 80, rotateDeg: -8 },
  { id: 'wm-5', left: '66%', top: '4%', sizePx: 72, rotateDeg: -15 },
  { id: 'wm-6', left: '90%', top: '12%', sizePx: 64, rotateDeg: 14 },
  { id: 'wm-7', left: '92%', top: '72%', sizePx: 78, rotateDeg: -6 },
  { id: 'wm-8', left: '8%', top: '88%', sizePx: 50, rotateDeg: 6 },
];