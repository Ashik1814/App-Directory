"use server";
import { redirect } from "next/navigation";
import { getSession, hasPermission } from "@/lib/auth";
import type { Permission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidateCatalog } from "@/lib/revalidate";
import { categoryFormSchema, flattenIssues, isValidSlug } from "@/lib/validation";
import { slugify } from "@/lib/utils";
import type { ActionState } from "@/lib/types";

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

async function guard(permission: Permission): Promise<ActionState | null> {
  const session = await getSession();
  if (!session) return { ok: false, message: "Your session has expired. Sign in again." };
  if (!hasPermission(session.role, permission)) {
    return { ok: false, message: "Only the admin account can manage categories." };
  }
  return null;
}

async function uniqueCategorySlug(base: string, excludeId: string | null): Promise<string> {
  const candidate = base || "category";
  const rows = await prisma.category.findMany({
    where: { slug: { startsWith: candidate }, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
    select: { slug: true },
  });
  const taken = new Set(rows.map((row) => row.slug));
  if (!taken.has(candidate)) return candidate;
  for (let index = 2; index <= 999; index += 1) {
    const next = `${candidate}-${index}`;
    if (!taken.has(next)) return next;
  }
  return `${candidate}-${Date.now().toString(36)}`;
}

function resolveSlug(slug: string): ActionState | null {
  if (!slug || !isValidSlug(slug)) {
    return {
      ok: false,
      message: "Could not create a URL slug from this name.",
      fieldErrors: { slug: "Use lowercase letters, numbers and dashes, for example: video-players-editors" },
    };
  }
  return null;
}

export async function createCategoryAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const denied = await guard("categories:manage");
  if (denied) return denied;

  const parsed = categoryFormSchema.safeParse({
    name: text(formData, "name"),
    slug: text(formData, "slug"),
    iconName: text(formData, "iconName"),
  });
  if (!parsed.success) {
    return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: flattenIssues(parsed.error) };
  }
  const data = parsed.data;
  const baseSlug = slugify(data.slug || data.name);
  const invalid = resolveSlug(baseSlug);
  if (invalid) return invalid;
  const slug = await uniqueCategorySlug(baseSlug, null);

  try {
    await prisma.category.create({ data: { name: data.name, slug, iconName: data.iconName || null } });
  } catch (error) {
    console.error("createCategoryAction failed:", error);
    return { ok: false, message: "The category could not be created. Check that the name is not already in use." };
  }

  revalidateCatalog({ categorySlugs: [slug] });
  redirect(`/admin/categories?saved=${encodeURIComponent(data.name)}`);
}

export async function updateCategoryAction(
  categoryId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const denied = await guard("categories:manage");
  if (denied) return denied;

  const parsed = categoryFormSchema.safeParse({
    name: text(formData, "name"),
    slug: text(formData, "slug"),
    iconName: text(formData, "iconName"),
  });
  if (!parsed.success) {
    return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: flattenIssues(parsed.error) };
  }
  const data = parsed.data;
  const existing = await prisma.category.findUnique({ where: { id: categoryId }, select: { slug: true } });
  if (!existing) return { ok: false, message: "This category no longer exists." };

  const baseSlug = slugify(data.slug || data.name);
  const invalid = resolveSlug(baseSlug);
  if (invalid) return invalid;
  const slug = await uniqueCategorySlug(baseSlug, categoryId);

  try {
    await prisma.category.update({
      where: { id: categoryId },
      data: { name: data.name, slug, iconName: data.iconName || null },
    });
  } catch (error) {
    console.error("updateCategoryAction failed:", error);
    return { ok: false, message: "The category could not be renamed. Check that the name is not already in use." };
  }

  revalidateCatalog({ categorySlugs: [slug, existing.slug] });
  redirect(`/admin/categories?saved=${encodeURIComponent(data.name)}`);
}

export async function deleteCategoryAction(categoryId: string): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  if (!hasPermission(session.role, "categories:manage")) redirect("/admin/categories");

  const existing = await prisma.category.findUnique({
    where: { id: categoryId },
    include: { _count: { select: { apps: true } } },
  });
  if (!existing) redirect("/admin/categories");

  if (existing._count.apps > 0) {
    const message = encodeURIComponent(
      `"${existing.name}" still has ${existing._count.apps} app${existing._count.apps === 1 ? "" : "s"}. Move them to another category before deleting it.`,
    );
    redirect(`/admin/categories?error=${message}`);
  }

  await prisma.category.delete({ where: { id: categoryId } });
  revalidateCatalog({ categorySlugs: [existing.slug] });
  redirect("/admin/categories?deleted=1");
}
