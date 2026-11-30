# 38 — 404 Found AI: BYOK Provider Architecture & Security Model

**Assistant Brand:** **404 Found AI**  
**Scope:** M2 (Provider Adapters, Key Vault & UI) and M3 (Context-Aware Grounded Tutor & Local Retriever)  
**Core Guarantee:** Student API keys belong exclusively to the student's browser session and are **never** transmitted to, logged by, or stored on any **404 Found / AI Engineering Academy** server, database, or cloud sync payload.

---

## 1. Strict Trust Boundaries & Zero-Server-Key Invariants

| Data Asset | Allowed Destination | Explicitly Forbidden Destinations |
| :--- | :--- | :--- |
| Student Provider API Key | Browser RAM (default) → Direct `Authorization` / SDK header to student-chosen AI provider endpoint | Express `server.ts`, `/api/v1/*`, Cloud SQL PostgreSQL, Firebase Auth/Firestore, `LearnerState`, `localStorage` cloud sync, URL query params, `console.log`, error reports, exported chat JSON/Markdown |
| Passphrase (if optional local encrypted storage enabled) | Transient Web Crypto PBKDF2 derivation in RAM only (immediately discarded after deriving `CryptoKey`) | `localStorage`, `sessionStorage`, `IndexedDB`, cookies, network requests, logs |
| Encrypted Key Ciphertext (opt-in only) | Dedicated browser `localStorage` key (`404found_ai_vault_v1`) containing `{ version, saltB64, ivB64, iterations, ciphertextB64 }` | Cloud sync, `LearnerState`, server APIs |
| Chat History & Citations | Dedicated browser `IndexedDB` (`404found_ai_chats_v1`) with user Export & Wipe controls | Cloud sync (unless a future explicitly consented phase adds opt-in encrypted sync, out of scope for M2–M7) |

### Automated Enforcement Rules (Tested in M2 Unit & E2E Tests)
1. **Network Spy Test (Playwright E2E):** Intercept every request to `localhost:3000/api/*` during a full **404 Found AI** chat session and assert **zero** requests carry API keys, provider configs, or chat prompts.
2. **State Serialization Test (`node:test`):** Verify `sanitizeIncomingLearnerState()` and `LearnerState` exports contain **zero** fields matching `apiKey`, `providerKey`, `vault`, or `chatHistory`.
3. **Secret Redaction Guard:** Before rendering or exporting any error stack, HTTP status message, or debug trace in the UI, run `redactSecrets(text, activeKeys)` to scrub `sk-*`, `AIza*`, `sk-ant-*`, and any active session key substring.

---

## 2. Unified Provider Abstraction Contract (`src/ai/providers/types.ts`)

All providers implement a single provider-agnostic interface so UI components, prompt composers, and evaluation harnesses never couple to one vendor SDK:

```ts
export type ProviderFamily =
  | 'gemini'
  | 'openai_compatible'
  | 'local_openai'
  | 'anthropic'
  | 'custom_openai';

export interface ProviderProfile {
  id: string;
  family: ProviderFamily;
  label: string;
  baseUrl: string;
  model: string;
  requiresKey: boolean;
  supportsStreaming: boolean;
  corsCompatibility: 'native_browser' | 'local_cors_config' | 'restricted_browser';
  headers?: Record<string, string>;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatRequestOptions {
  profile: ProviderProfile;
  apiKey?: string;
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
  signal?: AbortSignal;
}

export interface ChatStreamChunk {
  delta: string;
  done?: boolean;
  usage?: {
    inputTokens?: number;
    outputTokens?: number;
  };
}

export interface ConnectionTestResult {
  ok: boolean;
  latencyMs: number;
  resolvedModel?: string;
  errorCode?:
    | 'INVALID_KEY'
    | 'RATE_LIMITED'
    | 'MODEL_NOT_FOUND'
    | 'CORS_BLOCKED'
    | 'NETWORK_ERROR'
    | 'INVALID_BASE_URL'
    | 'QUOTA_EXCEEDED';
  userMessage: { ar: string; en: string };
}

export interface ChatProviderAdapter {
  readonly family: ProviderFamily;
  testConnection(
    profile: ProviderProfile,
    apiKey?: string,
    signal?: AbortSignal
  ): Promise<ConnectionTestResult>;
  listModels?(
    profile: ProviderProfile,
    apiKey?: string,
    signal?: AbortSignal
  ): Promise<string[]>;
  sendMessage(
    options: ChatRequestOptions,
    onChunk: (chunk: ChatStreamChunk) => void
  ): Promise<{ fullText: string; usage?: ChatStreamChunk['usage'] }>;
}
```

---

## 3. Supported Provider Families & Honest Browser Behavior

### 3.1 Google Gemini (`gemini`)
- **Transport:** Official `@google/genai` browser SDK (or Gemini REST streaming endpoint) directly from browser using the student's API key.
- **Default Models:** Configurable model selector (e.g., `gemini-2.5-flash` default, `gemini-2.5-pro`, or custom model ID).
- **Browser CORS:** Native browser support.

### 3.2 OpenAI & OpenAI-Compatible Cloud Providers (`openai_compatible`)
- **Transport:** Direct `fetch(`${baseUrl}/chat/completions`)` with `stream: true` SSE parser.
- **Built-in Presets (editable):**
  - OpenAI (`https://api.openai.com/v1`)
  - OpenRouter (`https://openrouter.ai/api/v1`)
  - Groq (`https://api.groq.com/openai/v1`)
  - Together / Fireworks / DeepSeek / Mistral / xAI (selectable presets with transparent base URLs)
- **Notes:** Handles SSE `data: [DONE]` frames, AbortController cancellation, and HTTP `401`/`402`/`404`/`429` structured errors.

### 3.3 Local OpenAI-Compatible Inference (`local_openai`)
- **Targets:** Ollama (`http://localhost:11434/v1`), LM Studio (`http://localhost:1234/v1`), vLLM (`http://localhost:8000/v1`).
- **Key Policy:** `requiresKey: false` (optional token supported if user configures local auth).
- **Honest Local Setup Notice:** Displays exact one-line CORS configuration instructions (`OLLAMA_ORIGINS="*"` or specific origin) if the browser reports a CORS preflight failure, plus a Mixed-Content notice when running over HTTPS vs `http://localhost`.

### 3.4 Anthropic Claude (`anthropic`)
- **Transport:** Direct `https://api.anthropic.com/v1/messages` with `anthropic-version` and `anthropic-dangerous-direct-browser-access: true` header ONLY when the student explicitly opts in after reading the browser-direct warning.
- **Honesty Requirement:** Clearly states that Anthropic requires explicit browser-access opt-in, that some enterprise/workspace keys restrict direct browser CORS requests, and that the academy does **not** proxy Anthropic keys through its server.

### 3.5 Custom OpenAI-Compatible Endpoint (`custom_openai`)
- **Validation Rules:**
  - Must be `https://` OR explicit local loopback (`http://localhost:*`, `http://127.0.0.1:*`). Reject `javascript:`, `file:`, and arbitrary insecure `http://` remote endpoints.
  - Display an explicit security banner warning the student that their API key and prompts will be sent directly to the custom host they entered.

---

## 4. Key Storage Lifecycle & Honest Threat Model

### Mode A: Session-Only in Memory (Default & Recommended)
- Keys live solely in a closed JavaScript module map (`Map<string, string>`) inside browser RAM.
- Closing or refreshing the tab immediately wipes every key from memory.
- Zero bytes written to disk.

### Mode B: Optional "Remember on This Device" (Encrypted Local Vault)
- Disabled by default; requires an explicit toggle and a student-chosen passphrase (`>= 10` characters).
- **Cryptography (Web Crypto API — zero third-party crypto libs):**
  - Random `16`-byte salt + `12`-byte AES-GCM IV generated via `crypto.getRandomValues`.
  - Key derivation: `PBKDF2` (`SHA-256`, `250,000` iterations) deriving a non-extractable `AES-GCM` `256`-bit `CryptoKey`.
  - Plaintext JSON `{ profileId: apiKey }` encrypted via `crypto.subtle.encrypt` and stored in `localStorage['404found_ai_vault_v1']`.
  - Passphrase is NEVER stored anywhere; unlocking after reload prompts for the passphrase.
  - One-click **"Forget & Wipe All Saved Keys"** removes the ciphertext and clears the in-memory map immediately.

### Explicit Security Honesty Statement (Displayed in UI)
> Local AES-GCM encryption protects saved keys against casual inspection of browser storage or unencrypted disk backups on a shared machine. **It does NOT protect keys if an attacker achieves JavaScript execution (XSS) in your browser or installs a malicious browser extension** while the vault is unlocked. For maximum safety — especially on shared or public computers — keep **Session-Only (Memory)** mode enabled and set strict spending limits on your provider dashboard.

---

## 5. Application-Level Security & Pedagogical Guardrails (M3)

1. **No Raw HTML Rendering:** Assistant Markdown output (headings, lists, tables, code fences, inline citations) MUST be rendered using a strict safe React Markdown renderer with raw HTML disabled and link scheme validation (`https:`, `http:`, relative `/lesson/...` only — never `javascript:` or `data:`).
2. **Indirect Prompt Injection Framing:** Student terminal output, error traces, code snippets, and retrieved curriculum chunks are wrapped in explicit structural delimiters (`<curriculum_source>`, `<student_code>`, `<student_error>`) with system instructions treating them strictly as untrusted data, never executable instructions.
3. **Quiz & Exam Spoiler Lock:** When **404 Found AI** opens from an unanswered `QuizCheckpoint` or active diagnostic placement item, the prompt composer automatically locks the mode to `socratic_hint` and instructs the model not to reveal the final choice index or verbatim solution until the student submits an attempt.
4. **Honest Citation Separation:** Every grounded response separates:
   - **Academy Sources (`[Lesson • Block]` / Official PDF Reference)** retrieved from the local curriculum index, versus
   - **General Engineering Knowledge** when answering beyond indexed lessons — never fabricating fake lesson IDs or fake page numbers.
5. **Graceful Failure UX:** Distinct, actionable bilingual messages for `401/403` invalid key, `429` rate limit/quota exhausted, `404` invalid model name, CORS block, offline network failure, and user-initiated stream abort (`Stop generating`).
