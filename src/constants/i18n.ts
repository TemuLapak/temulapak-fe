import { LocaleOption, SupportedLocale } from '@/types/i18n';

export const DEFAULT_LOCALE: SupportedLocale = 'id';

export const LOCALE_STORAGE_KEY = 'temulapak_locale';

export const INTERNAL_TRANSLATE_ENDPOINT = '/api/translate';

export const SUPPORTED_LOCALES: readonly LocaleOption[] = [
  {
    code: 'id',
    shortLabel: 'ID',
    fullLabel: 'Bahasa Indonesia',
    ariaLabel: 'Ubah bahasa ke Bahasa Indonesia',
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
  en: {
    // Navbar & Footer
    'Beranda': 'Home',
    'Jelajah Event': 'Explore Events',
    'Pasang Event': 'Host an Event',
    'Keamanan': 'Trust & Safety',
    'Masuk': 'Sign In',
    'Dashboard': 'Dashboard',
    'Keluar': 'Sign Out',
    'Ubah bahasa ke Bahasa Indonesia': 'Switch language to Indonesian',
    'Switch language to English': 'Switch language to English',
    'Syarat & Kebijakan': 'Terms & Policies',
    'Privasi': 'Privacy',
    'Kontak': 'Contact',

    // Hero Section
    'Temukan Lapak,': 'Find Your Booth,',
    'Temui Panggungnya!': 'Meet Your Stage!',
    'Tempat UMKM dan penyelenggara bazar saling bertemu':
      'Where MSMEs and bazaar organizers connect',
    'Ceritakan usahamu sekali saja. Sisanya kami bantu carikan event yang cocok dengan produk, kota, dan tema yang kamu bawa.':
      'Tell us about your business once. We will help match you with events that fit your products, city, and theme.',
    'Cari Event': 'Find Events',
    'Cari UMKM': 'Find MSMEs',
    'Rekomendasi untukmu': 'Recommended for you',
    'TemuLapak · Toko digital UMKM': 'TemuLapak · Digital storefront for MSMEs',

    // Bazaar Showcase & Accordion
    'Event yang': 'Events that',
    'cocok untukmu': 'fit you best',
    'Mulai Jelajah': 'Start Exploring',
    'Jelajahi event': 'Explore events',
    'Telusuri bazar di berbagai kota, lengkap dengan jadwal, tema, dan harga booth.':
      'Browse bazaars across cities, complete with schedules, themes, and booth pricing.',
    'Saring sesuai kebutuhan': 'Filter by your needs',
    'Pilih kota, tanggal, atau tema, lalu lihat hanya acara yang relevan buat dagangan kamu.':
      'Select city, dates, or theme to view only events relevant to your products.',
    'Pantau pendaftaran': 'Track registrations',
    'Menunggu persetujuan, siap bayar, sampai lunas: semua status terlihat di satu layar.':
      'Pending approval, ready to pay, to paid: track every status on a single screen.',

    // EO Section & Steps
    'Isi booth': 'Fill your booths',
    'dengan UMKM terbaik': 'with the best MSMEs',
    'Punya bazar atau pameran? Pasang detailnya, lihat siapa saja yang tertarik, dan pilih UMKM yang membuat acaramu makin hidup.':
      'Hosting a bazaar or exhibition? List the details, review interested vendors, and pick MSMEs that bring your event to life.',
    'Buat event': 'Create event',
    'Isi tanggal, lokasi, harga, dan jumlah booth, lalu unggah banner acaramu.':
      'Enter dates, venue, pricing, and booth quota, then upload your event banner.',
    'Pilih UMKM': 'Select MSMEs',
    'Lihat profil dan produk pendaftar, lalu setujui yang paling pas dengan tema acara.':
      'Review applicant profiles and products, then approve the best fit for your event theme.',
    'Cek pembayaran': 'Track payments',
    'Pantau siapa saja yang sudah melunasi booth tanpa rekap manual.':
      'Monitor who has completed booth payments without manual spreadsheets.',

    // Trust Section & Bottom CTA
    'Serius soal': 'Serious about',
    'kepercayaan': 'trust',
    'Profil terverifikasi': 'Verified profiles',
    'Admin memeriksa identitas UMKM dan EO sebelum badge terverifikasi dipasang.':
      'Admins verify MSME and EO identities before granting a verified badge.',
    'Bayar jelas, refund jelas': 'Clear payments, clear refunds',
    'Nominal, tenggat, dan aturan pengembalian dana tertulis sejak awal.':
      'Amounts, deadlines, and refund rules are clearly stated upfront.',
    'Kesepakatan tertulis': 'Written agreements',
    'MoU melindungi UMKM sekaligus penyelenggara acara.':
      'An MoU protects both MSMEs and event organizers.',
    'Lapakmu siap buka hari ini': 'Your booth is ready to open today',
    'Daftar gratis, lengkapi profil, dan biarkan event yang tepat menghampiri.':
      'Sign up for free, complete your profile, and let the right events find you.',

    // Event Card & Themes
    'Kuliner': 'Culinary',
    'Kriya': 'Craft',
    'Tersisa': 'Remaining',
    'booth': 'booths',

    // Auth Pages
    'ke Lapakmu': 'to Your Booth',
    'Daftar': 'Register',
    'Akun Baru': 'New Account',
    'Mulai Perjalanan Bazarmu': 'Start Your Bazaar Journey',
    'Daftar Sebagai': 'Register As',
    'UMKM / Tenant': 'MSME / Tenant',
    'Pelaku Usaha': 'Business Owner',
    'Penyelenggara': 'Event Organizer',
    'Buat Akun TemuLapak': 'Create TemuLapak Account',
    'Daftar Gratis': 'Register for Free',
    'Masuk di sini': 'Sign in here',
    'Masuk Sekarang': 'Sign In Now',
    'Masuk dengan Google': 'Sign in with Google',
    'Daftar dengan Google': 'Sign up with Google',
    'Menghubungkan ke Google...': 'Connecting to Google...',
    'atau lanjutkan dengan': 'or continue with',
    'Lupa kata sandi?': 'Forgot password?',
    'Atur Ulang': 'Reset',
    'Kata Sandi': 'Password',
    'Kata Sandi Baru': 'New Password',
    'Simpan Kata Sandi Baru': 'Save New Password',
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