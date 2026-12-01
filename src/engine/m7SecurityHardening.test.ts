import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSafeMarkdown } from '../ai/markdown/safeMarkdown';
import { isSafeMarkdownHref, validateProviderBaseUrl } from '../ai/security/urlValidator';
import { redactSecrets } from '../ai/security/secretRedactor';
import { sanitizeIncomingLearnerState } from './syncMerge';
import { parsePublicGitHubRepoUrl } from './githubVerifier';

test('M7 Security Fuzz: safeMarkdown neutralizes XSS payloads, obfuscated schemes, and raw HTML tags', () => {
  const xssPayloads = [
    '[click](javascript:alert(1))',
    '[click](JAVASCRIPT:alert(1))',
    '[click](java\tscript:alert(1))',
    '[click](data:text/html,<script>alert(1)</script>)',
    '[click](vbscript:msgbox(1))',
    '[click](//evil.example/phish)',
    '[click](https://example.com\\@evil.com)',
    '<script>alert("xss")</script> مرحباً',
    '<img src=x onerror=alert(1)>',
    '<svg onload=alert(1)>',
  ];

  for (const payload of xssPayloads) {
    const blocks = parseSafeMarkdown(payload);
    const serialized = JSON.stringify(blocks);
    // Must NEVER emit a link token with any unsafe scheme or protocol-relative URL
    for (const block of blocks) {
      if ('tokens' in block) {
        for (const tok of block.tokens) {
          if (tok.type === 'link') {
            assert.fail(`Unsafe link token emitted for payload "${payload}": ${tok.href}`);
          }
        }
      }
    }
    assert.ok(serialized.length > 0);
  }

  // Valid internal & HTTPS links remain functional
  assert.equal(isSafeMarkdownHref('/lesson/aib-304-latency-vram-kv-quantization'), true);
  assert.equal(isSafeMarkdownHref('https://docs.vllm.ai/en/latest/'), true);
  assert.equal(isSafeMarkdownHref('java\tscript:alert(1)'), false);
  assert.equal(isSafeMarkdownHref('javascript:void(0)'), false);
  assert.equal(isSafeMarkdownHref('//evil.com/steal'), false);
});

test('M7 Security Fuzz: sanitizeIncomingLearnerState blocks prototype pollution and scrubs accidental API secrets', () => {
  const maliciousPayload = JSON.parse(`{
    "apiKey": "AIzaSyFakeSecretKey1234567890123456789",
    "encryptedVault": { "ciphertext": "abc" },
    "completedBlockIds": {
      "__proto__": ["pwn"],
      "constructor": ["pwn"],
      "aib-100-linux-files-terminal": ["b1"]
    },
    "reflections": {
      "prototype": "bad",
      "aib-100-linux-files-terminal": "My Gemini key AIzaSyFakeSecretKey1234567890123456789 and OpenAI sk-proj-secret1234567890123456 and GH ghp_123456789012345678901234567890 and HF hf_abcdefghijklmnopqrstuvwxyz1234"
    },
    "projects": {
      "linux-ai-service-scaffold": {
        "completedMilestones": ["ms-1"],
        "completedDeliverables": [],
        "artifactUrl": "https://github.com/student/repo",
        "reflectionNote": "token sk-ant-12345678901234567890"
      }
    }
  }`);

  const sanitized = sanitizeIncomingLearnerState(maliciousPayload);
  const jsonOut = JSON.stringify(sanitized);

  assert.equal(Object.prototype.hasOwnProperty.call(sanitized, 'apiKey'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(sanitized, 'encryptedVault'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(sanitized.completedBlockIds, '__proto__'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(sanitized.completedBlockIds, 'constructor'), false);
  assert.deepEqual(sanitized.completedBlockIds['aib-100-linux-files-terminal'], ['b1']);

  assert.equal(jsonOut.includes('AIzaSyFakeSecretKey'), false);
  assert.equal(jsonOut.includes('sk-proj-secret'), false);
  assert.equal(jsonOut.includes('ghp_1234567890'), false);
  assert.equal(jsonOut.includes('hf_abcdefghij'), false);
  assert.equal(jsonOut.includes('sk-ant-1234567890'), false);
  assert.ok(sanitized.reflections['aib-100-linux-files-terminal'].includes('[REDACTED_SECRET]'));
});

test('M7 Security Fuzz: secretRedactor strips all major AI & Git token patterns', () => {
  const raw =
    'Errors: AIzaSyTestKey12345678901234567890 | sk-proj-AbCdEf1234567890 | sk-ant-AbCdEf1234567890 | ghp_123456789012345678901234 | hf_123456789012345678901234 | Bearer eyJhbGciOiJIUzI1NiJ9.abcdef';
  const scrubbed = redactSecrets(raw, ['my-custom-session-key']);
  assert.equal(scrubbed.includes('AIzaSy'), false);
  assert.equal(scrubbed.includes('sk-proj-'), false);
  assert.equal(scrubbed.includes('sk-ant-'), false);
  assert.equal(scrubbed.includes('ghp_'), false);
  assert.equal(scrubbed.includes('hf_'), false);
  assert.equal(scrubbed.includes('eyJhbGci'), false);
});

test('M7 Security Fuzz: BYOK provider URL and GitHub verifier strictly reject SSRF & insecure schemes', () => {
  const badProviderUrls = [
    'http://api.openai.com/v1',
    'http://169.254.169.254/latest/meta-data',
    'file:///etc/passwd',
    'javascript:alert(1)',
    'https://user:pass@api.openai.com/v1',
    'https://api.openai.com/v1?api_key=sk-123',
  ];
  for (const url of badProviderUrls) {
    assert.equal(validateProviderBaseUrl(url).ok, false, `Expected provider URL to fail: ${url}`);
  }
  assert.equal(validateProviderBaseUrl('http://localhost:11434/v1').ok, true);
  assert.equal(validateProviderBaseUrl('https://api.openai.com/v1').ok, true);

  const badGithubUrls = [
    'http://github.com/owner/repo',
    'https://127.0.0.1/owner/repo',
    'https://169.254.169.254/latest/meta-data',
    'https://github.com.evil.com/owner/repo',
    'https://user:pass@github.com/owner/repo',
    'https://github.com/../etc/passwd',
  ];
  for (const url of badGithubUrls) {
    assert.equal(parsePublicGitHubRepoUrl(url).valid, false, `Expected GitHub URL to fail: ${url}`);
  }
  assert.equal(parsePublicGitHubRepoUrl('https://github.com/yusufalshikhahmad/backend-ai').valid, true);
});

test('M7 Polish: safeMarkdown parses GFM tables and display/inline LaTeX math without false-positive currency matching or XSS', () => {
  const md = [
    '| Tokenizer | Arabic Fertility | Notes |',
    '| --- | :---: | --- |',
    '| **GPT-4o** | `1.45` | [Safe](/lesson/nlp-d-arabic-tokenization-fertility) |',
    '| *BadLink* | $O(N^2)$ | [XSS](javascript:alert(1)) |',
    '',
    '$$\\text{Attention}(Q,K,V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V$$',
    '',
    'Cost is $10 per million tokens, while $\\sum_{i=1}^{k} \\frac{1}{60 + r_i}$ computes RRF.',
  ].join('\n');

  const blocks = parseSafeMarkdown(md);
  const table = blocks.find((b) => b.type === 'table');
  assert.ok(table && table.type === 'table', 'Expected GFM table block');
  assert.equal(table.headers.length, 3);
  assert.equal(table.rows.length, 2);

  // Verify safe internal link preserved and javascript: link neutralized inside table cells
  const row0Cell2 = table.rows[0][2];
  assert.ok(row0Cell2.some((t) => t.type === 'link' && t.href === '/lesson/nlp-d-arabic-tokenization-fertility'));
  const row1Cell2 = table.rows[1][2];
  assert.equal(row1Cell2.some((t) => t.type === 'link'), false);

  // Verify display math block formatted with Unicode √ and /
  const displayMath = blocks.find((b) => b.type === 'math');
  assert.ok(displayMath && displayMath.type === 'math', 'Expected display math block');
  assert.ok(displayMath.display.includes('√(d_k)'));
  assert.ok(displayMath.display.includes('Attention(Q,K,V)'));

  // Verify paragraph has inline math with ∑ and does NOT turn $10 into math
  const para = blocks.find((b) => b.type === 'paragraph');
  assert.ok(para && para.type === 'paragraph');
  const mathTokens = para.tokens.filter((t) => t.type === 'math');
  assert.equal(mathTokens.length, 1);
  assert.ok(mathTokens[0].type === 'math' && mathTokens[0].display.includes('∑'));
  assert.ok(para.tokens.some((t) => t.type === 'text' && t.text.includes('$10')));
});

