import {
  AlertTriangle,
  Check,
  CircleX,
  Clock3,
  LoaderCircle,
  Pause,
  TimerReset,
} from "lucide-react";

export const TASK_STATUS_OPTIONS = [
  { value: "waiting", label: "Waiting" },
  { value: "progressing", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "missed", label: "Missed" },
  { value: "delayed", label: "Delayed" },
  { value: "overdued", label: "Overdue" },
];

export function getTaskStatusValue(task) {
  return task?.latestStatus?.status || "waiting";
}

export function isTaskDone(task) {
  return getTaskStatusValue(task) === "completed";
}

export function getTaskStatusMeta(status) {
  const normalized = status || "waiting";

  const map = {
    waiting: {
      label: "Waiting",
      className: "bg-slate-100 text-slate-700 border-slate-200",
      dotClassName: "bg-slate-500",
      icon: "pause",
    },
    progressing: {
      label: "In Progress",
      className: "bg-blue-100 text-blue-700 border-blue-200",
      dotClassName: "bg-sky-500",
      icon: "loader",
    },
    completed: {
      label: "Completed",
      className: "bg-emerald-100 text-emerald-700 border-emerald-200",
      dotClassName: "bg-emerald-500",
      icon: "check",
    },
    missed: {
      label: "Missed",
      className: "bg-red-100 text-red-700 border-red-200",
      dotClassName: "bg-red-500",
      icon: "x",
    },
    delayed: {
      label: "Delayed",
      className: "bg-amber-100 text-amber-700 border-amber-200",
      dotClassName: "bg-amber-500",
      icon: "clock",
    },
    overdued: {
      label: "Overdue",
      className: "bg-rose-100 text-rose-700 border-rose-200",
      dotClassName: "bg-rose-500",
      icon: "clock-alert",
    },
  };

  return map[normalized] ?? map.waiting;
}

export function getTaskIcon(meta) {
  switch (meta.icon) {
    case "loader":
      return <LoaderCircle className="h-4 w-4 animate-spin text-sky-500" />;

    case "check":
      return <Check className="h-4 w-4 text-emerald-500" />;

    case "pause":
      return <Pause className="h-4 w-4 text-slate-500" />;

    case "x":
      return <CircleX className="h-4 w-4 text-red-500" />;

    case "clock":
      return <Clock3 className="h-4 w-4 text-amber-500" />;

    case "clock-alert":
      return <TimerReset className="h-4 w-4 text-rose-500" />;

    case "alert":
      return <AlertTriangle className="h-4 w-4 text-orange-500" />;

    default:
      return <div className={`h-2.5 w-2.5 rounded-full ${meta.dotClassName}`} />;
  }
}