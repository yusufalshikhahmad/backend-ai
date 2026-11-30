import type {
  ChatProviderAdapter,
  ChatRequestOptions,
  ChatStreamChunk,
  ConnectionTestResult,
  ProviderErrorCode,
  ProviderProfile,
} from './types';
import type { LocalizedText } from '../../types/academy';
import { validateProviderBaseUrl } from '../security/urlValidator';
import { redactSecrets } from '../security/secretRedactor';
import { isAbortError, parseSseStream } from './sseParser';

export class ProviderAdapterError extends Error {
  readonly code: ProviderErrorCode;
  readonly userMessage: LocalizedText;
  readonly status?: number;

  constructor(code: ProviderErrorCode, userMessage: LocalizedText, status?: number) {
    super(userMessage.en);
    this.name = 'ProviderAdapterError';
    this.code = code;
    this.userMessage = userMessage;
    this.status = status;
  }
}

function classifyGeminiHttpError(
  status: number,
  rawBody: string,
  model: string,
  apiKey?: string
): { code: ProviderErrorCode; message: LocalizedText } {
  const safeBody = redactSecrets(rawBody.slice(0, 260), apiKey ? [apiKey] : []);
  const lower = safeBody.toLowerCase();

  if (status === 401 || status === 403 || lower.includes('api_key_invalid') || lower.includes('permission_denied')) {
    return {
      code: 'INVALID_KEY',
      message: {
        ar: 'مفتاح Google Gemini غير صالح أو لا يملك صلاحية الوصول لهذا النموذج. تحقق من المفتاح في Google AI Studio.',
        en: 'Invalid Google Gemini API key or missing permission for this model. Verify your key in Google AI Studio.',
      },
    };
  }
  if (status === 404 || lower.includes('not_found')) {
    return {
      code: 'MODEL_NOT_FOUND',
      message: {
        ar: `النموذج "${model}" غير متاح أو اسمه غير صحيح في Gemini API. جرّب gemini-4-hydrogen أو gemini-2.5-flash.`,
        en: `Model "${model}" was not found in Gemini API. Try gemini-4-hydrogen or gemini-2.5-flash.`,
      },
    };
  }
  if (status === 429 || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return {
      code: 'QUOTA_EXCEEDED',
      message: {
        ar: 'تم تجاوز حصة الاستخدام أو حد الطلبات لمفتاح Gemini (429). انتظر قليلاً أو راجع خطة الحصة في حسابك.',
        en: 'Gemini rate limit or quota exceeded (429). Wait briefly or check your Gemini quota/billing.',
      },
    };
  }
  return {
    code: 'PROVIDER_ERROR',
    message: {
      ar: `أرجع مزوّد Gemini خطأ (${status}). ${safeBody || 'تحقق من الإعدادات وحاول مجدداً.'}`,
      en: `Gemini returned HTTP ${status}. ${safeBody || 'Check your configuration and retry.'}`,
    },
  };
}

function buildGeminiPayload(options: ChatRequestOptions) {
  const systemParts: string[] = [];
  const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

  for (const msg of options.messages) {
    if (msg.role === 'system') {
      if (msg.content.trim()) systemParts.push(msg.content.trim());
    } else {
      contents.push({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      });
    }
  }

  const payload: Record<string, unknown> = {
    contents: contents.length > 0 ? contents : [{ role: 'user', parts: [{ text: 'Hello' }] }],
  };

  if (systemParts.length > 0) {
    payload.systemInstruction = {
      parts: [{ text: systemParts.join('\n\n') }],
    };
  }

  return payload;
}

export function createGeminiAdapter(fetchFn: typeof fetch = globalThis.fetch): ChatProviderAdapter {
  return {
    family: 'gemini',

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
            ar: 'أدخل مفتاح Google Gemini أولاً لاختبار الاتصال.',
            en: 'Enter your Google Gemini API key first to test the connection.',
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

      const model = profile.model.trim() || 'gemini-4-hydrogen';
      const endpoint = `${urlCheck.normalizedUrl}/models/${encodeURIComponent(model)}:generateContent`;

      try {
        const res = await fetchFn(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': key,
          },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: 'Reply with OK.' }] }],
          }),
          signal,
        });

        const latencyMs = Date.now() - start;
        if (!res.ok) {
          const errText = await res.text().catch(() => '');
          const classified = classifyGeminiHttpError(res.status, errText, model, key);
          return {
            ok: false,
            latencyMs,
            errorCode: classified.code,
            userMessage: classified.message,
          };
        }

        return {
          ok: true,
          latencyMs,
          resolvedModel: model,
          userMessage: {
            ar: `تم الاتصال بنجاح بمزوّد Google Gemini (${model}) خلال ${latencyMs} مللي ثانية.`,
            en: `Connected to Google Gemini (${model}) in ${latencyMs}ms.`,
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
          errorCode: 'NETWORK_ERROR',
          userMessage: {
            ar: 'تعذّر الوصول إلى خادم Google Gemini. تحقق من اتصالك بالإنترنت أو إعدادات الشبكة.',
            en: 'Unable to reach Google Gemini API. Check your internet connection or network rules.',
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
          ar: 'يرجى إدخال مفتاح Google Gemini في إعدادات المزوّد قبل إرسال الرسالة.',
          en: 'Please enter your Google Gemini API key in Provider Settings before sending.',
        });
      }

      const urlCheck = validateProviderBaseUrl(options.profile.baseUrl);
      if (!urlCheck.ok || !urlCheck.normalizedUrl) {
        throw new ProviderAdapterError('INVALID_BASE_URL', urlCheck.error!);
      }

      const model = options.profile.model.trim() || 'gemini-4-hydrogen';
      const endpoint = `${urlCheck.normalizedUrl}/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`;

      let res: Response;
      try {
        res = await fetchFn(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': key,
          },
          body: JSON.stringify(buildGeminiPayload(options)),
          signal: options.signal,
        });
      } catch (err) {
        if (isAbortError(err)) {
          throw new ProviderAdapterError('ABORTED', {
            ar: 'تم إيقاف التوليد.',
            en: 'Generation stopped.',
          });
        }
        throw new ProviderAdapterError('NETWORK_ERROR', {
          ar: 'فشل الاتصال الشبكي بواجهة Gemini API.',
          en: 'Network error while connecting to Gemini API.',
        });
      }

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        const classified = classifyGeminiHttpError(res.status, errText, model, key);
        throw new ProviderAdapterError(classified.code, classified.message, res.status);
      }

      let fullText = '';
      let usage: ChatStreamChunk['usage'] | undefined;

      if (res.body) {
        try {
          await parseSseStream(
            res.body,
            (data) => {
              if (!data || data === '[DONE]') return;
              try {
                const parsed = JSON.parse(data) as {
                  candidates?: Array<{
                    content?: { parts?: Array<{ text?: string }> };
                  }>;
                  usageMetadata?: {
                    promptTokenCount?: number;
                    candidatesTokenCount?: number;
                  };
                };
                const parts = parsed.candidates?.[0]?.content?.parts ?? [];
                let delta = '';
                for (const part of parts) {
                  if (typeof part.text === 'string') delta += part.text;
                }
                if (parsed.usageMetadata) {
                  usage = {
                    inputTokens: parsed.usageMetadata.promptTokenCount,
                    outputTokens: parsed.usageMetadata.candidatesTokenCount,
                  };
                }
                if (delta) {
                  fullText += delta;
                  onChunk({ delta, usage });
                }
              } catch {
                // Ignore non-JSON keepalive frames
              }
            },
            options.signal
          );
        } catch (err) {
          if (isAbortError(err)) {
            onChunk({ delta: '', done: true, usage });
            return { fullText, usage };
          }
          throw err;
        }
      } else {
        const json = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const delta =
          json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
        fullText = delta;
        if (delta) onChunk({ delta });
      }

      onChunk({ delta: '', done: true, usage });
      return { fullText, usage };
    },
  };
}
