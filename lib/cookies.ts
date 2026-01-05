import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

const COOKIE_KEY = "mc_cookie_jar";

type CookieJar = Record<string, string>;

async function readJar(): Promise<CookieJar> {
  if (Platform.OS === "web") {
    return {};
  }
  const raw = await SecureStore.getItemAsync(COOKIE_KEY);
  if (!raw) {
    return {};
  }
  try {
    return JSON.parse(raw) as CookieJar;
  } catch {
    return {};
  }
}

async function writeJar(jar: CookieJar): Promise<void> {
  if (Platform.OS === "web") {
    return;
  }
  await SecureStore.setItemAsync(COOKIE_KEY, JSON.stringify(jar));
}

function splitSetCookie(header: string): string[] {
  const parts: string[] = [];
  let start = 0;
  let inExpires = false;
  const lower = header.toLowerCase();

  for (let i = 0; i < header.length; i += 1) {
    if (lower.slice(i, i + 8) === "expires=") {
      inExpires = true;
    }
    if (inExpires && header[i] === ";") {
      inExpires = false;
    }
    if (header[i] === "," && !inExpires) {
      const chunk = header.slice(start, i).trim();
      if (chunk) {
        parts.push(chunk);
      }
      start = i + 1;
    }
  }

  const last = header.slice(start).trim();
  if (last) {
    parts.push(last);
  }

  return parts;
}

export async function getCookieHeader(): Promise<string | undefined> {
  if (Platform.OS === "web") {
    return undefined;
  }
  const jar = await readJar();
  const pairs = Object.entries(jar).map(([key, value]) => `${key}=${value}`);
  return pairs.length ? pairs.join("; ") : undefined;
}

export async function storeSetCookieHeader(setCookie: string | null): Promise<void> {
  if (Platform.OS === "web") {
    return;
  }
  if (!setCookie) {
    return;
  }
  const jar = await readJar();
  const cookies = splitSetCookie(setCookie);

  cookies.forEach((cookie) => {
    const [pair] = cookie.split(";");
    if (!pair) {
      return;
    }
    const [name, ...rest] = pair.split("=");
    const value = rest.join("=").trim();
    const key = name.trim();
    if (!key) {
      return;
    }
    if (!value) {
      delete jar[key];
      return;
    }
    jar[key] = value;
  });

  await writeJar(jar);
}

export async function clearCookieJar(): Promise<void> {
  if (Platform.OS === "web") {
    return;
  }
  await SecureStore.deleteItemAsync(COOKIE_KEY);
}
