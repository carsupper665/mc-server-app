import { Platform } from "react-native";
import { API_BASE_URL, APP_USER_AGENT } from "./config";
import { getCookieHeader, storeSetCookieHeader } from "./cookies";
import type { BackupList, ServerInfo, Snapshot } from "./types";

type ApiResult<T> = {
  ok: boolean;
  status: number;
  data?: T;
  error?: string;
};

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: () => void) {
  unauthorizedHandler = handler;
}

async function request<T>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    headers?: Record<string, string>;
    skipUnauthorized?: boolean;
  } = {}
): Promise<ApiResult<T>> {
  const url = `${API_BASE_URL}${path}`;
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(options.headers || {}),
  };

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (Platform.OS !== "web") {
    headers["User-Agent"] = APP_USER_AGENT;
  }

  const cookieHeader = await getCookieHeader();
  if (cookieHeader) {
    headers.Cookie = cookieHeader;
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method: options.method || "GET",
      headers,
      credentials: "include",
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Network request failed";
    return { ok: false, status: 0, error: message };
  }

  const setCookie = response.headers.get("set-cookie");
  await storeSetCookieHeader(setCookie);

  let data: T | undefined;
  let error: string | undefined;

  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text) as T;
    } catch {
      data = text as unknown as T;
    }
  }

  if (!response.ok) {
    const payload = data as unknown as { error?: string; message?: string };
    error = payload?.error || payload?.message || response.statusText;
    if (response.status === 401 && unauthorizedHandler && !options.skipUnauthorized) {
      unauthorizedHandler();
    }
  }

  return { ok: response.ok, status: response.status, data, error };
}

export function login(identifier: string, password: string) {
  const body = identifier.includes("@")
    ? { email: identifier, password }
    : { username: identifier, password };
  return request<{ message?: string }>("/Authentication/login", {
    method: "POST",
    body,
  });
}

export function verify(code: string) {
  return request<{ message?: string }>("/Authentication/verify", {
    method: "POST",
    body: { code },
  });
}

export function logout() {
  return request<{ message?: string }>("/logout", { method: "POST", skipUnauthorized: true });
}

export async function getFabricVersions(): Promise<ApiResult<{ versions: string[] }>> {
  return request<{ versions: string[] }>("/mc-api/finfo");
}

export async function getVanillaVersions(): Promise<ApiResult<{ versions: Record<string, string> }>> {
  return request<{ versions: Record<string, string> }>("/mc-api/vinfo");
}

export function createServer(payload: {
  server_type: string;
  server_ver: string;
  fabric_loader?: string;
  fabric_installer?: string;
  display_name: string;
}) {
  return request<{ server_id: string }>("/mc-api/a/create", {
    method: "POST",
    body: payload,
  });
}

export function getMyServers() {
  return request<ServerInfo[]>("/user/myservers");
}

export function getServerStatus(serverId: string) {
  return request<{ status: string }>(`/mc-api/a/status/${serverId}`, {
    method: "POST",
  });
}

export function startServer(serverId: string) {
  return request<{ message: string; server_id: string }>(`/mc-api/a/start/${serverId}`, {
    method: "POST",
  });
}

export function stopServer(serverId: string) {
  return request<{ message: string }>(`/mc-api/a/stop/${serverId}`, {
    method: "POST",
  });
}

export function getServerUsage(serverId: string) {
  return request<{ usage: Snapshot }>(`/mc-api/a/usage/${serverId}`);
}

export function getServerLog(serverId: string) {
  return request<{ logs: string }>(`/server-api/a/log/${serverId}`);
}

export function sendCommand(serverId: string, command: string) {
  return request<{ message: string }>(`/mc-api/a/cmd/${serverId}`, {
    method: "POST",
    body: { command },
  });
}

export function backupServer(serverId: string) {
  return request<void>(`/mc-api/a/backup/${serverId}`, { method: "POST" });
}

export function listBackups(serverId: string) {
  return request<{ backups: BackupList }>(`/mc-api/a/ls-backup/${serverId}`, {
    method: "POST",
  });
}

export function recoverBackup(serverId: string, fileName: string) {
  return request<void>("/mc-api/a/recover", {
    method: "POST",
    body: { server_id: serverId, file_name: fileName },
  });
}

export function getServerProperties(serverId: string) {
  return request<{ property: string; message?: string }>(`/mc-api/a/property/${serverId}`, {
    method: "POST",
  });
}

export function uploadServerProperties(serverId: string, texts: string) {
  return request<{ message?: string }>(`/mc-api/a/UploadProperty/${serverId}`, {
    method: "POST",
    body: { texts },
  });
}
