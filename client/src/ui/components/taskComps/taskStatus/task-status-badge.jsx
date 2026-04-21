import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  PauseCircle,
} from "lucide-react";
import { getTaskStatusMeta } from "../../../../lib/taskStatus";

export function TaskStatusBadge({ status }) {
  const meta = getTaskStatusMeta(status);
  const Icon =
    {
      pause: PauseCircle,
      loader: LoaderCircle,
      check: CheckCircle2,
      alert: AlertTriangle,
      clock: Clock3,
    }[meta.icon] || PauseCircle;

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${meta.className}`}
    >
      <Icon className={`mr-1.5 h-3.5 w-3.5 ${meta.icon === "loader" ? "animate-spin" : ""}`} />
      {meta.label}
    </span>
  );
}
