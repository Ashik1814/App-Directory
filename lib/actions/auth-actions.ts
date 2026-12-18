"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { authenticate, createSession, destroySession, isAuthConfigured, shouldUseSecureCookie } from "@/lib/auth";
import type { ActionState } from "@/lib/types";

// In-process per-IP throttle; resets on deploy.
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 5 * 60_000;
const attempts = new Map<string, { count: number; first: number }>();

async function throttleKey(email: string): Promise<string> {
  const forwarded = (await headers()).get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "local";
  return `${ip}:${email.toLowerCase()}`;
}

function isLocked(key: string): boolean {
  const entry = attempts.get(key);
  if (!entry) return false;
  if (Date.now() - entry.first > WINDOW_MS) {
    attempts.delete(key);
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

function recordFailure(key: string): void {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || now - entry.first > WINDOW_MS) {
    if (attempts.size > 5000) {
      for (const [stored, value] of attempts) {
        if (now - value.first > WINDOW_MS) attempts.delete(stored);
      }
    }
    attempts.set(key, { count: 1, first: now });
    return;
  }
  entry.count += 1;
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!isAuthConfigured()) {
    return {
      ok: false,
      message: "Admin login is not configured yet. Add ADMIN_EMAIL and ADMIN_PASSWORD to the server environment (.env).",
    };
  }

  const key = await throttleKey(email);
  if (isLocked(key)) {
    return { ok: false, message: "Too many failed attempts. Try again in a few minutes." };
  }

  const role = authenticate(email, password);
  if (!role) {
    recordFailure(key);
    await new Promise((resolve) => setTimeout(resolve, 350));
    return { ok: false, message: "Incorrect email or password.", fieldErrors: { password: "Incorrect email or password." } };
  }

  attempts.delete(key);
  await createSession(role, email, await shouldUseSecureCookie(String(formData.get("clientProtocol") ?? "")));
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/admin/login");
}
