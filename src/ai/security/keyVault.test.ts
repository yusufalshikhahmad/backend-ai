import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createKeyVault,
  decryptKeysMap,
  encryptKeysMap,
  VAULT_STORAGE_KEY,
  type StorageLike,
} from './keyVault';
import { validateProviderBaseUrl, isSafeMarkdownHref } from './urlValidator';
import { redactSecrets, maskKeyPreview } from './secretRedactor';

function createMemoryStorage(): StorageLike {
  const store = new Map<string, string>();
  return {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => {
      store.set(k, v);
    },
    removeItem: (k) => {
      store.delete(k);
    },
  };
}

test('KeyVault defaults to session-only memory and writes zero bytes to storage', () => {
  const mem = createMemoryStorage();
  const vault = createKeyVault(mem);
  vault.setSessionKey('profile-gemini', 'AIzaSyFakeKey123456789012345678');

  assert.equal(vault.getSessionKey('profile-gemini'), 'AIzaSyFakeKey123456789012345678');
  assert.equal(vault.hasEncryptedVault(), false);
  assert.equal(mem.getItem(VAULT_STORAGE_KEY), null);
});

test('KeyVault AES-GCM encrypts/decrypts with passphrase, rejects wrong passphrase, and never stores plaintext', async () => {
  const mem = createMemoryStorage();
  const vault = createKeyVault(mem);
  const secretKey = 'AIzaSySuperSecretStudentKey987654321';
  vault.setSessionKey('profile-gemini', secretKey);

  // Use low iterations in unit test for speed while testing exact PBKDF2/AES-GCM flow
  await vault.saveToEncryptedVault('my-strong-passphrase-2026', 10_000);
  const storedRaw = mem.getItem(VAULT_STORAGE_KEY);
  assert.ok(storedRaw, 'Encrypted blob should exist in storage');
  assert.equal(storedRaw.includes(secretKey), false, 'Plaintext API key must NEVER appear in storage');
  assert.equal(
    storedRaw.includes('my-strong-passphrase-2026'),
    false,
    'Passphrase must NEVER appear in storage'
  );

  // Clear RAM and verify wrong passphrase fails
  vault.clearSessionKeys();
  assert.equal(vault.getSessionKey('profile-gemini'), '');
  await assert.rejects(
    () => vault.unlockEncryptedVault('wrong-passphrase-1234'),
    /Incorrect passphrase/
  );

  // Unlock with correct passphrase restores key
  const count = await vault.unlockEncryptedVault('my-strong-passphrase-2026');
  assert.equal(count, 1);
  assert.equal(vault.getSessionKey('profile-gemini'), secretKey);

  // Wipe deletes both RAM and encrypted local blob
  vault.wipeAllKeysAndVault();
  assert.equal(vault.getSessionKey('profile-gemini'), '');
  assert.equal(vault.hasEncryptedVault(), false);
});

test('encryptKeysMap rejects short passphrases and decryptKeysMap detects tampered ciphertext', async () => {
  await assert.rejects(
    () => encryptKeysMap({ a: 'secret' }, 'short', 10_000),
    /at least 10 characters/
  );

  const blob = await encryptKeysMap({ a: 'sk-test-1234567890123456' }, 'valid-passphrase-99', 10_000);
  const tampered = { ...blob, ciphertextB64: 'AAAA' + blob.ciphertextB64.slice(4) };
  await assert.rejects(() => decryptKeysMap(tampered, 'valid-passphrase-99'));
});

test('validateProviderBaseUrl allows HTTPS and localhost loopback, rejects insecure remote HTTP and unsafe schemes', () => {
  assert.equal(validateProviderBaseUrl('https://api.openai.com/v1/').normalizedUrl, 'https://api.openai.com/v1');
  assert.equal(validateProviderBaseUrl('http://localhost:11434/v1').ok, true);
  assert.equal(validateProviderBaseUrl('http://127.0.0.1:8000/v1').ok, true);

  assert.equal(validateProviderBaseUrl('http://api.openai.com/v1').ok, false);
  assert.equal(validateProviderBaseUrl('javascript:alert(1)').ok, false);
  assert.equal(validateProviderBaseUrl('file:///etc/passwd').ok, false);
  assert.equal(validateProviderBaseUrl('https://user:pass@api.example.com/v1').ok, false);
  assert.equal(validateProviderBaseUrl('https://api.example.com/v1?key=secret').ok, false);
});

test('isSafeMarkdownHref permits internal academy routes and http(s), blocks javascript/data/protocol-relative', () => {
  assert.equal(isSafeMarkdownHref('/lesson/aib-100-linux-files-terminal'), true);
  assert.equal(isSafeMarkdownHref('https://docs.python.org/3/'), true);
  assert.equal(isSafeMarkdownHref('javascript:alert(1)'), false);
  assert.equal(isSafeMarkdownHref('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeMarkdownHref('//evil.example.com/phish'), false);
});

test('redactSecrets scrubs provider token patterns and active session keys', () => {
  const activeKey = 'custom-token-xyz-999888';
  const raw = `Error with AIzaSyAbCdEfGhIjKlMnOpQrStUvWxYz12 and sk-proj-1234567890abcdef and Bearer eyJhbGciOiJIUzI1NiJ9.payload and ${activeKey}`;
  const scrubbed = redactSecrets(raw, [activeKey]);

  assert.equal(scrubbed.includes('AIzaSy'), false);
  assert.equal(scrubbed.includes('sk-proj-'), false);
  assert.equal(scrubbed.includes('eyJhbGci'), false);
  assert.equal(scrubbed.includes(activeKey), false);
  assert.ok(scrubbed.includes('[REDACTED_KEY]'));
  assert.equal(maskKeyPreview('AIzaSy1234567890WXYZ'), 'AIza••••WXYZ');
});
