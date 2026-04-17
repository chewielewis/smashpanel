// UXP storage utilities — snippet persistence, secure token storage

declare const require: (id: string) => unknown;

import type { Snippet } from "../features/runner/types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function _uxp(): any {
  return require("uxp");
}

// -- Secure storage (bearer token, backend URL) ---------------------------------

export async function getSecure(key: string): Promise<string | null> {
  try {
    return await _uxp().storage.secureStorage.getItem(key);
  } catch {
    return null;
  }
}

export async function setSecure(key: string, value: string): Promise<void> {
  await _uxp().storage.secureStorage.setItem(key, value);
}

export async function removeSecure(key: string): Promise<void> {
  await _uxp().storage.secureStorage.removeItem(key);
}

export const TOKEN_KEY = "smashpanel_bearer";
export const BACKEND_URL_KEY = "smashpanel_backend_url";

// -- User snippets (local file) -------------------------------------------------

const USER_SNIPPETS_FILE = "user-snippets.json";

export async function loadUserSnippets(): Promise<Snippet[]> {
  try {
    const folder = await _uxp().storage.localFileSystem.getDataFolder();
    const entry = await folder.getEntry(USER_SNIPPETS_FILE);
    if (!entry?.isFile) return [];
    
    const raw = await entry.read({ format: "utf8" }) as string;
    return JSON.parse(raw) as Snippet[];
  } catch {
    return [];
  }
}

export async function saveUserSnippets(snippets: Snippet[]): Promise<void> {
  const folder = await _uxp().storage.localFileSystem.getDataFolder();
  const file = await folder.createFile(USER_SNIPPETS_FILE, { overwrite: true });
  await file.write(JSON.stringify(snippets, null, 2), { format: "utf8" });
}

// -- Panel settings (backend URL, last used snippet, etc.) ----------------------

const SETTINGS_FILE = "settings.json";

export type PanelSettings = {
  backendUrl: string;
  lastSnippetId: string | null;
  audioPresets: AudioPreset[];
};

export type AudioPreset = {
  id: string;
  name: string;
  tracks: Array<{ name: string; muted: boolean; solo: boolean }>;
};

const DEFAULTS: PanelSettings = {
  backendUrl: "http://localhost:8000",
  lastSnippetId: null,
  audioPresets: [],
};

export async function loadSettings(): Promise<PanelSettings> {
  try {
    const folder = await _uxp().storage.localFileSystem.getDataFolder();
    const entry = await folder.getEntry(SETTINGS_FILE);
    if (!entry?.isFile) return { ...DEFAULTS };
    
    const raw = await entry.read({ format: "utf8" }) as string;
    return { ...DEFAULTS, ...(JSON.parse(raw) as Partial<PanelSettings>) };
  } catch {
    return { ...DEFAULTS };
  }
}

export async function saveSettings(settings: PanelSettings): Promise<void> {
  const folder = await _uxp().storage.localFileSystem.getDataFolder();
  const file = await folder.createFile(SETTINGS_FILE, { overwrite: true });
  await file.write(JSON.stringify(settings, null, 2), { format: "utf8" });
}
