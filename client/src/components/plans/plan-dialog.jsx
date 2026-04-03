import { useEffect, useState } from "react";
import { X } from "lucide-react";

const EMPTY_PLAN_FORM = {
  title: "",
  description: "",
};

export default function PlanDialog({
  isOpen,
  onClose,
  onSubmit,
  initialPlan,
  loading = false,
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [formSnapshot, setFormSnapshot] = useState(EMPTY_PLAN_FORM);
  const [isFormChanged, setIsFormChanged] = useState(false);

  useEffect(() => {
    const nextSnapshot = {
      title: initialPlan?.title || "",
      description: initialPlan?.description || "",
    };

    setTitle(nextSnapshot.title);
    setDescription(nextSnapshot.description);
    setFormSnapshot(nextSnapshot);
  }, [initialPlan, isOpen]);

  useEffect(() => {
    const hasChanges =
      formSnapshot.title !== title || formSnapshot.description !== description;

    setIsFormChanged(hasChanges);
  }, [title, description, formSnapshot]);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!title.trim() || !isFormChanged || loading) return;

    await onSubmit?.({
      ...(initialPlan || {}),
      title: title.trim(),
      description: description.trim(),
    });
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={!loading ? onClose : undefined}
      />

      <div className="relative z-10 w-full max-w-2xl rounded-3xl border border-border bg-card p-6 shadow-lg">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-foreground">
              {initialPlan ? "Edit Plan" : "Create Plan"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Capture the plan title and a short description before you start
              drafting tasks and notes.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-2xl p-2 transition-colors hover:bg-secondary disabled:opacity-50"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-foreground">
              Title
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={loading}
              placeholder="Launch Etmam beta"
              className="w-full rounded-2xl border border-border bg-background px-4 py-3 outline-none transition focus:ring-2 focus:ring-primary"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-foreground">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={loading}
              placeholder="Ideas, draft tasks, notes, and assets for the beta launch"
              rows={5}
              className="w-full resize-none rounded-2xl border border-border bg-background px-4 py-3 outline-none transition focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-border pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-2xl border border-border px-4 py-2.5 text-sm font-medium transition hover:bg-secondary disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={!isFormChanged || loading}
              className="rounded-2xl bg-[var(--primary0)] px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Loading..."
                : initialPlan
                  ? "Save changes"
                  : "Create plan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
