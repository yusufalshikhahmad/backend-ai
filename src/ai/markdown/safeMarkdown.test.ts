import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSafeMarkdown } from './safeMarkdown';

test('parseSafeMarkdown parses headings, code blocks, lists, and safe links', () => {
  const md = [
    '## Securing `.env`',
    '',
    'Use **strict permissions** and see [Lesson 2](/lesson/aib-100-files-env-secrets).',
    '',
    '```bash',
    'chmod 600 .env',
    '```',
    '',
    '- Never commit `.env`',
    '- Commit `.env.example`',
  ].join('\n');

  const blocks = parseSafeMarkdown(md);
  assert.equal(blocks.length, 4);
  assert.equal(blocks[0].type, 'heading');
  assert.equal(blocks[1].type, 'paragraph');
  assert.equal(blocks[2].type, 'code');
  if (blocks[2].type === 'code') {
    assert.equal(blocks[2].language, 'bash');
    assert.equal(blocks[2].code, 'chmod 600 .env');
  }
  assert.equal(blocks[3].type, 'list');
});

test('parseSafeMarkdown neutralizes javascript: and data: links and treats raw HTML as plain text', () => {
  const malicious =
    'Click [bad](javascript:alert(1)) or [data](data:text/html,xss) and <script>alert(1)</script><img src=x onerror=alert(1)>';
  const blocks = parseSafeMarkdown(malicious);
  assert.equal(blocks.length, 1);
  assert.equal(blocks[0].type, 'paragraph');
  if (blocks[0].type === 'paragraph') {
    const linkTokens = blocks[0].tokens.filter((t) => t.type === 'link');
    assert.equal(linkTokens.length, 0, 'Unsafe link schemes must never emit link tokens');
    const textCombined = blocks[0].tokens.map((t) => (t.type === 'text' ? t.text : '')).join('');
    assert.ok(textCombined.includes('bad'));
    assert.ok(textCombined.includes('<script>alert(1)</script>'));
  }
});
