"use client";
import { useTransition } from "react";
import { Icon } from "@/components/Icons";
import type { IconName } from "@/components/Icons";

type ConfirmActionButtonProps = {
  action: () => Promise<void>;
  label: string;
  confirm?: string;
  pendingLabel?: string;
  title?: string;
  icon?: IconName;
  disabled?: boolean;
  className?: string;
};

export function ConfirmActionButton({
  action,
  label,
  confirm,
  pendingLabel = "Working…",
  title,
  icon,
  disabled = false,
  className = "btn-secondary",
}: ConfirmActionButtonProps) {
  const [isPending, startTransition] = useTransition();

  function run() {
    if (confirm && !window.confirm(confirm)) return;
    startTransition(async () => {
      await action();
    });
  }

  return (
    <button
      type="button"
      onClick={run}
      title={title ?? label}
      aria-label={title ?? label}
      disabled={isPending || disabled}
      className={className}
    >
      {icon && <Icon name={icon} size={16} />}
      {isPending ? pendingLabel : label}
    </button>
  );
}
