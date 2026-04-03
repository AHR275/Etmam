import { Sparkles } from "lucide-react";

export default function PlanMutemPanel() {
  return (
    <section className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center gap-2">
        <Sparkles size={16} className="text-muted-foreground" />
        <h2 className="text-sm font-semibold text-foreground">Mutem</h2>
      </div>

      <p className="mt-2 text-sm text-muted-foreground">
        Use Mutem to organize notes, turn thoughts into draft tasks, and prepare
        this plan before applying it to your system.
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        <button className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground hover:bg-secondary transition">
          Break notes into tasks
        </button>
        <button className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground hover:bg-secondary transition">
          Suggest missing steps
        </button>
        <button className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground hover:bg-secondary transition">
          Prepare apply
        </button>
      </div>
    </section>
  );
}
