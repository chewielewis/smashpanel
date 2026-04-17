// Backend HTTP client — bearer-injecting fetch wrapper

import { getSecure, setSecure, BACKEND_URL_KEY, TOKEN_KEY } from "./storage";

async function getBaseUrl(): Promise<string> {
  return (await getSecure(BACKEND_URL_KEY)) ?? "http://localhost:8000";
}

async function getToken(): Promise<string | null> {
  return getSecure(TOKEN_KEY);
}

type FetchOptions = {
  method?: string;
  body?: unknown;
  signal?: AbortSignal;
};

async function apiFetch<T>(path: string, opts: FetchOptions = {}): Promise<T> {
  const base = await getBaseUrl();
  const token = await getToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${base}${path}`, {
    method: opts.method ?? "GET",
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    signal: opts.signal,
  });

  if (res.status === 401) {
    // Token expired/invalid — clear it so the UI shows the pairing screen
    await setSecure(TOKEN_KEY, "");
    throw new ApiError(401, "Unauthorized — re-pair the panel in Settings");
  }

  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new ApiError(res.status, text);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// -- Auth -----------------------------------------------------------------------

export async function pairWithCode(
  backendUrl: string,
  pairingCode: string,
): Promise<{ token: string }> {
  await setSecure(BACKEND_URL_KEY, backendUrl);
  const res = await fetch(`${backendUrl}/auth/pair`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code: pairingCode }),
  });
  if (!res.ok) throw new ApiError(res.status, await res.text().catch(() => "failed"));
  const data = (await res.json()) as { token: string };
  await setSecure(TOKEN_KEY, data.token);
  return data;
}

export async function checkHealth(): Promise<boolean> {
  try {
    await apiFetch<{ status: string }>("/health");
    return true;
  } catch {
    return false;
  }
}

// -- Projects ------------------------------------------------------------------

export type RemoteProject = {
  id: string;
  name: string;
  path: string;
  last_report_at: string | null;
};

export async function listProjects(): Promise<RemoteProject[]> {
  return apiFetch<RemoteProject[]>("/projects");
}

export async function pushReport(projectId: string, payload: unknown): Promise<void> {
  await apiFetch<void>(`/projects/${projectId}/reports`, {
    method: "POST",
    body: payload,
  });
}

// -- Snippets ------------------------------------------------------------------

export type RemoteSnippet = {
  id: string;
  name: string;
  category: string;
  body: string;
  keybinding: string | null;
  created_at: string;
};

export async function listRemoteSnippets(): Promise<RemoteSnippet[]> {
  return apiFetch<RemoteSnippet[]>("/snippets");
}

export async function pushSnippet(snippet: {
  id: string;
  name: string;
  category: string;
  body: string;
  keybinding?: string;
}): Promise<RemoteSnippet> {
  return apiFetch<RemoteSnippet>("/snippets", { method: "POST", body: snippet });
}

export async function deleteRemoteSnippet(id: string): Promise<void> {
  await apiFetch<void>(`/snippets/${id}`, { method: "DELETE" });
}
