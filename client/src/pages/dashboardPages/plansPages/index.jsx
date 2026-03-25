import { useEffect, useMemo, useState } from "react";
import { Plus, Search, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { SERVER_URL } from "../../../middleware/config.js";
import PlanCard from "../../../components/plans/planCard";

export default function PlansPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetchPlans();
  }, []);

  async function fetchPlans() {
    try {
      setLoading(true);

      const res = await fetch(`${SERVER_URL}/plans`, {
        credentials: "include",
      });

      const data = await res.json();

      if (data.ok) {
        setPlans(data.plans || []);
      }
    } catch (error) {
      console.error("fetchPlans error:", error);
    } finally {
      setLoading(false);
    }
  }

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
    <div className="px-4 md:px-6 py-4 space-y-5">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Plans</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Draft ideas, organize them, then apply them to your real tasks.
          </p>
        </div>

        <button
          onClick={() => navigate("/dashboard/plans/new")}
          className="inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 bg-[var(--primary0)] text-white font-medium shadow-sm hover:opacity-90 transition"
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
          className="w-full bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-40 rounded-3xl border border-border bg-card animate-pulse"
            />
          ))}
        </div>
      ) : filteredPlans.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary">
            <FileText size={24} className="text-muted-foreground" />
          </div>

          <h2 className="text-lg font-semibold text-foreground">No plans yet</h2>
          <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
            Create a planning space for ideas, draft tasks, notes, and files before applying them to your task system.
          </p>

          <button
            onClick={() => navigate("/dashboard/plans/new")}
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 bg-[var(--primary0)] text-white font-medium shadow-sm hover:opacity-90 transition"
          >
            <Plus size={18} />
            <span>Create your first plan</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredPlans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              onClick={() => navigate(`/dashboard/plans/${plan.id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}