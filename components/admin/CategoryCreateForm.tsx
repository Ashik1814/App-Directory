"use client";
import { useActionState, useState } from "react";
import { createCategoryAction } from "@/lib/actions/category-actions";
import { CATEGORY_ICON_OPTIONS, CategoryIcon, Icon } from "@/components/Icons";
import { EMPTY_ACTION_STATE } from "@/lib/types";
import { slugify } from "@/lib/utils";

export function CategoryCreateForm() {
  const [state, formAction, pending] = useActionState(createCategoryAction, EMPTY_ACTION_STATE);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [iconName, setIconName] = useState("");
  const fieldErrors = state.fieldErrors ?? {};

  return (
    <section className="card p-4 sm:p-5">
      <h2 className="text-base font-bold text-ink-50">Add a category</h2>
      <p className="mt-0.5 text-xs text-ink-400">For example "Video Players" or "Puzzle Games". One category can hold any number of apps.</p>

      <form action={formAction} className="mt-4 space-y-4">
        {state.message && (
          <div className="alert alert-error" role="alert">
            <p className="flex gap-2">
              <Icon name="alert" size={18} className="mt-0.5 shrink-0" />
              <span>{state.message}</span>
            </p>
          </div>
        )}

        <div>
          <label htmlFor="new-category-name" className="label">
            Name
          </label>
          <input
            id="new-category-name"
            name="name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (!slugEdited) setSlug(slugify(event.target.value));
            }}
            required
            maxLength={60}
            className="input"
            placeholder="Video Players"
          />
          {fieldErrors.name && <p className="field-error">{fieldErrors.name}</p>}
        </div>

        <div>
          <label htmlFor="new-category-slug" className="label">
            Slug
          </label>
          <input
            id="new-category-slug"
            name="slug"
            value={slug}
            onChange={(event) => {
              setSlug(event.target.value);
              setSlugEdited(true);
            }}
            maxLength={80}
            className="input font-mono text-xs"
            placeholder="video-players"
          />
          {fieldErrors.slug && <p className="field-error">{fieldErrors.slug}</p>}
          <p className="field-hint">Filled in from the name. The page address becomes /category/&lt;slug&gt;.</p>
        </div>

        <div>
          <label htmlFor="new-category-icon" className="label">
            Icon
          </label>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-ink-700 bg-ink-950 text-ink-200">
              <CategoryIcon name={iconName} size={18} />
            </span>
            <select id="new-category-icon" name="iconName" value={iconName} onChange={(event) => setIconName(event.target.value)} className="input">
              <option value="">No icon</option>
              {CATEGORY_ICON_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          {fieldErrors.iconName && <p className="field-error">{fieldErrors.iconName}</p>}
        </div>

        <button type="submit" disabled={pending} className="btn-primary w-full py-2.5">
          <Icon name="plus" size={18} />
          {pending ? "Creating…" : "Create category"}
        </button>
      </form>
    </section>
  );
}
