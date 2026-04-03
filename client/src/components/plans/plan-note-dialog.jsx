import { useEffect, useState } from "react";

export default function PlanNoteDialog({
  isOpen,
  onClose,
  onSubmit,
  initialNote,
  loading = false,
}) {
  const [title, setTitle] = useState(initialNote?.title || "");
  const [content, setContent] = useState(initialNote?.content || "");
  const [formSnapshot, setFormSnapshot] = useState({
    title: "",
    content: "",
  });
  const [isFormChanged, setIsFormChanged] = useState(false);

  useEffect(() => {
    const nextSnapshot = {
      title: initialNote?.title || "",
      content: initialNote?.content || "",
    };

    setTitle(nextSnapshot.title);
    setContent(nextSnapshot.content);
    setFormSnapshot(nextSnapshot);
  }, [initialNote, isOpen]);

  useEffect(() => {
    const hasChanges =
      formSnapshot.title !== title || formSnapshot.content !== content;

    setIsFormChanged(hasChanges);
  }, [title, content, formSnapshot]);

  const handleSubmit = () => {
    if (!content.trim() || !isFormChanged || loading) return;

    onSubmit({
      ...(initialNote || {}),
      title,
      content,
    });
  };

  if (!isOpen) return null;

  return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        onClick={!loading ? onClose : undefined}
      >
      <div
        className="w-full max-w-lg rounded-2xl border border-border bg-card p-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-semibold text-foreground">
          {initialNote ? "Edit note" : "New note"}
        </h2>

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={loading}
          placeholder="Title"
          className="mt-4 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
        />

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          disabled={loading}
          rows={6}
          placeholder="Write your note..."
          className="mt-3 w-full resize-none rounded-xl border border-border bg-background px-3 py-2 text-sm"
        />

        <div className="mt-4 flex justify-end gap-2">
          <button
            onClick={onClose}
            disabled={loading}
            className="rounded-xl border border-border bg-background px-4 py-2 text-sm"
          >
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            disabled={!isFormChanged || loading}
            className="rounded-xl bg-[var(--primary0)] px-4 py-2 text-sm text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Loading..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
