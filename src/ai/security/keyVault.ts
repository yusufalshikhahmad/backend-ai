/**
 * 404 Found AI — BYOK Key Vault
 *
 * Default mode: Session-only in browser RAM (closed Map, zero bytes on disk).
 * Optional opt-in mode: "Remember on this device" encrypted via Web Crypto API
 * (PBKDF2 SHA-256 250,000 iterations + AES-GCM 256-bit) using a student-chosen passphrase.
 *
 * Security invariants:
 * - Keys are NEVER written to LearnerState, cloud sync payloads, or /api/v1/* endpoints.
 * - The passphrase is NEVER persisted anywhere; it lives only transiently during key derivation.
 * - Local encryption does NOT defend against active XSS or malicious browser extensions while unlocked;
 *   this limitation is surfaced honestly in the UI.
 */

export const VAULT_STORAGE_KEY = '404found_ai_vault_v1';
export const MIN_VAULT_PASSPHRASE_LENGTH = 10;
export const PBKDF2_ITERATIONS = 250_000;

export interface EncryptedVaultBlob {
  version: 1;
  kdf: 'PBKDF2-SHA256';
  iterations: number;
  cipher: 'AES-GCM-256';
  saltB64: string;
  ivB64: string;
  ciphertextB64: string;
  updatedAt: number;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getWebCrypto(): Crypto {
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.subtle) {
    return globalThis.crypto;
  }
  throw new Error('Web Crypto API is unavailable in this runtime.');
}

function bytesToBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64');
  }
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(b64, 'base64'));
  }
  const binary = atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

async function deriveAesKey(
  passphrase: string,
  salt: Uint8Array,
  iterations: number
): Promise<CryptoKey> {
  const cryptoApi = getWebCrypto();
  const encoder = new TextEncoder();
  const keyMaterial = await cryptoApi.subtle.importKey(
    'raw',
    encoder.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return cryptoApi.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    {
      name: 'AES-GCM',
      length: 256,
    },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptKeysMap(
  keysMap: Record<string, string>,
  passphrase: string,
  iterations = PBKDF2_ITERATIONS
): Promise<EncryptedVaultBlob> {
  if (passphrase.length < MIN_VAULT_PASSPHRASE_LENGTH) {
    throw new Error(`Passphrase must be at least ${MIN_VAULT_PASSPHRASE_LENGTH} characters.`);
  }

  const cryptoApi = getWebCrypto();
  const salt = cryptoApi.getRandomValues(new Uint8Array(16));
  const iv = cryptoApi.getRandomValues(new Uint8Array(12));
  const aesKey = await deriveAesKey(passphrase, salt, iterations);

  const encoder = new TextEncoder();
  const plaintextBytes = encoder.encode(JSON.stringify(keysMap));
  const encryptedBuffer = await cryptoApi.subtle.encrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    aesKey,
    plaintextBytes as BufferSource
  );

  return {
    version: 1,
    kdf: 'PBKDF2-SHA256',
    iterations,
    cipher: 'AES-GCM-256',
    saltB64: bytesToBase64(salt),
    ivB64: bytesToBase64(iv),
    ciphertextB64: bytesToBase64(new Uint8Array(encryptedBuffer)),
    updatedAt: Date.now(),
  };
}

export async function decryptKeysMap(
  blob: EncryptedVaultBlob,
  passphrase: string
): Promise<Record<string, string>> {
  if (
    !blob ||
    blob.version !== 1 ||
    blob.kdf !== 'PBKDF2-SHA256' ||
    blob.cipher !== 'AES-GCM-256' ||
    typeof blob.saltB64 !== 'string' ||
    typeof blob.ivB64 !== 'string' ||
    typeof blob.ciphertextB64 !== 'string'
  ) {
    throw new Error('Malformed encrypted vault payload.');
  }

  const cryptoApi = getWebCrypto();
  const salt = base64ToBytes(blob.saltB64);
  const iv = base64ToBytes(blob.ivB64);
  const ciphertext = base64ToBytes(blob.ciphertextB64);
  const aesKey = await deriveAesKey(passphrase, salt, blob.iterations || PBKDF2_ITERATIONS);

  try {
    const decryptedBuffer = await cryptoApi.subtle.decrypt(
      { name: 'AES-GCM', iv: iv as BufferSource },
      aesKey,
      ciphertext as BufferSource
    );
    const decoded = new TextDecoder().decode(decryptedBuffer);
    const parsed: unknown = JSON.parse(decoded);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Invalid decrypted vault structure.');
    }
    const clean: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'string' && v.trim().length > 0) {
        clean[k] = v.trim();
      }
    }
    return clean;
  } catch {
    throw new Error('Incorrect passphrase or corrupted vault data.');
  }
}

export function createKeyVault(storage?: StorageLike) {
  const sessionKeys = new Map<string, string>();

  const resolveStorage = (): StorageLike | null => {
    if (storage) return storage;
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
    return null;
  };

  return {
    getSessionKey(profileId: string): string {
      return sessionKeys.get(profileId) ?? '';
    },

    setSessionKey(profileId: string, apiKey: string): void {
      const clean = apiKey.trim();
      if (!clean) {
        sessionKeys.delete(profileId);
      } else {
        sessionKeys.set(profileId, clean);
      }
    },

    listActiveSessionKeys(): string[] {
      return Array.from(sessionKeys.values());
    },

    getAllSessionKeyMap(): Record<string, string> {
      const out: Record<string, string> = {};
      for (const [k, v] of sessionKeys.entries()) {
        out[k] = v;
      }
      return out;
    },

    clearSessionKeys(): void {
      sessionKeys.clear();
    },

    hasEncryptedVault(): boolean {
      const s = resolveStorage();
      if (!s) return false;
      return Boolean(s.getItem(VAULT_STORAGE_KEY));
    },

    async saveToEncryptedVault(passphrase: string, iterations = PBKDF2_ITERATIONS): Promise<void> {
      const s = resolveStorage();
      if (!s) throw new Error('Browser storage is unavailable.');
      const snapshot = this.getAllSessionKeyMap();
      const blob = await encryptKeysMap(snapshot, passphrase, iterations);
      s.setItem(VAULT_STORAGE_KEY, JSON.stringify(blob));
    },

    async unlockEncryptedVault(passphrase: string): Promise<number> {
      const s = resolveStorage();
      if (!s) throw new Error('Browser storage is unavailable.');
      const raw = s.getItem(VAULT_STORAGE_KEY);
      if (!raw) throw new Error('No encrypted vault found on this device.');
      const blob = JSON.parse(raw) as EncryptedVaultBlob;
      const decrypted = await decryptKeysMap(blob, passphrase);
      sessionKeys.clear();
      for (const [k, v] of Object.entries(decrypted)) {
        sessionKeys.set(k, v);
      }
      return sessionKeys.size;
    },

    wipeAllKeysAndVault(): void {
      sessionKeys.clear();
      const s = resolveStorage();
      if (s) {
        try {
          s.removeItem(VAULT_STORAGE_KEY);
        } catch {
          // Ignore storage removal errors
        }
      }
    },
  };
}

export const defaultKeyVault = createKeyVault();
