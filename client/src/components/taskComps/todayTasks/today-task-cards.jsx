import { useContext, useState } from "react";
import {
  AlertTriangle,
  ChevronDown,
  GripVertical,
  Check,
  Clock3,
  LoaderCircle,
  Pause,
  TimerReset,
  CircleX,
  CheckCircle2 , 
  Circle 
} from "lucide-react";
import {
  getTaskStatusMeta,
  getTaskStatusValue,
  TASK_STATUS_OPTIONS,
  getTaskIcon
} from "../../../lib/taskStatus";
import { formatTaskTiming, hexToRgba } from "./today-tasks-utils";
import { TasksContext } from "../../../contexts/dashboardContexts";


export function getTaskStatusForDate(task, dateStr, todayISO = null) {
  if (!dateStr) return task?.latestStatus?.status || "waiting";

  const match = (task?.statusHistory || []).find(
    (item) => item.status_date === dateStr
  );

  if (match?.status) return match.status;
  if (todayISO && dateStr < todayISO) return "missed";

  return "waiting";
}

export function hasTaskStatusForDate(task, dateStr) {
  if (!dateStr) return false;

  return (task?.statusHistory || []).some(
    (item) => item.status_date === dateStr
  );
}




function TaskStatusInline({ status }) {
  const meta = getTaskStatusMeta(status);

  return (
    <div className="flex  items-center gap-2">
      {getTaskIcon(meta)}
      <span className="text-sm font-medium text-muted-foreground">
        {meta.label}
      </span>
    </div>
  );
}
function StatusDropdownInline({
  task,
  status,
  onChange,
  loading = false,
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const currentStatus = status || getTaskStatusValue(task);
  const currentMeta = getTaskStatusMeta(currentStatus);

  return (
    <div className="relative z-50">
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          if (disabled || loading) return;
          setOpen((prev) => !prev);
        }}
        disabled={disabled || loading}
        className={`inline-flex items-center gap-2 rounded-full px-0 py-1 text-sm font-medium transition ${
          disabled ? "cursor-not-allowed opacity-60" : "hover:opacity-80"
        }`}
      >
        {loading ? (
          <LoaderCircle className="h-4 w-4 animate-spin text-muted-foreground" />
        ) : (
          getTaskIcon(currentMeta)
        )}

        <span className="text-sm font-medium text-muted-foreground">
          {currentMeta.label}
        </span>

     
      </button>

      {open && !disabled ? (
        <div className="absolute left-0 top-full z-[200] mt-2 w-48 rounded-[20px] border border-border bg-card p-2 shadow-xl">
          {TASK_STATUS_OPTIONS.map((option) => {
            const meta = getTaskStatusMeta(option.value);

            return (
              <button
                key={option.value}
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  setOpen(false);
                  if (option.value !== currentStatus) {
                    onChange?.(option.value);
                  }
                }}
                className="flex w-full items-center justify-between rounded-2xl px-2 py-1 text-left text-sm transition hover:bg-accent/60"
              >
                <span className="inline-flex items-center gap-2 text-foreground">
                  {getTaskIcon(meta)}
                  {meta.label}
                </span>

                {option.value === currentStatus ? (
                  <span className="text-xs text-muted-foreground">
                    Current
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
function SharedTodayTaskCard({
  task,
  categoryColor,
  categoryName,
  status,
  selected = false,
  dragging = false,
  compact = false,
  showStatus = false,
  onClick,
  onDoubleClick,
  onDragStart,
  onDragEnd,
  bottomStatusSlot = null,
  compeletionTaskSlot= null , 
}) {

  
  const pillBackground = categoryColor
    ? hexToRgba(categoryColor, 0.1)
    : undefined;
  const indicatorColor = categoryColor || "var(--border)";

  return (
    <div
      className={`group relative overflow-visible rounded-2xl ${
        dragging ? "scale-[0.98] opacity-90" : ""
      }`}
      style={{ backgroundColor: indicatorColor }}
    >
      <div
        draggable
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        onClick={onClick}
        onDoubleClick={onDoubleClick}
        className={`relative rounded-2xl w-[98%] ml-auto border-b border-border/70 bg-card transition-all duration-200 ${
          selected
            ? "ring-1 ring-[var(--primary0)]/40"
            : "hover:border-foreground/20"
        } py-3 px-2`}
        
      >
        {/* <div
          className="absolute inset-y-0  -z-1 -left-1 w-3 h-full rounded rounded-[5px]"
          style={{ backgroundColor: indicatorColor }}
        /> */}
 

        <div className={compact ? "pl-4" : "pl-5"}>
          <div
            className={`mb-1 flex items-start justify-between gap-4 ${
              compact ? "text-xs" : "text-sm"
            }`}
          >
            <div className="flex min-w-0 items-center gap-">
              
              <span
                className="truncate rounded-2 px-3 py-1"
                style={{
                  backgroundColor: pillBackground,
                  color: categoryColor || undefined,
                }}
              >
                {categoryName || "Uncategorized"}
              </span>
            </div>

            <span className="shrink-0 text-muted-foreground">
              {formatTaskTiming(task)}
            </span>
          </div>
          <div className="flex flex-row gap-1">

  
            {compeletionTaskSlot}
       

            <h6
              className={`text-foreground ${
                compact ? "line-clamp-2 text-sm" : "text-[1.05rem] font-semibold"
              }`}
              >
              {task.title}
            </h6>

          </div>
          <div className="mt-1">
            {bottomStatusSlot
              ? bottomStatusSlot
              : showStatus
              ? <TaskStatusInline status={status} />
              : null}
          </div>
        </div>
      </div>
    </div>
  );
}



export function CalendarTaskCard({
  task,
  occurrenceDate,
  categoryColor,
  categoryName,
  selected = false,
  dragging = false,
  statusLoading = false,
  statusDisabled = false,
  todayISO = null,
  compact = false,
  onClick,
  onDoubleClick,
  onStatusChange,
  onDragStart,
  onDragEnd,
  selectedDateISO , 
}) {
  const statusForDate = getTaskStatusForDate(task, occurrenceDate, todayISO);
  const ctx = useContext(TasksContext); 
  const handles = ctx.categories.tasks.handles; 

  return (
    <SharedTodayTaskCard
      task={task}
      categoryColor={categoryColor}
      categoryName={categoryName}
      status={statusForDate}
      selected={selected}
      dragging={dragging}
      compact={compact}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      bottomStatusSlot={
        <StatusDropdownInline
          task={task}
          status={statusForDate}
          onChange={onStatusChange}
          loading={statusLoading}
          disabled={statusDisabled}
        />
      }
      compeletionTaskSlot={
       
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const statuses = task.statusHistory;
                console.log(statuses);
                const status = statuses.filter(s=>s.status_date==occurrenceDate)[0]||{status:'waiting',status_date:occurrenceDate };
                console.log(status , occurrenceDate);
                handles.toggleComplete(task.id, status );
              }}
              className="mt-1 text-muted-foreground hover:text-primary transition-colors flex-shrink-0"
              aria-label={statusForDate==='completed'||statusForDate==='overdued' ? "Mark as incomplete" : "Mark as complete"}
            >
              {statusForDate==='completed'||statusForDate==='overdued' ? (
                <CheckCircle2 className="w-6 h-6 text-green-600" />
              ) : (
                <Circle className="w-6 h-6" />
              )}
            </button>
      
      }
    />
  );
}

export function PanelTaskCard({
  task,
  categoryColor,
  categoryName,
  status,
  selected = false,
  dragging = false,
  onClick,
  onDoubleClick,
  onDragStart,
  onDragEnd,
}) {
  return (
    <SharedTodayTaskCard
      task={task}
      categoryColor={categoryColor}
      categoryName={categoryName}
      status={status}
      selected={selected}
      dragging={dragging}
      showStatus={true}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
    />
  );
}