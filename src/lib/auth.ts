import Cookies from "js-cookie";
import { auth as authApi } from "./api";

const ACCESS_KEY = "access_token";
const REFRESH_KEY = "refresh_token";

export function saveTokens(access: string, refresh: string) {
  Cookies.set(ACCESS_KEY, access, { expires: 1, sameSite: "strict" });
  Cookies.set(REFRESH_KEY, refresh, { expires: 7, sameSite: "strict" });
}

export function clearTokens() {
  Cookies.remove(ACCESS_KEY);
  Cookies.remove(REFRESH_KEY);
}

export function getAccessToken(): string | undefined {
  return Cookies.get(ACCESS_KEY);
}

export async function login(email: string, password: string) {
  const tokens = await authApi.login(email, password);
  saveTokens(tokens.access_token, tokens.refresh_token);
  return tokens;
}

export async function acceptInvite(token: string, password: string) {
  const tokens = await authApi.acceptInvite(token, password);
  saveTokens(tokens.access_token, tokens.refresh_token);
  return tokens;
}

export async function refreshSession(): Promise<boolean> {
  const refresh = Cookies.get(REFRESH_KEY);
  if (!refresh) return false;
  try {
    const tokens = await authApi.refresh(refresh);
    saveTokens(tokens.access_token, tokens.refresh_token);
    return true;
  } catch {
    clearTokens();
    return false;
  }
}

export function isLoggedIn(): boolean {
  return !!Cookies.get(ACCESS_KEY);
}
