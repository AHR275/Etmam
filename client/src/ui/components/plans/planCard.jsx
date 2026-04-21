import { Clock3, CheckSquare, NotebookPen, Pencil, Trash2 } from "lucide-react";

function formatRelative(dateString) {
  if (!dateString) return "Recently";

  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;

  const minutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(diffMs / 3600000);
  const days = Math.floor(diffMs / 86400000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

export default function PlanCard({ plan, onClick, onEdit, onDelete }) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left rounded-3xl border border-border bg-card p-5 hover:shadow-md hover:-translate-y-[1px] transition"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-foreground truncate">
            {plan.title}
          </h3>

          <p className="mt-2 text-sm text-muted-foreground line-clamp-3 min-h-[60px]">
            {plan.description || "No description yet."}
          </p>
        </div>

        <span className="shrink-0 rounded-full px-2.5 py-1 text-xs font-medium bg-secondary text-secondary-foreground">
          {plan.status || "draft"}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <CheckSquare size={16} />
          {Number(plan.tasks_count || 0)} tasks
        </span>

        <span className="inline-flex items-center gap-1.5">
          <NotebookPen size={16} />
          {Number(plan.notes_count || 0)} notes
        </span>
      </div>

      <div className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Clock3 size={14} />
        <span>Updated {formatRelative(plan.updated_at)}</span>
      </div>

      <div className="mt-4 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onEdit?.();
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-sm text-foreground transition hover:bg-secondary"
        >
          <Pencil size={14} />
          <span>Edit</span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete?.();
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3 py-2 text-sm text-red-600 transition hover:bg-red-50 dark:border-red-900/60 dark:hover:bg-red-950/40"
        >
          <Trash2 size={14} />
          <span>Delete</span>
        </button>
      </div>
    </button>
  );
}
