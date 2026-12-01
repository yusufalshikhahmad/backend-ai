/**
 * Scrubs known API key token formats and any active in-memory session keys
 * before displaying error diagnostics or exporting chat transcripts.
 */

const SECRET_PATTERNS: readonly RegExp[] = [
  /AIza[0-9A-Za-z_-]{20,}/g,
  /sk-ant-[0-9A-Za-z_-]{12,}/g,
  /sk-or-v1-[0-9A-Za-z_-]{12,}/g,
  /sk-proj-[0-9A-Za-z_-]{12,}/g,
  /sk-[0-9A-Za-z_-]{16,}/g,
  /gsk_[0-9A-Za-z_-]{16,}/g,
  /ghp_[0-9A-Za-z]{20,}/g,
  /github_pat_[0-9A-Za-z_]{20,}/g,
  /hf_[0-9A-Za-z]{20,}/g,
  /Bearer\s+[0-9A-Za-z._-]{16,}/gi,
  /([?&](?:key|api_key|token)=)[^&\s]+/gi,
];

export function redactSecrets(input: string, activeKeys: readonly string[] = []): string {
  if (!input) return input;
  let output = input;

  for (const rawKey of activeKeys) {
    const k = rawKey.trim();
    if (k.length >= 6) {
      output = output.split(k).join('[REDACTED_KEY]');
    }
  }

  for (const pattern of SECRET_PATTERNS) {
    output = output.replace(pattern, (match, prefix?: string) => {
      if (typeof prefix === 'string' && prefix.startsWith('?') || typeof prefix === 'string' && prefix.startsWith('&')) {
        return `${prefix}[REDACTED_KEY]`;
      }
      if (match.toLowerCase().startsWith('bearer ')) {
        return 'Bearer [REDACTED_KEY]';
      }
      return '[REDACTED_KEY]';
    });
  }

  return output;
}

export function maskKeyPreview(apiKey: string): string {
  const clean = apiKey.trim();
  if (!clean) return '';
  if (clean.length <= 8) return '••••••••';
  return `${clean.slice(0, 4)}••••${clean.slice(-4)}`;
}
