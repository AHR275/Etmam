import {
  FolderPlus,
  ListTodo,
  CheckCircle2,
  Loader2,
  NotebookPen,
} from "lucide-react";

export default function MutemActivityList({ items, title = "Latest activity" }) {
  if (!items?.length) return null;

  return (
    <div className="space-y-2">
      <div className="px-1">
        <h3 className="text-sm font-semibold text-[var(--muted-foreground)]">
          {title}
        </h3>
      </div>

      <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--card)]">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <div
              key={`${item.type}-${item.id}-${index}`}
              className={`flex items-center gap-3 px-4 py-4 ${
                !isLast ? "border-b border-[var(--border)]" : ""
              }`}
            >
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                  item.type === "category"
                    ? "bg-blue-500/10 text-blue-600"
                    : item.type === "note"
                    ? "bg-amber-500/10 text-amber-600"
                    : "bg-[var(--primary0)]/10 text-[var(--primary0)]"
                }`}
              >
                {item.type === "category" ? (
                  <FolderPlus className="h-5 w-5" />
                ) : item.type === "note" ? (
                  <NotebookPen className="h-5 w-5" />
                ) : (
                  <ListTodo className="h-5 w-5" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate font-medium text-[var(--foreground)]">
                    {item.title}
                  </p>

                  {item.pending ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-xs text-amber-600">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Pending
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-green-500/10 px-2 py-0.5 text-xs text-green-600">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Created
                    </span>
                  )}
                </div>

                <p className="mt-1 truncate text-sm text-[var(--muted-foreground)]">
                  {item.subtitle}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
