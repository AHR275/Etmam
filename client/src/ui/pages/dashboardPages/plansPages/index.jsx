import { useMemo, useState ,useContext } from "react";
import { Plus, Search, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";

import PlanCard from "../../../components/plans/planCard";
import { PlanPageContext } from "../../../../contexts/dashboardContexts";

export default function PlansPage() {
  const navigate = useNavigate();
  const ctx = useContext(PlanPageContext);
  const plans = ctx?.plans?.values?.items || [];
  const plansLoading = ctx?.status?.plansLoading;
  const openAddPlanDialog = ctx?.plans?.handles?.openAddDialog;
  const openEditPlanDialog = ctx?.plans?.handles?.openEditDialog;
  const openDeletePlanDialog = ctx?.plans?.handles?.openDeleteDialog;

  const [query, setQuery] = useState("");

  const filteredPlans = useMemo(() => {
    const q = query.trim().toLowerCase();

    if (!q) return plans;

    return plans.filter((plan) => {
      const title = String(plan.title || "").toLowerCase();
      const description = String(plan.description || "").toLowerCase();

      return title.includes(q) || description.includes(q);
    });
  }, [plans, query]);

  return (
    <div className="space-y-5 px-4 py-4 md:px-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Plans</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Draft ideas, organize them, then apply them to your real tasks.
          </p>
        </div>

        <button
          onClick={openAddPlanDialog}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[var(--primary0)] px-4 py-2.5 font-medium text-white shadow-sm transition hover:opacity-90"
        >
          <Plus size={18} />
          <span>New Plan</span>
        </button>
      </div>

      <div className="flex items-center gap-2 rounded-2xl border border-border bg-card px-3 py-2.5">
        <Search size={18} className="text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search plans..."
          className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
      </div>

      {plansLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-40 animate-pulse rounded-3xl border border-border bg-card"
            />
          ))}
        </div>
      ) : filteredPlans.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary">
            <FileText size={24} className="text-muted-foreground" />
          </div>

          <h2 className="text-lg font-semibold text-foreground">No plans yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Create a planning space for ideas, draft tasks, notes, and files
            before applying them to your task system.
          </p>

          <button
            onClick={openAddPlanDialog}
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-2xl bg-[var(--primary0)] px-4 py-2.5 font-medium text-white shadow-sm transition hover:opacity-90"
          >
            <Plus size={18} />
            <span>Create your first plan</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredPlans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              onClick={() => navigate(`/dashboard/plans/${plan.id}`)}
              onEdit={() => openEditPlanDialog(plan)}
              onDelete={() => openDeletePlanDialog(plan)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
