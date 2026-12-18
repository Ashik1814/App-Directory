import { z } from "zod";

function required(label: string, max: number) {
  return z
    .string()
    .trim()
    .min(1, `${label} is required.`)
    .max(max, `${label} must be ${max} characters or fewer.`);
}

function optional(max: number) {
  return z.string().trim().max(max, `Must be ${max} characters or fewer.`).optional().default("");
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function urlField(label: string) {
  return z
    .string()
    .trim()
    .max(600, `${label} must be 600 characters or fewer.`)
    .refine(isHttpUrl, `${label} must be a valid web URL starting with http:// or https://`);
}

function isSitePath(value: string): boolean {
  return /^\/(?!\/)\S*$/.test(value);
}

function mediaUrlField(label: string) {
  return z
    .string()
    .trim()
    .max(600, `${label} must be 600 characters or fewer.`)
    .refine(
      (value) => isHttpUrl(value) || isSitePath(value),
      `${label} must be a web URL (http:// or https://) or a site path such as /icons/app.svg.`,
    );
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

export const versionSchema = z.object({
  id: z.string().optional(),
  versionLabel: required("Version label", 120),
  fileSize: required("File size", 40),
  architecture: optional(40),
  modInfo: required("Mod info", 80),
  externalDownloadUrl: urlField("Download URL"),
  mirrorDownloadUrl: z
    .string()
    .trim()
    .max(600, "Mirror URL must be 600 characters or fewer.")
    .refine((value) => value === "" || isHttpUrl(value), "Mirror URL must be a valid web URL starting with http:// or https://")
    .optional()
    .default(""),
  isLatest: z.boolean().default(false),
});

export const appFormSchema = z.object({
  appId: z.string().optional(),
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(80, "Name must be 80 characters or fewer."),
  slug: z.string().trim().max(100, "Slug must be 100 characters or fewer.").optional().default(""),
  seoTitle: z
    .string()
    .trim()
    .min(10, "SEO title must be at least 10 characters.")
    .max(70, "Keep the SEO title to 70 characters so Google shows all of it."),
  metaDescription: z
    .string()
    .trim()
    .min(80, "Meta description must be at least 80 characters.")
    .max(180, "Meta description must be 180 characters or fewer."),
  developer: required("Developer", 80),
  packageName: optional(120),
  androidRequirement: required("Android requirement", 40),
  modLabel: required("Mod label", 60),
  rating: z.coerce.number().min(0, "Rating is between 0 and 5.").max(5, "Rating is between 0 and 5."),
  ratingCount: z.coerce.number().int("Rating count must be a whole number.").min(0, "Rating count cannot be negative."),
  iconUrl: mediaUrlField("Icon URL"),
  screenshots: z
    .array(mediaUrlField("Screenshot URL"), { error: "Add at least one screenshot URL." })
    .min(1, "Add at least one screenshot URL.")
    .max(12, "Keep it to 12 screenshots or fewer."),
  modFeatures: z
    .array(z.string().trim().min(1, "Mod features cannot be empty.").max(160, "Each mod feature must be 160 characters or fewer."))
    .min(1, "Add at least one mod feature.")
    .max(30, "Keep it to 30 mod features or fewer."),
  aboutDescription: z
    .string()
    .trim()
    .min(80, "Description must be at least 80 characters.")
    .max(20000, "Description must be 20,000 characters or fewer."),
  installGuide: z
    .string()
    .trim()
    .min(1, "Installation notes are required.")
    .max(10000, "Installation notes must be 10,000 characters or fewer."),
  changelog: optional(10000),
  categoryId: required("Category", 100),
  isEditorsChoice: z.boolean(),
  isTopFeatured: z.boolean(),
  isPublished: z.boolean(),
  versions: z
    .array(versionSchema)
    .min(1, "Add at least one download link.")
    .max(50, "Keep it to 50 download links or fewer."),
});

export type AppFormInput = z.infer<typeof appFormSchema>;

export const addVersionSchema = z.object({
  appId: z.string().min(1),
  versionLabel: required("Version label", 120),
  fileSize: required("File size", 40),
  architecture: optional(40),
  modInfo: required("Mod info", 80),
  externalDownloadUrl: urlField("Download URL"),
  mirrorDownloadUrl: versionSchema.shape.mirrorDownloadUrl,
  isLatest: z.boolean(),
});

export const categoryFormSchema = z.object({
  name: required("Name", 60),
  slug: z.string().trim().max(80, "Slug must be 80 characters or fewer.").optional().default(""),
  iconName: optional(40),
});

export type CategoryFormInput = z.infer<typeof categoryFormSchema>;

const FIELD_LABELS: Record<string, string> = {
  versionLabel: "version label",
  fileSize: "file size",
  architecture: "architecture",
  modInfo: "mod info",
  externalDownloadUrl: "download URL",
  mirrorDownloadUrl: "mirror URL",
};

export function flattenIssues(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const path = issue.path as Array<string | number>;
    const root = path[0];
    const index = path[1];
    const field = path[2];
    let key = String(root ?? "form");
    let message = issue.message;
    if (root === "versions" && typeof index === "number" && field !== undefined) {
      key = "versions";
      message = `Link ${index + 1}: ${FIELD_LABELS[String(field)] ?? String(field)} - ${issue.message}`;
    } else if ((root === "screenshots" || root === "modFeatures") && typeof index === "number") {
      key = String(root);
      message = `Line ${index + 1}: ${issue.message}`;
    }
    if (key === "versions" || key === "screenshots" || key === "modFeatures") {
      result[key] = result[key] ? `${result[key]} ${message}` : message;
    } else if (!result[key]) {
      result[key] = message;
    }
  }
  return result;
}
