import { GOOGLE_TRANSLATE_CONFIG } from '@/constants/i18n';
import { SupportedLocale, TranslationProviderSource } from '@/types/i18n';

interface GoogleCloudV2Item {
  translatedText: string;
}

interface GoogleCloudV2Response {
  data?: {
    translations?: GoogleCloudV2Item[];
  };
  error?: {
    code: number;
    message: string;
  };
}

export interface GoogleTranslationResult {
  translations: string[];
  source: Extract<TranslationProviderSource, 'google-cloud-v2' | 'google-gtx'>;
}

const MYMEMORY_API_URL = 'https://api.mymemory.translated.net/get';

function decodeHtmlEntities(text: string): string {
  const entities: Record<string, string> = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&apos;': "'",
    '&#39;': "'",
    '&#x27;': "'",
  };
  return text.replace(
    /&amp;|&lt;|&gt;|&quot;|&apos;|&#39;|&#x27;/g,
    (entity) => entities[entity]
  );
}

function chunkArray<T>(items: T[], chunkSize: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += chunkSize) {
    chunks.push(items.slice(i, i + chunkSize));
  }
  return chunks;
}

async function requestCloudV2Translation(
  texts: string[],
  targetLang: SupportedLocale,
  sourceLang: SupportedLocale,
  apiKey: string
): Promise<string[]> {
  const endpoint =
    process.env.GOOGLE_TRANSLATE_API_URL ||
    GOOGLE_TRANSLATE_CONFIG.CLOUD_V2_API_URL;

  const batches = chunkArray(texts, GOOGLE_TRANSLATE_CONFIG.MAX_BATCH_SIZE);
  const translatedResults: string[] = [];

  for (const batch of batches) {
    const url = `${endpoint}?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        q: batch,
        source: sourceLang,
        target: targetLang,
        format: GOOGLE_TRANSLATE_CONFIG.FORMAT,
      }),
      cache: 'no-store',
    });

    const payload = (await response.json()) as GoogleCloudV2Response;

    if (!response.ok || payload.error) {
      throw new Error(
        payload.error?.message ||
          `Google Cloud Translate responded with status ${response.status}`
      );
    }

    const translations = payload.data?.translations;
    if (!translations || translations.length !== batch.length) {
      throw new Error('Invalid translation payload length from Google Cloud V2');
    }

    translatedResults.push(
      ...translations.map((item) => decodeHtmlEntities(item.translatedText))
    );
  }

  return translatedResults;
}

async function translateSingleWithMyMemory(
  text: string,
  targetLang: SupportedLocale,
  sourceLang: SupportedLocale
): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed) {
    return text;
  }

  try {
    const params = new URLSearchParams({
      q: trimmed,
      langpair: `${sourceLang}|${targetLang}`,
      de: 'temulapak.app@gmail.com',
    });

    const response = await fetch(`${MYMEMORY_API_URL}?${params.toString()}`, {
      method: 'GET',
      cache: 'no-store',
    });

    if (!response.ok) {
      return text;
    }

    const data = (await response.json()) as {
      responseStatus?: number;
      responseData?: { translatedText?: string };
    };

    if (data.responseStatus !== 200 || !data.responseData?.translatedText) {
      return text;
    }

    return decodeHtmlEntities(data.responseData.translatedText);
  } catch {
    return text;
  }
}

async function requestFreeTranslation(
  texts: string[],
  targetLang: SupportedLocale,
  sourceLang: SupportedLocale
): Promise<string[]> {
  return Promise.all(
    texts.map((text) =>
      translateSingleWithMyMemory(text, targetLang, sourceLang)
    )
  );
}

export async function requestGoogleTranslation(
  texts: string[],
  targetLang: SupportedLocale,
  sourceLang: SupportedLocale
): Promise<GoogleTranslationResult> {
  if (texts.length === 0 || sourceLang === targetLang) {
    return { translations: [...texts], source: 'google-gtx' };
  }

  const rawKey = process.env.GOOGLE_TRANSLATE_API_KEY?.trim() ?? '';
  const hasValidKey =
    rawKey.length > 0 && rawKey !== 'your_google_cloud_translation_api_key';

  if (hasValidKey) {
    try {
      const translations = await requestCloudV2Translation(
        texts,
        targetLang,
        sourceLang,
        rawKey
      );
      return { translations, source: 'google-cloud-v2' };
    } catch (cloudError) {
      console.warn('[Translate Cloud V2 Fallback]:', cloudError);
    }
  }

  const translations = await requestFreeTranslation(
    texts,
    targetLang,
    sourceLang
  );
  return { translations, source: 'google-gtx' };
}