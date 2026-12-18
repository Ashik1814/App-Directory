import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";

export type Role = "admin" | "editor";
export type Permission = "apps:write" | "apps:delete" | "categories:manage";
export type Session = { email: string; role: Role };

type Claims = { sub: string; role: Role; exp: number };
type Credentials = { email: string; password: string; role: Role };

export const SESSION_COOKIE = "apkdeck_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 12;

const PERMISSIONS: Record<Role, readonly Permission[]> = {
  admin: ["apps:write", "apps:delete", "categories:manage"],
  editor: ["apps:write"],
};

function readCredentials(): Credentials[] {
  const list: Credentials[] = [];
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) list.push({ email: adminEmail, password: adminPassword, role: "admin" });
  const editorEmail = process.env.EDITOR_EMAIL;
  const editorPassword = process.env.EDITOR_PASSWORD;
  if (editorEmail && editorPassword) list.push({ email: editorEmail, password: editorPassword, role: "editor" });
  return list;
}

export function isAuthConfigured(): boolean {
  return readCredentials().length > 0;
}

function getSecret(): string {
  const configured = process.env.SESSION_SECRET;
  if (configured && configured.trim().length >= 16) return configured.trim();
  const seed = `${process.env.ADMIN_EMAIL ?? ""}:${process.env.ADMIN_PASSWORD ?? ""}:apkdeck-session`;
  return createHash("sha256").update(seed).digest("hex");
}

function sign(data: string): string {
  return createHmac("sha256", getSecret()).update(data).digest("base64url");
}

export function createSessionToken(claims: Claims): string {
  const payload = Buffer.from(JSON.stringify(claims)).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined | null): Claims | null {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = sign(payload);
  const given = Buffer.from(signature);
  const wanted = Buffer.from(expected);
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) return null;
  try {
    const claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Claims;
    const validRole = claims.role === "admin" || claims.role === "editor";
    if (!validRole || typeof claims.sub !== "string" || typeof claims.exp !== "number" || claims.exp < Date.now() / 1000) {
      return null;
    }
    return claims;
  } catch {
    return null;
  }
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) {
    timingSafeEqual(left, left);
    return false;
  }
  return timingSafeEqual(left, right);
}

export function authenticate(email: string, password: string): Role | null {
  const normalized = email.trim().toLowerCase();
  for (const credentials of readCredentials()) {
    if (credentials.email.trim().toLowerCase() === normalized && safeEqual(credentials.password, password)) {
      return credentials.role;
    }
  }
  return null;
}

export async function shouldUseSecureCookie(clientProtocol = ""): Promise<boolean> {
  if (process.env.ALLOW_INSECURE_COOKIES === "true") return false;
  if (clientProtocol === "https:" || clientProtocol === "http:") return clientProtocol === "https:";
  const forwarded = (await headers()).get("x-forwarded-proto");
  if (forwarded) return forwarded.split(",")[0].trim() === "https";
  return process.env.NODE_ENV === "production";
}

export async function createSession(role: Role, email: string, secure: boolean): Promise<void> {
  const store = await cookies();
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  store.set(SESSION_COOKIE, createSessionToken({ sub: email.trim().toLowerCase(), role, exp }), {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  const claims = verifySessionToken(store.get(SESSION_COOKIE)?.value);
  return claims ? { email: claims.sub, role: claims.role } : null;
}

export function hasPermission(role: Role | null | undefined, permission: Permission): boolean {
  return role ? PERMISSIONS[role].includes(permission) : false;
}
