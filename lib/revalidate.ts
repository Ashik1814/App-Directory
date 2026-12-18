import "server-only";
import { revalidatePath } from "next/cache";

type RevalidateOptions = {
  appSlugs?: Array<string | null>;
  categorySlugs?: Array<string | null>;
};

export function revalidateCatalog(options: RevalidateOptions = {}) {
  revalidatePath("/", "layout");
  for (const path of ["/apps", "/categories", "/games", "/search", "/sitemap.xml", "/robots.txt"]) {
    revalidatePath(path);
  }
  revalidatePath("/apps/[slug]", "page");
  revalidatePath("/apps/[slug]/download", "page");
  revalidatePath("/category/[slug]", "page");
  for (const slug of options.categorySlugs ?? []) {
    if (slug) revalidatePath(`/category/${slug}`);
  }
  for (const slug of options.appSlugs ?? []) {
    if (slug) {
      revalidatePath(`/apps/${slug}`);
      revalidatePath(`/apps/${slug}/download`);
    }
  }
}
