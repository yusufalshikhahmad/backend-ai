import type {
  ChatProviderAdapter,
  ChatRequestOptions,
  ChatStreamChunk,
  ConnectionTestResult,
  ProviderErrorCode,
  ProviderFamily,
  ProviderProfile,
} from './types';
import type { LocalizedText } from '../../types/academy';
import { validateProviderBaseUrl } from '../security/urlValidator';
import { redactSecrets } from '../security/secretRedactor';
import { isAbortError, parseSseStream } from './sseParser';
import { ProviderAdapterError } from './geminiAdapter';

function classifyOpenAiError(
  status: number,
  rawBody: string,
  profile: ProviderProfile,
  apiKey?: string
): { code: ProviderErrorCode; message: LocalizedText } {
  const safeBody = redactSecrets(rawBody.slice(0, 260), apiKey ? [apiKey] : []);

  if (status === 401 || status === 403) {
    return {
      code: 'INVALID_KEY',
      message: {
        ar: `مفتاح API غير صالح أو مرفوض من ${profile.label} (${status}). تحقق من المفتاح وصلاحياته.`,
        en: `Invalid or unauthorized API key for ${profile.label} (${status}). Verify your key and permissions.`,
      },
    };
  }
  if (status === 404) {
    return {
      code: 'MODEL_NOT_FOUND',
      message: {
        ar: `النموذج "${profile.model}" أو نقطة النهاية غير موجودة لدى ${profile.label} (404). تحقق من اسم النموذج و Base URL.`,
        en: `Model "${profile.model}" or endpoint was not found at ${profile.label} (404). Verify model ID and Base URL.`,
      },
    };
  }
  if (status === 429 || status === 402) {
    return {
      code: status === 402 ? 'QUOTA_EXCEEDED' : 'RATE_LIMITED',
      message: {
        ar: `تم تجاوز حد الطلبات أو نفاد الرصيد لدى ${profile.label} (${status}).`,
        en: `Rate limit reached or insufficient quota/credits at ${profile.label} (${status}).`,
      },
    };
  }

  return {
    code: 'PROVIDER_ERROR',
    message: {
      ar: `أرجع ${profile.label} خطأ (${status}). ${safeBody || 'تحقق من الإعدادات وحاول مجدداً.'}`,
      en: `${profile.label} returned HTTP ${status}. ${safeBody || 'Verify settings and retry.'}`,
    },
  };
}

function buildCorsOrNetworkError(profile: ProviderProfile, isLocal: boolean): {
  code: ProviderErrorCode;
  message: LocalizedText;
} {
  if (isLocal || profile.family === 'local_openai') {
    return {
      code: 'CORS_BLOCKED',
      message: {
        ar: `تعذّر الاتصال بالخادم المحلي (${profile.baseUrl}). تأكد من تشغيله وتفعيل CORS للمتصفح — مثلاً في Ollama اضبط OLLAMA_ORIGINS="*" ثم أعد تشغيله.`,
        en: `Could not reach local runtime (${profile.baseUrl}). Ensure it is running with browser CORS enabled — e.g. for Ollama set OLLAMA_ORIGINS="*" and restart.`,
      },
    };
  }
  return {
    code: 'CORS_BLOCKED',
    message: {
      ar: `فشل الاتصال المباشر من المتصفح إلى ${profile.label}. قد يكون المزوّد يمنع طلبات CORS المباشرة أو أن الشبكة غير متصلة. لن نمرّر مفتاحك عبر خادم الأكاديمية أبداً.`,
      en: `Direct browser request to ${profile.label} failed (possible CORS restriction or offline network). We never proxy your API key through the academy server.`,
    },
  };
}

export function createOpenAiCompatibleAdapter(
  family: Extract<ProviderFamily, 'openai_compatible' | 'local_openai' | 'custom_openai'>,
  fetchFn: typeof fetch = globalThis.fetch
): ChatProviderAdapter {
  return {
    family,

    async testConnection(
      profile: ProviderProfile,
      apiKey?: string,
      signal?: AbortSignal
    ): Promise<ConnectionTestResult> {
      const start = Date.now();
      const key = apiKey?.trim() ?? '';
      if (profile.requiresKey && !key) {
        return {
          ok: false,
          latencyMs: 0,
          errorCode: 'MISSING_KEY',
          userMessage: {
            ar: `أدخل مفتاح ${profile.label} أولاً لاختبار الاتصال.`,
            en: `Enter your ${profile.label} API key first to test the connection.`,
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

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (key) {
        headers.Authorization = `Bearer ${key}`;
      }

      const endpoint = `${urlCheck.normalizedUrl}/chat/completions`;

      try {
        const res = await fetchFn(endpoint, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            model: profile.model.trim(),
            messages: [{ role: 'user', content: 'Reply with OK.' }],
            max_tokens: 8,
            stream: false,
          }),
          signal,
        });

        const latencyMs = Date.now() - start;
        if (!res.ok) {
          const errText = await res.text().catch(() => '');
          const classified = classifyOpenAiError(res.status, errText, profile, key);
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
          resolvedModel: profile.model.trim(),
          userMessage: {
            ar: `تم الاتصال بنجاح بـ ${profile.label} (${profile.model.trim()}) خلال ${latencyMs} مللي ثانية.`,
            en: `Connected to ${profile.label} (${profile.model.trim()}) in ${latencyMs}ms.`,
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
        const netErr = buildCorsOrNetworkError(profile, Boolean(urlCheck.isLocalLoopback));
        return {
          ok: false,
          latencyMs,
          errorCode: netErr.code,
          userMessage: netErr.message,
        };
      }
    },

    async sendMessage(
      options: ChatRequestOptions,
      onChunk: (chunk: ChatStreamChunk) => void
    ): Promise<{ fullText: string; usage?: ChatStreamChunk['usage'] }> {
      const key = options.apiKey?.trim() ?? '';
      if (options.profile.requiresKey && !key) {
        throw new ProviderAdapterError('MISSING_KEY', {
          ar: `يرجى إدخال مفتاح ${options.profile.label} في إعدادات المزوّد قبل إرسال الرسالة.`,
          en: `Please enter your ${options.profile.label} API key in Provider Settings before sending.`,
        });
      }

      const urlCheck = validateProviderBaseUrl(options.profile.baseUrl);
      if (!urlCheck.ok || !urlCheck.normalizedUrl) {
        throw new ProviderAdapterError('INVALID_BASE_URL', urlCheck.error!);
      }

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (key) {
        headers.Authorization = `Bearer ${key}`;
      }

      const endpoint = `${urlCheck.normalizedUrl}/chat/completions`;
      let res: Response;
      try {
        res = await fetchFn(endpoint, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            model: options.profile.model.trim(),
            messages: options.messages,
            stream: options.profile.supportsStreaming,
            ...(typeof options.temperature === 'number' ? { temperature: options.temperature } : {}),
            ...(typeof options.maxTokens === 'number' ? { max_tokens: options.maxTokens } : {}),
          }),
          signal: options.signal,
        });
      } catch (err) {
        if (isAbortError(err)) {
          throw new ProviderAdapterError('ABORTED', {
            ar: 'تم إيقاف التوليد.',
            en: 'Generation stopped.',
          });
        }
        const netErr = buildCorsOrNetworkError(options.profile, Boolean(urlCheck.isLocalLoopback));
        throw new ProviderAdapterError(netErr.code, netErr.message);
      }

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        const classified = classifyOpenAiError(res.status, errText, options.profile, key);
        throw new ProviderAdapterError(classified.code, classified.message, res.status);
      }

      let fullText = '';
      let usage: ChatStreamChunk['usage'] | undefined;
      const contentType = res.headers.get('content-type') ?? '';

      if (res.body && contentType.includes('text/event-stream')) {
        try {
          await parseSseStream(
            res.body,
            (data) => {
              if (!data || data === '[DONE]') return;
              try {
                const parsed = JSON.parse(data) as {
                  choices?: Array<{ delta?: { content?: string | null } }>;
                  usage?: { prompt_tokens?: number; completion_tokens?: number };
                };
                const delta = parsed.choices?.[0]?.delta?.content ?? '';
                if (parsed.usage) {
                  usage = {
                    inputTokens: parsed.usage.prompt_tokens,
                    outputTokens: parsed.usage.completion_tokens,
                  };
                }
                if (delta) {
                  fullText += delta;
                  onChunk({ delta, usage });
                }
              } catch {
                // Ignore partial/keepalive frames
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
          choices?: Array<{ message?: { content?: string } }>;
          usage?: { prompt_tokens?: number; completion_tokens?: number };
        };
        const delta = json.choices?.[0]?.message?.content ?? '';
        if (json.usage) {
          usage = {
            inputTokens: json.usage.prompt_tokens,
            outputTokens: json.usage.completion_tokens,
          };
        }
        fullText = delta;
        if (delta) onChunk({ delta, usage });
      }

      onChunk({ delta: '', done: true, usage });
      return { fullText, usage };
    },
  };
}
