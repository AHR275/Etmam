import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { SERVER_URL } from "../../../middleware/config.js";

export default function NewPlanPage() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleCreate(e) {
    e.preventDefault();

    if (!title.trim()) return;

    try {
      setLoading(true);

      const res = await fetch(`${SERVER_URL}/plans`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
        }),
      });

      const data = await res.json();

      if (data.ok && data.plan?.id) {
        navigate(`/dashboard/plans/${data.plan.id}`);
      }
    } catch (error) {
      console.error("create plan error:", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="px-4 md:px-6 py-4">
      <div className="max-w-2xl rounded-3xl border border-border bg-card p-6">
        <h1 className="text-2xl font-bold text-foreground">Create Plan</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Create a draft planning space before moving things into your real task system.
        </p>

        <form onSubmit={handleCreate} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Title
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Launch Etmam beta"
              className="w-full rounded-2xl border border-border bg-background px-4 py-3 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ideas, draft tasks, notes, and assets for the beta launch"
              rows={5}
              className="w-full rounded-2xl border border-border bg-background px-4 py-3 outline-none resize-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="rounded-2xl px-4 py-2.5 bg-[var(--primary0)] text-white font-medium hover:opacity-90 transition disabled:opacity-60"
            >
              {loading ? "Creating..." : "Create plan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}