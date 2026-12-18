"use client";
import { useActionState } from "react";
import type { ReactNode } from "react";
import { addVersionAction } from "@/lib/actions/app-actions";
import { Icon } from "@/components/Icons";
import { EMPTY_ACTION_STATE, ARCHITECTURES } from "@/lib/types";

type FieldProps = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
};

function Field({ id, label, error, hint, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {children}
      {error ? (
        <p className="field-error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="field-hint">{hint}</p>
      ) : null}
    </div>
  );
}

export function AddVersionForm({ appId }: { appId: string }) {
  const [state, formAction, pending] = useActionState(addVersionAction, EMPTY_ACTION_STATE);
  const fieldErrors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="appId" value={appId} />

      {state.message && (
        <div className="alert alert-error" role="alert">
          <p className="flex gap-2">
            <Icon name="alert" size={18} className="mt-0.5 shrink-0" />
            <span>{state.message}</span>
          </p>
        </div>
      )}

      <Field id="new-version-label" label="Version label" error={fieldErrors.versionLabel} hint="For example: v3.2.1 (Mod)">
        <input id="new-version-label" name="versionLabel" required maxLength={120} className="input" placeholder="v3.2.1 (Mod)" />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="new-version-size" label="File size" error={fieldErrors.fileSize}>
          <input id="new-version-size" name="fileSize" required maxLength={40} className="input" placeholder="86 MB" />
        </Field>
        <Field id="new-version-arch" label="Architecture" error={fieldErrors.architecture} hint="Optional">
          <select id="new-version-arch" name="architecture" defaultValue="" className="input">
            <option value="">Any architecture</option>
            {ARCHITECTURES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field id="new-version-mod" label="Mod info" error={fieldErrors.modInfo}>
        <input id="new-version-mod" name="modInfo" required maxLength={80} className="input" placeholder="Premium unlocked, no ads" />
      </Field>

      <Field
        id="new-version-url"
        label="Download URL"
        error={fieldErrors.externalDownloadUrl}
        hint="The address of the APK file on the external host. Visitors leave this site to download it."
      >
        <input
          id="new-version-url"
          name="externalDownloadUrl"
          type="url"
          required
          maxLength={600}
          className="input"
          placeholder="https://host.example.com/app-3.2.1.apk"
        />
      </Field>

      <Field id="new-version-mirror" label="Mirror URL" error={fieldErrors.mirrorDownloadUrl} hint="Optional second host for the same file">
        <input id="new-version-mirror" name="mirrorDownloadUrl" type="url" maxLength={600} className="input" placeholder="https://mirror.example.org/app-3.2.1.apk" />
      </Field>

      <label className="flex cursor-pointer items-start gap-3 text-sm text-ink-100">
        <input type="checkbox" name="isLatest" defaultChecked className="mt-0.5 h-4 w-4 accent-emerald-500" />
        <span>
          <span className="font-semibold">Latest version</span>
          <span className="block text-xs text-ink-400">
            Becomes the primary download button and the version shown on the app card. Uncheck it to add an older archive build.
          </span>
        </span>
      </label>

      <button type="submit" disabled={pending} className="btn-primary w-full py-2.5">
        <Icon name="plus" size={18} />
        {pending ? "Adding…" : "Add download link"}
      </button>
    </form>
  );
}
