"use client";
import { useActionState, useState } from "react";
import { deleteCategoryAction, updateCategoryAction } from "@/lib/actions/category-actions";
import { ConfirmActionButton } from "@/components/admin/ConfirmActionButton";
import { CATEGORY_ICON_OPTIONS, CategoryIcon, Icon } from "@/components/Icons";
import { EMPTY_ACTION_STATE } from "@/lib/types";
import type { AdminCategory } from "@/lib/types";

type CategoryRowProps = { category: AdminCategory };

export function CategoryRow({ category }: CategoryRowProps) {
  const [state, formAction, pending] = useActionState(updateCategoryAction.bind(null, category.id), EMPTY_ACTION_STATE);
  const [name, setName] = useState(category.name);
  const [slug, setSlug] = useState(category.slug);
  const [iconName, setIconName] = useState(category.iconName ?? "");
  const removable = category.appCount === 0;
  const fieldErrors = state.fieldErrors ?? {};

  return (
    <li className="p-4">
      {state.message && (
        <div className="alert alert-error mb-3" role="alert">
          <p className="flex gap-2">
            <Icon name="alert" size={18} className="mt-0.5 shrink-0" />
            <span>{state.message}</span>
          </p>
        </div>
      )}

      <form action={formAction} className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_11rem_auto] md:items-start">
        <div>
          <label htmlFor={`category-name-${category.id}`} className="label">
            Name
          </label>
          <input
            id={`category-name-${category.id}`}
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            maxLength={60}
            className="input"
          />
          {fieldErrors.name && <p className="field-error">{fieldErrors.name}</p>}
        </div>

        <div>
          <label htmlFor={`category-slug-${category.id}`} className="label">
            Slug
          </label>
          <input
            id={`category-slug-${category.id}`}
            name="slug"
            value={slug}
            onChange={(event) => setSlug(event.target.value)}
            required
            maxLength={80}
            className="input font-mono text-xs"
          />
          {fieldErrors.slug && <p className="field-error">{fieldErrors.slug}</p>}
        </div>

        <div>
          <label htmlFor={`category-icon-${category.id}`} className="label">
            Icon
          </label>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-ink-700 bg-ink-950 text-ink-200">
              <CategoryIcon name={iconName} size={18} />
            </span>
            <select
              id={`category-icon-${category.id}`}
              name="iconName"
              value={iconName}
              onChange={(event) => setIconName(event.target.value)}
              className="input"
            >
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

        <div className="flex gap-2 md:pt-[1.625rem]">
          <button type="submit" disabled={pending} className="btn-primary px-3 py-2 text-xs">
            {pending ? "Saving…" : "Save"}
          </button>
          <ConfirmActionButton
            action={deleteCategoryAction.bind(null, category.id)}
            label="Delete"
            confirm={`Delete the category "${category.name}"? Its page and its filters disappear from the site.`}
            pendingLabel="…"
            disabled={!removable}
            title={removable ? "Delete this category" : `Move its ${category.appCount} apps to another category before deleting it`}
            icon="trash"
            className="btn-danger px-3 py-2 text-xs"
          />
        </div>
      </form>

      <p className="mt-3 text-xs text-ink-500">
        {category.appCount} {category.appCount === 1 ? "app" : "apps"} · public page /category/{category.slug}
        {!removable && " · a category with apps cannot be deleted"}
      </p>
    </li>
  );
}
