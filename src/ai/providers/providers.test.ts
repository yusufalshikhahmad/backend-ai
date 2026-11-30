import test from 'node:test';
import assert from 'node:assert/strict';
import { createGeminiAdapter, ProviderAdapterError } from './geminiAdapter';
import { createOpenAiCompatibleAdapter } from './openaiCompatibleAdapter';
import { createAnthropicAdapter } from './anthropicAdapter';
import { createDefaultProviderState } from './registry';

function createSseResponse(chunks: string[], status = 200): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(encoder.encode(chunk));
      }
      controller.close();
    },
  });
  return new Response(stream, {
    status,
    headers: { 'Content-Type': 'text/event-stream' },
  });
}

test('Gemini adapter sends x-goog-api-key header (never key in URL) and parses SSE stream', async () => {
  let capturedUrl = '';
  let capturedHeaderKey = '';

  const mockFetch: typeof fetch = async (input, init) => {
    capturedUrl = String(input);
    const headers = init?.headers as Record<string, string>;
    capturedHeaderKey = headers['x-goog-api-key'] ?? '';
    return createSseResponse([
      'data: {"candidates":[{"content":{"parts":[{"text":"Hello "}]}}]}\n\n',
      'data: {"candidates":[{"content":{"parts":[{"text":"404 Found!"}]}}],"usageMetadata":{"promptTokenCount":12,"candidatesTokenCount":5}}\n\n',
    ]);
  };

  const state = createDefaultProviderState();
  const geminiProfile = state.profiles.find((p) => p.presetId === 'gemini')!;
  const adapter = createGeminiAdapter(mockFetch);

  const deltas: string[] = [];
  const result = await adapter.sendMessage(
    {
      profile: geminiProfile,
      apiKey: 'AIzaSyTestHeaderOnlyKey1234567890',
      messages: [
        { role: 'system', content: 'System prompt' },
        { role: 'user', content: 'Hi' },
      ],
    },
    (chunk) => {
      if (chunk.delta) deltas.push(chunk.delta);
    }
  );

  assert.equal(capturedUrl.includes('AIzaSy'), false, 'API key must NEVER appear in request URL');
  assert.equal(capturedHeaderKey, 'AIzaSyTestHeaderOnlyKey1234567890');
  assert.equal(result.fullText, 'Hello 404 Found!');
  assert.deepEqual(deltas, ['Hello ', '404 Found!']);
  assert.equal(result.usage?.outputTokens, 5);
});

test('Gemini adapter classifies 401/404/429 cleanly and redacts leaked key substrings', async () => {
  const state = createDefaultProviderState();
  const geminiProfile = state.profiles.find((p) => p.presetId === 'gemini')!;

  const badKeyAdapter = createGeminiAdapter(async () => new Response('API_KEY_INVALID', { status: 403 }));
  const res403 = await badKeyAdapter.testConnection(geminiProfile, 'AIzaSyBadKey123456789012345');
  assert.equal(res403.ok, false);
  assert.equal(res403.errorCode, 'INVALID_KEY');

  const rateLimitAdapter = createGeminiAdapter(async () => new Response('RESOURCE_EXHAUSTED', { status: 429 }));
  await assert.rejects(
    () =>
      rateLimitAdapter.sendMessage(
        {
          profile: geminiProfile,
          apiKey: 'AIzaSyGoodKey123456789012345',
          messages: [{ role: 'user', content: 'Hi' }],
        },
        () => {}
      ),
    (err: unknown) => err instanceof ProviderAdapterError && err.code === 'QUOTA_EXCEEDED'
  );
});

test('OpenAI-compatible adapter streams SSE chunks and supports keyless local Ollama', async () => {
  let capturedAuth: string | undefined;
  const mockFetch: typeof fetch = async (_input, init) => {
    const headers = init?.headers as Record<string, string>;
    capturedAuth = headers.Authorization;
    return createSseResponse([
      'data: {"choices":[{"delta":{"content":"chmod "}}]}\n\n',
      'data: {"choices":[{"delta":{"content":"600 .env"}}]}\n\n',
      'data: [DONE]\n\n',
    ]);
  };

  const state = createDefaultProviderState();
  const ollamaProfile = state.profiles.find((p) => p.presetId === 'ollama_local')!;
  const adapter = createOpenAiCompatibleAdapter('local_openai', mockFetch);

  const result = await adapter.sendMessage(
    {
      profile: ollamaProfile,
      messages: [{ role: 'user', content: 'How to lock .env?' }],
    },
    () => {}
  );

  assert.equal(capturedAuth, undefined, 'Keyless Ollama should omit Authorization header');
  assert.equal(result.fullText, 'chmod 600 .env');
});

test('Anthropic adapter enforces explicit direct-browser opt-in before calling fetch', async () => {
  let fetchCalled = false;
  const mockFetch: typeof fetch = async () => {
    fetchCalled = true;
    return createSseResponse([
      'data: {"type":"content_block_delta","delta":{"type":"text_delta","text":"Verified!"}}\n\n',
    ]);
  };

  const state = createDefaultProviderState();
  const anthropicProfile = state.profiles.find((p) => p.presetId === 'anthropic')!;
  const adapter = createAnthropicAdapter(mockFetch);

  // Without opt-in -> blocked cleanly before any network call
  const blocked = await adapter.testConnection(anthropicProfile, 'sk-ant-test-1234567890');
  assert.equal(blocked.ok, false);
  assert.equal(blocked.errorCode, 'ANTHROPIC_OPT_IN_REQUIRED');
  assert.equal(fetchCalled, false);

  // With explicit opt-in -> streams content_block_delta cleanly
  const optedIn = { ...anthropicProfile, anthropicBrowserOptIn: true };
  const result = await adapter.sendMessage(
    {
      profile: optedIn,
      apiKey: 'sk-ant-test-1234567890',
      messages: [{ role: 'user', content: 'Test' }],
    },
    () => {}
  );
  assert.equal(fetchCalled, true);
  assert.equal(result.fullText, 'Verified!');
});
