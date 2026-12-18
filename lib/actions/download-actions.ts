"use server";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";

// Raw increment leaves updatedAt untouched.
const WINDOW_MS = 10_000;
const MAX_TRACKED_KEYS = 5000;
const recent = new Map<string, number>();

export async function incrementDownloadAction(appId: string, versionId: string): Promise<void> {
  if (!appId || !versionId) return;

  const forwarded = (await headers()).get("x-forwarded-for");
  const visitor = forwarded?.split(",")[0]?.trim() || "local";
  const key = `${visitor}:${appId}`;
  const now = Date.now();
  if (now - (recent.get(key) ?? 0) < WINDOW_MS) return;
  if (recent.size > MAX_TRACKED_KEYS) {
    for (const [stored, at] of recent) {
      if (now - at >= WINDOW_MS) recent.delete(stored);
    }
  }
  recent.set(key, now);

  const version = await prisma.appVersion.findFirst({ where: { id: versionId, appId }, select: { id: true } });
  if (!version) return;

  await prisma.$executeRaw`UPDATE "App" SET "downloadCount" = "downloadCount" + 1 WHERE "id" = ${appId}`;
}
