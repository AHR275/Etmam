import { Edit2, Trash2 } from "lucide-react";

function formatDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString();
}

export default function PlanNoteCard({
  note,
  index = 0,
  onEdit,
  onDelete,
  className = "",
}) {
  const variants = [
    "bg-[var(--note-1)]",
    "bg-[var(--note-2)]",
    "bg-[var(--note-3)]",
    "bg-[var(--note-4)]",
  ];

  const variant = variants[index % variants.length];

  return (
    <div
      className={`relative ${variant} rounded-2xl border border-border/60 p-4 shadow-sm hover:shadow-md transition min-h-[160px] flex flex-col ${className}`}
    >
      {note.title ? (
        <h3 className="text-sm font-semibold text-foreground break-words pr-12">
          {note.title}
        </h3>
      ) : null}

      <p className="mt-2 flex-1 whitespace-pre-wrap break-words text-sm leading-6 text-foreground/90">
        {note.content}
      </p>

      <div className="flex flex-row justify-between">
        <div className="mt-3 text-[11px] text-muted-foreground">
          {formatDateTime(note.updated_at || note.created_at)}
        </div>

        <div className="flex gap-2 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(note);
            }}
            className="p-2 text-muted-foreground hover:text-primary hover:bg-secondary rounded-2 transition-colors"
            aria-label="Edit note"
          >
            <Edit2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(note.id);
            }}
            className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-2 transition-colors"
            aria-label="Delete note"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
