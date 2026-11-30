import type {
  ChatProviderAdapter,
  ChatRequestOptions,
  ChatStreamChunk,
  ConnectionTestResult,
  ProviderProfile,
} from './types';
import { validateProviderBaseUrl } from '../security/urlValidator';
import { redactSecrets } from '../security/secretRedactor';
import { isAbortError, parseSseStream } from './sseParser';
import { ProviderAdapterError } from './geminiAdapter';

const ANTHROPIC_VERSION = '2023-06-01';

function buildAnthropicMessages(options: ChatRequestOptions) {
  const systemParts: string[] = [];
  const messages: Array<{ role: 'user' | 'assistant'; content: string }> = [];

  for (const m of options.messages) {
    if (m.role === 'system') {
      if (m.content.trim()) systemParts.push(m.content.trim());
    } else {
      messages.push({ role: m.role, content: m.content });
    }
  }

  return {
    system: systemParts.join('\n\n') || undefined,
    messages: messages.length > 0 ? messages : [{ role: 'user' as const, content: 'Hello' }],
  };
}

export function createAnthropicAdapter(fetchFn: typeof fetch = globalThis.fetch): ChatProviderAdapter {
  return {
    family: 'anthropic',

    async testConnection(
      profile: ProviderProfile,
      apiKey?: string,
      signal?: AbortSignal
    ): Promise<ConnectionTestResult> {
      const start = Date.now();
      const key = apiKey?.trim() ?? '';
      if (!key) {
        return {
          ok: false,
          latencyMs: 0,
          errorCode: 'MISSING_KEY',
          userMessage: {
            ar: 'أدخل مفتاح Anthropic أولاً لاختبار الاتصال.',
            en: 'Enter your Anthropic API key first to test the connection.',
          },
        };
      }

      if (!profile.anthropicBrowserOptIn) {
        return {
          ok: false,
          latencyMs: 0,
          errorCode: 'ANTHROPIC_OPT_IN_REQUIRED',
          userMessage: {
            ar: 'يتطلب الاتصال المباشر بـ Anthropic من المتصفح تفعيل خيار الموافقة الصريحة أدناه (بدون تمرير مفتاحك عبر خادمنا).',
            en: 'Direct browser access to Anthropic requires checking the explicit browser-access opt-in below (we never proxy your key).',
          },
        };
      }

      const urlCheck = validateProviderBaseUrl(profile.baseUrl);
      if (!urlCheck.ok || !urlCheck.normalizedUrl) {
        return {
          ok: false,
          latencyMs: 0,
          errorCode: 'INVALID_BASE_URL',
          userMessage: urlCheck.error!,
        };
      }

      try {
        const res = await fetchFn(`${urlCheck.normalizedUrl}/messages`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': key,
            'anthropic-version': ANTHROPIC_VERSION,
            'anthropic-dangerous-direct-browser-access': 'true',
          },
          body: JSON.stringify({
            model: profile.model.trim(),
            max_tokens: 8,
            messages: [{ role: 'user', content: 'Reply with OK.' }],
          }),
          signal,
        });

        const latencyMs = Date.now() - start;
        if (!res.ok) {
          const errText = redactSecrets((await res.text().catch(() => '')).slice(0, 240), [key]);
          if (res.status === 401 || res.status === 403) {
            return {
              ok: false,
              latencyMs,
              errorCode: 'INVALID_KEY',
              userMessage: {
                ar: 'مفتاح Anthropic غير صالح أو لا يسمح بالاتصال المباشر من المتصفح.',
                en: 'Invalid Anthropic API key or direct browser access is disallowed for this key.',
              },
            };
          }
          if (res.status === 404) {
            return {
              ok: false,
              latencyMs,
              errorCode: 'MODEL_NOT_FOUND',
              userMessage: {
                ar: `النموذج "${profile.model}" غير متاح في حسابك لدى Anthropic (404).`,
                en: `Model "${profile.model}" was not found for your Anthropic account (404).`,
              },
            };
          }
          if (res.status === 429) {
            return {
              ok: false,
              latencyMs,
              errorCode: 'RATE_LIMITED',
              userMessage: {
                ar: 'تم تجاوز حد الطلبات في Anthropic (429). انتظر قليلاً ثم أعد المحاولة.',
                en: 'Anthropic rate limit reached (429). Please wait and retry.',
              },
            };
          }
          return {
            ok: false,
            latencyMs,
            errorCode: 'PROVIDER_ERROR',
            userMessage: {
              ar: `أرجع Anthropic خطأ (${res.status}). ${errText}`,
              en: `Anthropic returned HTTP ${res.status}. ${errText}`,
            },
          };
        }

        return {
          ok: true,
          latencyMs,
          resolvedModel: profile.model.trim(),
          userMessage: {
            ar: `تم الاتصال المباشر بنجاح بـ Anthropic (${profile.model.trim()}) خلال ${latencyMs} مللي ثانية.`,
            en: `Connected directly to Anthropic (${profile.model.trim()}) in ${latencyMs}ms.`,
          },
        };
      } catch (err) {
        const latencyMs = Date.now() - start;
        if (isAbortError(err)) {
          return {
            ok: false,
            latencyMs,
            errorCode: 'ABORTED',
            userMessage: { ar: 'تم إلغاء اختبار الاتصال.', en: 'Connection test cancelled.' },
          };
        }
        return {
          ok: false,
          latencyMs,
          errorCode: 'CORS_BLOCKED',
          userMessage: {
            ar: 'تعذّر الاتصال المباشر بـ Anthropic من المتصفح (قد تكون سياسة CORS مقيدة). يمكنك استخدام OpenRouter أو Gemini كبديل مباشر دون إرسال مفتاحك لخادمنا.',
            en: 'Direct browser connection to Anthropic was blocked (CORS or network policy). You can use OpenRouter or Gemini directly without ever sending keys to our server.',
          },
        };
      }
    },

    async sendMessage(
      options: ChatRequestOptions,
      onChunk: (chunk: ChatStreamChunk) => void
    ): Promise<{ fullText: string; usage?: ChatStreamChunk['usage'] }> {
      const key = options.apiKey?.trim() ?? '';
      if (!key) {
        throw new ProviderAdapterError('MISSING_KEY', {
          ar: 'يرجى إدخال مفتاح Anthropic أولاً.',
          en: 'Please enter your Anthropic API key first.',
        });
      }

      if (!options.profile.anthropicBrowserOptIn) {
        throw new ProviderAdapterError('ANTHROPIC_OPT_IN_REQUIRED', {
          ar: 'فعّل خيار الموافقة على الاتصال المباشر لـ Anthropic في إعدادات المزوّد أولاً.',
          en: 'Enable the explicit Anthropic direct-browser opt-in in Provider Settings first.',
        });
      }

      const urlCheck = validateProviderBaseUrl(options.profile.baseUrl);
      if (!urlCheck.ok || !urlCheck.normalizedUrl) {
        throw new ProviderAdapterError('INVALID_BASE_URL', urlCheck.error!);
      }

      const { system, messages } = buildAnthropicMessages(options);

      let res: Response;
      try {
        res = await fetchFn(`${urlCheck.normalizedUrl}/messages`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': key,
            'anthropic-version': ANTHROPIC_VERSION,
            'anthropic-dangerous-direct-browser-access': 'true',
          },
          body: JSON.stringify({
            model: options.profile.model.trim(),
            max_tokens: options.maxTokens ?? 1536,
            ...(system ? { system } : {}),
            messages,
            stream: true,
          }),
          signal: options.signal,
        });
      } catch (err) {
        if (isAbortError(err)) {
          throw new ProviderAdapterError('ABORTED', { ar: 'تم إيقاف التوليد.', en: 'Generation stopped.' });
        }
        throw new ProviderAdapterError('CORS_BLOCKED', {
          ar: 'فشل الاتصال المباشر بـ Anthropic من المتصفح بسبب CORS أو الشبكة.',
          en: 'Direct browser request to Anthropic failed due to CORS or network restrictions.',
        });
      }

      if (!res.ok) {
        const errText = redactSecrets((await res.text().catch(() => '')).slice(0, 240), [key]);
        if (res.status === 401 || res.status === 403) {
          throw new ProviderAdapterError(
            'INVALID_KEY',
            {
              ar: 'مفتاح Anthropic غير صالح أو مرفوض.',
              en: 'Invalid or rejected Anthropic API key.',
            },
            res.status
          );
        }
        if (res.status === 429) {
          throw new ProviderAdapterError(
            'RATE_LIMITED',
            {
              ar: 'تم تجاوز حد الطلبات في Anthropic (429).',
              en: 'Anthropic rate limit exceeded (429).',
            },
            res.status
          );
        }
        throw new ProviderAdapterError(
          'PROVIDER_ERROR',
          {
            ar: `أرجع Anthropic خطأ (${res.status}). ${errText}`,
            en: `Anthropic returned HTTP ${res.status}. ${errText}`,
          },
          res.status
        );
      }

      let fullText = '';
      if (res.body) {
        try {
          await parseSseStream(
            res.body,
            (data) => {
              if (!data || data === '[DONE]') return;
              try {
                const parsed = JSON.parse(data) as {
                  type?: string;
                  delta?: { type?: string; text?: string };
                };
                if (parsed.type === 'content_block_delta' && parsed.delta?.text) {
                  fullText += parsed.delta.text;
                  onChunk({ delta: parsed.delta.text });
                }
              } catch {
                // Ignore keepalives
              }
            },
            options.signal
          );
        } catch (err) {
          if (isAbortError(err)) {
            onChunk({ delta: '', done: true });
            return { fullText };
          }
          throw err;
        }
      }

      onChunk({ delta: '', done: true });
      return { fullText };
    },
  };
}
