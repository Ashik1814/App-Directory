import Link from "next/link";
import { Icon } from "./Icons";

type EmptyStateProps = {
  icon?: "search" | "folder" | "info";
  title: string;
  text: string;
  action?: { href: string; label: string };
};

export function EmptyState({ icon = "folder", title, text, action }: EmptyStateProps) {
  return (
    <div className="card flex flex-col items-center px-6 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/[55] bg-white/[45] text-ink-200 backdrop-blur-lg">
        <Icon name={icon} size={22} />
      </span>
      <h3 className="mt-4 text-base font-semibold text-ink-50">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-ink-400">{text}</p>
      {action && (
        <Link href={action.href} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-accent-500 px-4 py-2 text-sm font-semibold text-white hover:bg-accent-400">
          {action.label}
        </Link>
      )}
    </div>
  );
}
