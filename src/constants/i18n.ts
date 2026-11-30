import { LocaleOption, SupportedLocale } from '@/types/i18n';

export const DEFAULT_LOCALE: SupportedLocale = 'en';

export const LOCALE_STORAGE_KEY = 'temulapak_locale_v2';

export const INTERNAL_TRANSLATE_ENDPOINT = '/api/translate';

export const SUPPORTED_LOCALES: readonly LocaleOption[] = [
  {
    code: 'id',
    shortLabel: 'ID',
    fullLabel: 'Indonesian',
    ariaLabel: 'Switch language to Indonesian',
  },
  {
    code: 'en',
    shortLabel: 'EN',
    fullLabel: 'English',
    ariaLabel: 'Switch language to English',
  },
] as const;

export const UI_TERM_OVERRIDES: Partial<
  Record<SupportedLocale, Record<string, string>>
> = {
  id: {
    Home: 'Beranda',
    'Explore Events': 'Jelajah Event',
    'Host an Event': 'Pasang Event',
    'Trust & Safety': 'Keamanan',
    'Sign In': 'Masuk',
    Dashboard: 'Dashboard Lapak',
    'Sign Out': 'Keluar',
    'Language selection': 'Pilihan Bahasa',
    'Find · Match · Grow': 'Find · Match · Grow',
    'Find Your Booth,': 'Temukan Lapak,',
    'Meet Your Stage!': 'Temui Panggungnya!',
    'Where MSMEs and bazaar organizers connect':
      'Tempat UMKM dan penyelenggara bazar saling bertemu',
    'Tell us about your business once. We will help you find events that match your products, city, and theme.':
      'Ceritakan usahamu sekali saja. Sisanya kami bantu carikan event yang cocok dengan produk, kota, dan tema yang kamu bawa.',
    'Find Events': 'Cari Event',
    'Find MSMEs': 'Cari UMKM',
    'Recommended for you': 'Rekomendasi untukmu',
    'TemuLapak · Digital storefront for MSMEs':
      'TemuLapak · Toko digital UMKM',
    'Events that': 'Event yang',
    'fit you best': 'cocok untukmu',
    'Start Exploring': 'Mulai Jelajah',
    'Explore events': 'Jelajahi event',
    'Browse bazaars across cities, with schedules, themes, and booth pricing.':
      'Telusuri bazar di berbagai kota, lengkap dengan jadwal, tema, dan harga booth.',
    'Filter by your needs': 'Saring sesuai kebutuhan',
    'Choose a city, date, or theme to find events that fit your products.':
      'Pilih kota, tanggal, atau tema, lalu lihat hanya acara yang relevan buat dagangan kamu.',
    'Track applications': 'Pantau pendaftaran',
    'Track every status in one place, from pending approval to payment completed.':
      'Menunggu persetujuan, siap bayar, sampai lunas: semua status terlihat di satu layar.',
    'Fill your booths': 'Isi booth',
    'with the best MSMEs': 'dengan UMKM terbaik',
    'Hosting a bazaar or exhibition? Share the details, review interested vendors, and choose MSMEs that bring your event to life.':
      'Punya bazar atau pameran? Pasang detailnya, lihat siapa saja yang tertarik, dan pilih UMKM yang membuat acaramu makin hidup.',
    'Create an event': 'Buat event',
    'Add dates, venue, pricing, and booth capacity, then upload your event banner.':
      'Isi tanggal, lokasi, harga, dan jumlah booth, lalu unggah banner acaramu.',
    'Select MSMEs': 'Pilih UMKM',
    'Review applicants’ profiles and products, then approve those that best fit your event.':
      'Lihat profil dan produk pendaftar, lalu setujui yang paling pas dengan tema acara.',
    'Track payments': 'Cek pembayaran',
    'See who has paid for their booths without tracking everything manually.':
      'Pantau siapa saja yang sudah melunasi booth tanpa rekap manual.',
    'Serious about': 'Serius soal',
    trust: 'kepercayaan',
    'Verified profiles': 'Profil terverifikasi',
    'Admins verify MSME and event organizer identities before granting a verified badge.':
      'Admin memeriksa identitas UMKM dan EO sebelum badge terverifikasi dipasang.',
    'Clear payments, clear refunds': 'Bayar jelas, refund jelas',
    'Payment amounts, deadlines, and refund rules are clearly stated upfront.':
      'Nominal, tenggat, dan aturan pengembalian dana tertulis sejak awal.',
    'Written agreements': 'Kesepakatan tertulis',
    'An MoU protects both MSMEs and event organizers.':
      'MoU melindungi UMKM sekaligus penyelenggara acara.',
    'Your booth is ready to open': 'Lapakmu siap buka hari ini',
    'Sign up for free, complete your profile, and let the right events find you.':
      'Daftar gratis, lengkapi profil, dan biarkan event yang tepat menghampiri.',
    'Sign Up for Free': 'Daftar Gratis',
    Food: 'Kuliner',
    Craft: 'Kriya',
    remaining: 'sisa',
    'Nusantara Flavors Market': 'Pasar Rasa Nusantara',
    'Craft & Ceramics Fair': 'Pesta Kriya & Keramik',
    'Dec 12–14, 2026': '12–14 Des 2026',
    'Dec 19–21, 2026': '19–21 Des 2026',
    'Dec 26–28, 2026': '26–28 Des 2026',
    'Refunds and MoU': 'Refund dan MoU',
    'Privacy Policy': 'Kebijakan Privasi',
    'Contact Us': 'Hubungi Kami',
  },
};

export const GOOGLE_TRANSLATE_CONFIG = {
  CLOUD_V2_API_URL: 'https://translation.googleapis.com/language/translate/v2',
  GTX_API_URL: 'https://translate.googleapis.com/translate_a/single',
  GTX_CLIENT: 'gtx',
  FORMAT: 'text',
  MAX_BATCH_SIZE: 50,
} as const;

export function isSupportedLocale(value: unknown): value is SupportedLocale {
  return (
    typeof value === 'string' &&
    SUPPORTED_LOCALES.some((item) => item.code === value)
  );
}