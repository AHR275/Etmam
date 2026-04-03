import { ArrowLeft } from "lucide-react";

function formatDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString();
}

export default function PlanHeader({ plan, onBack }) {
  return (
    <div className="rounded-2xl border border-border bg-card px-4 py-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <button
            onClick={onBack}
            className="mb-1 inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition"
          >
            <ArrowLeft size={14} />
            <span>Back to plans</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg md:text-xl font-semibold text-foreground break-words">
              {plan?.title || "Plan"}
            </h1>

            <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-secondary-foreground">
              {plan?.status || "draft"}
            </span>
          </div>

          {plan?.description ? (
            <p className="mt-1 text-sm text-muted-foreground line-clamp-2 break-words">
              {plan.description}
            </p>
          ) : null}
        </div>

        <div className="shrink-0 text-xs text-muted-foreground">
          Updated {formatDateTime(plan?.updated_at) || "recently"}
        </div>
      </div>
    </div>
  );
}
