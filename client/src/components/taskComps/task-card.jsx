import { Edit2, Trash2, Clock, Calendar, Bell, CheckCircle2, Circle } from "lucide-react";
import { useContext, useState } from "react";
import { TasksContext } from "../../contexts/dashboardContexts";
import SubTasks from "./subTasks";
import TaskAttachments from "./taskAttachments";
import TaskDetailsPanels from "./taskDetailsPanels";


const difficultyColors = {
  easy: "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300",
  medium: "bg-yellow-100 dark:bg-yellow-900/70 text-yellow-700 dark:text-yellow-300",
  hard: "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300",
};

const importanceColors = {
  low: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300",
  medium: "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300",
  high: "bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300",
};



function toISODateOnly(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** -----------------------
 *  SAFE DATE HELPERS
 *  - Handles ISO/timestamp/Date
 *  - Handles Hijri strings like 1445/09/10 or 1445-09-10 (also Arabic digits)
 *  - Converts Hijri -> Gregorian (approx tabular)
 *  ----------------------- */

// Convert Arabic-Indic digits to Western digits (١٢٣ -> 123)
function toWesternDigits(input) {
  if (input == null) return "";
  return String(input)
    .replace(/[٠-٩]/g, (d) => "0123456789"[d.charCodeAt(0) - 1632])
    .replace(/[۰-۹]/g, (d) => "0123456789"[d.charCodeAt(0) - 1776]);
}

// Tabular Hijri -> JD -> Gregorian (approx; may differ 0–2 days vs Umm al-Qura)
function islamicToJD(y, m, d) {
  return (
    d +
    Math.ceil(29.5 * (m - 1)) +
    (y - 1) * 354 +
    Math.floor((3 + 11 * y) / 30) +
    1948439.5 -
    1
  );
}

function jdToGregorian(jd) {
  let z = Math.floor(jd + 0.5);
  let a = z;
  let b = a + 1524;
  let c = Math.floor((b - 122.1) / 365.25);
  let d = Math.floor(365.25 * c);
  let e = Math.floor((b - d) / 30.6001);

  let day = b - d - Math.floor(30.6001 * e);
  let month = e < 14 ? e - 1 : e - 13;
  let year = month > 2 ? c - 4716 : c - 4715;

  return { year, month, day };
}

function hijriToGregorianDate(hy, hm, hd) {
  const jd = islamicToJD(hy, hm, hd);
  const g = jdToGregorian(jd);
  return new Date(g.year, g.month - 1, g.day);
}

// Parse many formats into a valid Gregorian Date object, or null
function safeParseDate(value) {
  if (!value) return null;

  // Date instance
  if (value instanceof Date) {
    return isNaN(value.getTime()) ? null : value;
  }

  // Numeric timestamp
  if (typeof value === "number") {
    const d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
  }

  // Strings
  const raw = toWesternDigits(value).trim();
  if (!raw) return null;

  // If it's a numeric string timestamp
  if (/^\d+$/.test(raw)) {
    const asNum = Number(raw);
    const d = new Date(asNum);
    if (!isNaN(d.getTime())) return d;
  }

  // Try native parsing first (ISO, RFC, etc.)
  const d1 = new Date(raw);
  if (!isNaN(d1.getTime())) return d1;

  // Try Hijri patterns: 1445/09/10 or 1445-09-10
  const m = raw.match(/^(\d{3,4})[\/-](\d{1,2})[\/-](\d{1,2})$/);
  if (m) {
    const y = Number(m[1]);
    const mo = Number(m[2]);
    const da = Number(m[3]);

    // Heuristic: Hijri years usually around 13xx–15xx
    if (y >= 1300 && y <= 1700 && mo >= 1 && mo <= 12 && da >= 1 && da <= 30) {
      const d2 = hijriToGregorianDate(y, mo, da);
      return isNaN(d2.getTime()) ? null : d2;
    }
  }

  return null;
}

function toISODateOnlySafe(value) {
  const d = safeParseDate(value);
  if (!d) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function formatLocalDateSafe(value) {
  const d = safeParseDate(value);
  if (!d) return "";
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}/${month}/${day}`;
}

/** -----------------------
 *  Original helpers (kept)
 *  ----------------------- */

function formatLocalDateFromTimestamp(ts) {
  // kept for compatibility (now safe)
  return formatLocalDateSafe(ts);
}

function weekdayLabelFromDbValue(dbDay) {
  // dbDay: 1..7 (Mon..Sun)
  const map = { 1: "Mon", 2: "Tue", 3: "Wed", 4: "Thu", 5: "Fri", 6: "Sat", 7: "Sun" };
  return map[dbDay] ?? String(dbDay);
}

export function TaskCard({ task, selectedDate }) {
  const { openEditTaskDialog, deleteTask, toggleComplete, categories,handleAttachFileToTask ,handleDeleteFileFromTask} = useContext(TasksContext);

  const category = categories.find((c) => c.id === task.category_id);

  const getScheduleText = () => {
    // One-time
    if (task.type === "one_time") {
      if (task.due_at) return `Due: ${formatLocalDateSafe(task.due_at)}`;
      return "One-time task";
    }

    // Recurring
    if (task.type === "recurring") {
      const duration = `(${formatLocalDateSafe(task.recurrence_start_date)} ~ ${formatLocalDateSafe(
        task.recurrence_end_date
      )})`;

      if (task.recurrence_frequency === "daily") {
        if (task.recurrence_interval === 1) return "Repeats daily " + duration;
        return `Repeats every ${task.recurrence_interval} days ${duration}`;
      }

      if (task.recurrence_frequency === "weekly") {
        const days = Array.isArray(task.recurrence_by_weekday) ? task.recurrence_by_weekday : [];
        if (days.length) {
          const labels = days
            .slice()
            .sort((a, b) => a - b)
            .map(weekdayLabelFromDbValue)
            .join(", ");
          return `Weekly: ${labels} ${duration}`;
        }
        return "Weekly";
      }

      if (task.recurrence_frequency === "monthly") {
        const days = Array.isArray(task.recurrence_by_monthday) ? task.recurrence_by_monthday : [];
        if (days.length) return `Monthly: Day ${days.slice().sort((a, b) => a - b).join(", ")} ${duration}`;
        return "Monthly";
      }

      // fallback
      return "Recurring task";
    }

    return "Task";
  };

  const getTimeText = () => {
    // For one_time tasks, you might store time in due_at; for recurring, time_of_day is used.
    if (task.type === "recurring") return task.time_of_day || null;

    if (task.type === "one_time") {
      if (!task.due_at) return null;

      const d = safeParseDate(task.due_at);
      if (!d) return null;

      const hh = String(d.getHours()).padStart(2, "0");
      const mm = String(d.getMinutes()).padStart(2, "0");
      // If due_at was saved without time, this will show 00:00; you can hide that if you want.
      return `${hh}:${mm}`;
    }

    return null;
  };

  const getReminderText = () => {
    if (!task.reminder_enabled) return null;
    if (task.reminder_before_minutes == null) return null;
    return `${task.reminder_before_minutes} min before`;
  };



  const today = toISODateOnly(new Date()); // kept
  void today; // avoid lint unused if you don't use it elsewhere

  // Normalize selectedDate safely (works if selectedDate is Hijri or ISO)
  const normalizedSelectedDate = toISODateOnlySafe(selectedDate) || selectedDate;

  // SAFE isCompleted: no crashes if completed_on is Hijri
  const isCompleted =
    Array.isArray(task.completedDates) &&
    task.completedDates.some((c) => {
      const completedDayISO = toISODateOnlySafe(c.completed_on);
      return completedDayISO && completedDayISO === normalizedSelectedDate;
    });

  // Helper to convert hex color to rgba with opacity
  const hexToRgba = (hex, opacity) => {
    if (!hex || typeof hex !== "string" || !hex.startsWith("#") || hex.length !== 7) return undefined;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  };

  const categoryNameColor = (hex) => {
    if (!hex || typeof hex !== "string" || !hex.startsWith("#") || hex.length !== 7) return undefined;
    const r = parseInt(hex.slice(1, 3), 16);
    const rp = r <= 180 ? r + 40 : r - 40;
    const g = parseInt(hex.slice(3, 5), 16);
    const gp = g <= 180 ? g + 40 : g - 40;
    const b = parseInt(hex.slice(5, 7), 16);
    const bp = b <= 180 ? b + 40 : b - 40;
    return `rgba(${rp}, ${gp}, ${bp}, 225)`;
  };


  const borderWidth = () =>{
  if(task.difficulty==='hard')return "4px"
  else if(task.difficulty==='medium')return "3px"
  else if(task.difficulty==='easy')return "2px"

}
const borderColor = () =>{
  if(task.importance==='high')return category ? hexToRgba(category.color, 0.8) : undefined;
  else if(task.importance==='medium')return category ? hexToRgba(category.color, 0.5) : undefined;
  else if(task.importance==='low')return  category ? hexToRgba(category.color, 0.3) : undefined;

}




  

  // Get background color based on category
  const backgroundColor = category ? hexToRgba(category.color, 0.2) : undefined;
  // const borderColor = category ? hexToRgba(category.color, 0.5) : undefined;

  const timeText = getTimeText();
  const reminderText = getReminderText();

  const [open, setOpen] = useState(false);
  const isRtl = localStorage.getItem("lang")==="ar"?true : false ; 
  return (
    
      <div
        className={` rounded-2 py-2 px-3 md:p-5 shadow-sm
        transition-all duration-300 ease-in-out overflow-hidden
        ${open ? "h-fit py-5" : "max-h-[50px]"}
        ${isCompleted ? "opacity-60" : ""}`
        
      
      
      }
        style={{
          backgroundColor,
          borderColor:borderColor(),
          borderWidth:borderWidth(),
        }}
      >
        <div className="flex items-start gap-2 md:gap-4">


          <div className="flex-1 min-w-0">
           <div className="flex items-start gap-3 mb-2">
            {/* Completion checkbox */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleComplete(task.id, task.completedDates, normalizedSelectedDate);
              }}
              className="mt-1 text-muted-foreground hover:text-primary transition-colors flex-shrink-0"
              aria-label={isCompleted ? "Mark as incomplete" : "Mark as complete"}
            >
              {isCompleted ? <CheckCircle2 className="w-6 h-6 text-primary" /> : <Circle className="w-6 h-6" />}
            </button>
            <button
              className="flex-1 min-w-0"
              type="button"
              onClick={() => setOpen(!open)}
            >
              <h3
                className={`text-lg font-medium ${
                  isCompleted ? "line-through" : ""
                } ${isRtl ? "text-right" : "text-left"} ${
                  !open ? "truncate" : "text-clip"
                }`}
              >
                {task.title}
              </h3>
            </button>

            <div className="flex gap-2 shrink-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openEditTaskDialog(task);
                }}
                className="p-2 text-muted-foreground hover:text-primary hover:bg-secondary rounded-2 transition-colors"
                aria-label="Edit task"
              >
                <Edit2 className="w-5 h-5" />
              </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteTask(task);
                  }}
                  className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-2 transition-colors"
                  aria-label="Delete task"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            {task.description && <p className="text-muted-foreground mb-4">{task.description}</p>}

       
            <TaskDetailsPanels normalizedSelectedDate={normalizedSelectedDate} task={task}/>


            {/* Task metadata */}
            <div className="space-y-2 mb-4">
              <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  <span>{getScheduleText()}</span>
                </div>

                {timeText && (
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    <span>{timeText}</span>
                  </div>
                )}

                {reminderText && (
                  <div className="flex items-center gap-1.5">
                    <Bell className="w-4 h-4" />
                    <span>{reminderText}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2">
              {category && (
                <span
                  className="px-3 py-1 rounded-full text-m flex items-center gap-1.5"
                  style={{
                    backgroundColor: `${category.color}20`,
                    color: `${categoryNameColor(category.color)}`,
                    borderWidth: "1px",
                    borderColor: "#ababab",
                  }}
                >
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: category.color }} />
                  {category.name}
                </span>
              )}

              <span
                className={`px-3 py-1 rounded-full text-sm ${difficultyColors[task.difficulty]}`}
                style={{ borderWidth: "1px", borderColor: "#ababab" }}
              >
                {task.difficulty?.charAt(0).toUpperCase() + task.difficulty?.slice(1)}
              </span>

              <span
                className={`px-3 py-1 rounded-full text-sm ${importanceColors[task.importance]}`}
                style={{ borderWidth: "1px", borderColor: "#ababab" }}
              >
                {task.importance?.charAt(0).toUpperCase() + task.importance?.slice(1)} Priority
              </span>
            </div>
          </div>
        </div>
      </div>
   
  );
}