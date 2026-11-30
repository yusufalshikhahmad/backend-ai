import {
  PROVIDER_PRESETS,
  type ChatProviderAdapter,
  type ProviderFamily,
  type ProviderPreset,
  type ProviderProfile,
} from './types';
import { createGeminiAdapter } from './geminiAdapter';
import { createOpenAiCompatibleAdapter } from './openaiCompatibleAdapter';
import { createAnthropicAdapter } from './anthropicAdapter';

/**
 * Isolated browser storage key for non-secret provider profile metadata ONLY
 * (provider family, label, baseUrl, model — NEVER API keys or passphrases).
 */
export const PROVIDER_PROFILES_STORAGE_KEY = '404found_ai_profiles_v1';

export interface StoredProviderState {
  activeProfileId: string;
  profiles: ProviderProfile[];
}

export function createProfileFromPreset(preset: ProviderPreset): ProviderProfile {
  return {
    id: `profile-${preset.presetId}`,
    family: preset.family,
    presetId: preset.presetId,
    label: preset.label,
    baseUrl: preset.defaultBaseUrl,
    model: preset.defaultModel,
    requiresKey: preset.requiresKey,
    supportsStreaming: true,
    corsCompatibility: preset.corsCompatibility,
    anthropicBrowserOptIn: false,
  };
}

export function createDefaultProviderState(): StoredProviderState {
  const profiles = PROVIDER_PRESETS.map(createProfileFromPreset);
  return {
    activeProfileId: profiles[0].id,
    profiles,
  };
}

export function loadStoredProviderState(): StoredProviderState {
  const fallback = createDefaultProviderState();
  if (typeof window === 'undefined' || !window.localStorage) return fallback;

  try {
    const raw = window.localStorage.getItem(PROVIDER_PROFILES_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StoredProviderState>;
    if (!parsed || !Array.isArray(parsed.profiles)) return fallback;

    // Merge saved customizations into canonical preset list so new presets are always available
    const savedById = new Map<string, Partial<ProviderProfile>>();
    for (const p of parsed.profiles) {
      if (p && typeof p.id === 'string') {
        savedById.set(p.id, p);
      }
    }

    const merged = fallback.profiles.map((base) => {
      const saved = savedById.get(base.id);
      if (!saved) return base;
      return {
        ...base,
        label: typeof saved.label === 'string' && saved.label.trim() ? saved.label.trim() : base.label,
        baseUrl:
          typeof saved.baseUrl === 'string' && saved.baseUrl.trim()
            ? saved.baseUrl.trim()
            : base.baseUrl,
        model:
          typeof saved.model === 'string' && saved.model.trim() ? saved.model.trim() : base.model,
        anthropicBrowserOptIn:
          typeof saved.anthropicBrowserOptIn === 'boolean'
            ? saved.anthropicBrowserOptIn
            : base.anthropicBrowserOptIn,
      };
    });

    const activeExists = merged.some((p) => p.id === parsed.activeProfileId);
    return {
      activeProfileId: activeExists && parsed.activeProfileId ? parsed.activeProfileId : merged[0].id,
      profiles: merged,
    };
  } catch {
    return fallback;
  }
}

export function saveStoredProviderState(state: StoredProviderState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    // Strip any accidental non-whitelisted fields (defense in depth: zero keys can ever serialize here)
    const sanitized: StoredProviderState = {
      activeProfileId: state.activeProfileId,
      profiles: state.profiles.map((p) => ({
        id: p.id,
        family: p.family,
        presetId: p.presetId,
        label: p.label,
        baseUrl: p.baseUrl,
        model: p.model,
        requiresKey: p.requiresKey,
        supportsStreaming: p.supportsStreaming,
        corsCompatibility: p.corsCompatibility,
        anthropicBrowserOptIn: Boolean(p.anthropicBrowserOptIn),
      })),
    };
    window.localStorage.setItem(PROVIDER_PROFILES_STORAGE_KEY, JSON.stringify(sanitized));
  } catch {
    // Ignore storage quota errors
  }
}

export function getProviderAdapter(
  family: ProviderFamily,
  fetchFn: typeof fetch = globalThis.fetch
): ChatProviderAdapter {
  switch (family) {
    case 'gemini':
      return createGeminiAdapter(fetchFn);
    case 'anthropic':
      return createAnthropicAdapter(fetchFn);
    case 'openai_compatible':
    case 'local_openai':
    case 'custom_openai':
      return createOpenAiCompatibleAdapter(family, fetchFn);
  }
}
