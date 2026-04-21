import { NotebookPen } from "lucide-react";
import PlanNoteCard from "./plan-note-card";

export default function PlanNotesPanel({
  notes,
  noteText,
  setNoteText,
  onCreateNote,
  onEditNote,
  onDeleteNote,
  loading,
}) {
  return (
    <section className="min-w-0 space-y-3">
      <div className="rounded-2xl border border-border bg-card p-3">
        <div className="mb-3 flex items-center gap-2">
          <NotebookPen size={16} className="text-muted-foreground" />
          <h2 className="text-sm font-semibold text-foreground">Notes</h2>
        </div>

        <textarea
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          rows={3}
          placeholder="Write a thought, idea, or reminder..."
          className="w-full resize-none rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />

        <div className="mt-2 flex justify-end">
          <button
            onClick={() => onCreateNote()}
            disabled={loading || !noteText.trim()}
            className="rounded-xl border border-border bg-background px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary transition disabled:opacity-50"
          >
            Add note
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-3">
        <div className="mb-3 flex items-center gap-2">
          <NotebookPen size={16} className="text-muted-foreground" />
          <h2 className="text-sm font-semibold text-foreground">
            Notes ({notes.length})
          </h2>
        </div>

        {notes.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-background px-4 py-8 text-center text-sm text-muted-foreground">
            No notes yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {notes.map((note, index) => (
              <div key={note.id} className="space-y-2">
                <PlanNoteCard
                  note={note}
                  index={index}
                  onEdit={onEditNote}
                  onDelete={onDeleteNote}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
