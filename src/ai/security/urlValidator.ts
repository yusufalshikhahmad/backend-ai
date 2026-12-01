import type { LocalizedText } from '../../types/academy';

export interface UrlValidationResult {
  ok: boolean;
  normalizedUrl?: string;
  isLocalLoopback?: boolean;
  error?: LocalizedText;
}

const LOCAL_LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

/**
 * Validates a user-configured AI provider Base URL.
 * Allows https:// for remote endpoints and http:// ONLY for local loopback runtimes (Ollama / LM Studio / vLLM).
 * Rejects javascript:, file:, data:, credentials in URL, and insecure remote http:// endpoints.
 */
export function validateProviderBaseUrl(rawUrl: string): UrlValidationResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: {
        ar: 'يرجى إدخال عنوان Base URL صالح للمزوّد.',
        en: 'Please enter a valid provider Base URL.',
      },
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      ok: false,
      error: {
        ar: 'صيغة عنوان URL غير صالحة. يجب أن يبدأ بـ https:// (أو http://localhost للتشغيل المحلي).',
        en: 'Invalid URL format. Use https:// (or http://localhost for local runtimes).',
      },
    };
  }

  if (parsed.username || parsed.password) {
    return {
      ok: false,
      error: {
        ar: 'لا تضع بيانات اعتماد أو مفاتيح داخل عنوان URL؛ أدخل المفتاح في حقل المفتاح المخصص فقط.',
        en: 'Do not embed credentials inside the URL; use the dedicated API key field.',
      },
    };
  }

  if (parsed.search || parsed.hash) {
    return {
      ok: false,
      error: {
        ar: 'أدخل عنوان Base URL نظيفاً بدون معاملات استعلام (?key=...) لتجنب تسريب المفاتيح.',
        en: 'Provide a clean Base URL without query parameters (?key=...) to avoid leaking credentials.',
      },
    };
  }

  const host = parsed.hostname.toLowerCase();
  const isLocal = LOCAL_LOOPBACK_HOSTS.has(host);

  if (parsed.protocol === 'https:') {
    return {
      ok: true,
      normalizedUrl: trimmed.replace(/\/+$/, ''),
      isLocalLoopback: isLocal,
    };
  }

  if (parsed.protocol === 'http:' && isLocal) {
    return {
      ok: true,
      normalizedUrl: trimmed.replace(/\/+$/, ''),
      isLocalLoopback: true,
    };
  }

  return {
    ok: false,
    error: {
      ar: 'لأمان مفتاحك، يُسمح فقط بـ https:// للخوادم البعيدة أو http://localhost / 127.0.0.1 للخوادم المحلية.',
      en: 'For key security, only https:// is allowed for remote hosts, or http://localhost / 127.0.0.1 for local runtimes.',
    },
  };
}

/**
 * Validates href values inside rendered Markdown links.
 * Permits relative academy routes (/lesson/..., /lab/..., /projects/...) and http(s) URLs only.
 */
export function isSafeMarkdownHref(rawHref: string): boolean {
  const trimmed = rawHref.trim();
  if (!trimmed) return false;

  // Reject ASCII control chars or backslashes used to obfuscate javascript: / data: schemes
  if (/[\u0000-\u001F\u007F\\]/.test(trimmed)) {
    return false;
  }

  // Safe internal SPA routes (block protocol-relative //evil.com)
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
