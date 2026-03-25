import { useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  NotebookPen,
} from "lucide-react";

import { SERVER_URL } from "../../../middleware/config.js";

/* -------------------------------------------------------------------------- */
/*                                   helpers                                  */
/* -------------------------------------------------------------------------- */

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function formatDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString();
}

function readPlanBoardStorage(planId) {
  if (!planId) return null;

  try {
    const raw = localStorage.getItem(`plan-details-board:${planId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writePlanBoardStorage(planId, value) {
  if (!planId) return;

  try {
    localStorage.setItem(`plan-details-board:${planId}`, JSON.stringify(value));
  } catch {
    //
  }
}

/* -------------------------------------------------------------------------- */
/*                              whiteboard cards                              */
/* -------------------------------------------------------------------------- */

function WhiteboardTaskCard({ task, categoryName }) {
  return (
    <div className="w-[320px] rounded-2xl border border-border bg-card p-3 shadow-md">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-foreground break-words">
            {task.title}
          </h3>

          {task.description ? (
            <p className="mt-1 whitespace-pre-wrap break-words text-sm text-muted-foreground line-clamp-5">
              {task.description}
            </p>
          ) : null}
        </div>

        {categoryName ? (
          <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-[10px] text-secondary-foreground">
            {categoryName}
          </span>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-muted-foreground">
        {task.priority ? (
          <span className="rounded-full border border-border px-2 py-1">
            {task.priority}
          </span>
        ) : null}

        {task.is_applied ? (
          <span className="rounded-full border border-border px-2 py-1">
            Applied
          </span>
        ) : null}

        {task.due_at ? (
          <span className="rounded-full border border-border px-2 py-1">
            {formatDateTime(task.due_at)}
          </span>
        ) : null}
      </div>
    </div>
  );
}

function WhiteboardNoteCard({ note, index = 0 }) {
  const variants = [
    "bg-[var(--note-1)]",
    "bg-[var(--note-2)]",
    "bg-[var(--note-3)]",
    "bg-[var(--note-4)]",
  ];

  const variant = variants[index % variants.length];

  return (
    <div
      className={`${variant} w-[290px] rounded-2xl border border-border/60 p-4 shadow-md`}
    >
      {note.title ? (
        <h3 className="text-sm font-semibold text-foreground break-words">
          {note.title}
        </h3>
      ) : null}

      <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-foreground/90">
        {note.content}
      </p>

      <div className="mt-3 text-[11px] text-muted-foreground">
        {formatDateTime(note.updated_at || note.created_at)}
      </div>
    </div>
  );
}

function DraggableBoardItem({
  itemKey,
  x,
  y,
  zoom,
  onPositionChange,
  children,
}) {
  const handlePointerDown = (e) => {
    e.stopPropagation();

    const startX = e.clientX;
    const startY = e.clientY;
    const startLeft = x;
    const startTop = y;

    const handleMove = (moveEvent) => {
      const dx = (moveEvent.clientX - startX) / zoom;
      const dy = (moveEvent.clientY - startY) / zoom;

      onPositionChange(itemKey, {
        x: startLeft + dx,
        y: startTop + dy,
      });
    };

    const handleUp = () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      className="absolute cursor-grab active:cursor-grabbing select-none"
      style={{
        left: `${x}px`,
        top: `${y}px`,
      }}
    >
      {children}
    </div>
  );
}

function WhiteboardCanvas({ planId, tasks, notes, categories, zoom, setZoom }) {
  const [boardOffset, setBoardOffset] = useState({ x: 0, y: 0 });
  const [positions, setPositions] = useState({});

  useEffect(() => {
    const stored = readPlanBoardStorage(planId);

    if (stored?.offset) setBoardOffset(stored.offset);
    else setBoardOffset({ x: 0, y: 0 });

    if (stored?.positions) setPositions(stored.positions);
    else setPositions({});
  }, [planId]);

  useEffect(() => {
    writePlanBoardStorage(planId, {
      offset: boardOffset,
      positions,
      zoom,
    });
  }, [planId, boardOffset, positions, zoom]);

  const setItemPosition = useCallback((key, nextPosition) => {
    setPositions((prev) => ({
      ...prev,
      [key]: nextPosition,
    }));
  }, []);

  const getItemPosition = useCallback(
    (key, fallback) => positions[key] || fallback,
    [positions]
  );

  const handleCanvasPointerDown = (e) => {
    if (e.target !== e.currentTarget) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const startOffset = { ...boardOffset };

    const handleMove = (moveEvent) => {
      setBoardOffset({
        x: startOffset.x + (moveEvent.clientX - startX),
        y: startOffset.y + (moveEvent.clientY - startY),
      });
    };

    const handleUp = () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
  };

  const handleWheel = (e) => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    setZoom((prev) => clamp(prev + (e.deltaY < 0 ? 0.07 : -0.07), 0.65, 1.8));
  };

  return (
    <div
      onPointerDown={handleCanvasPointerDown}
      onWheel={handleWheel}
      className="relative h-screen w-screen overflow-hidden bg-background"
      style={{
        backgroundImage:
          "radial-gradient(circle at 1px 1px, rgba(120,120,120,0.16) 1px, transparent 0)",
        backgroundSize: "22px 22px",
      }}
    >
      <div
        className="absolute inset-0"
        style={{
          transform: `translate(${boardOffset.x}px, ${boardOffset.y}px) scale(${zoom})`,
          transformOrigin: "top left",
        }}
      >
        <div className="relative h-[2200px] w-[2400px]">
          <div className="pointer-events-none absolute left-10 top-8 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground/70">
            Tasks
          </div>

          <div className="pointer-events-none absolute left-[1320px] top-8 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground/70">
            Notes
          </div>

          {tasks.map((task, index) => {
            const position = getItemPosition(`task:${task.id}`, {
              x: 40 + (index % 3) * 380,
              y: 70 + Math.floor(index / 3) * 230,
            });

            const categoryName =
              categories.find((category) => category.id === task.category_id)?.name || "";

            return (
              <DraggableBoardItem
                key={task.id}
                itemKey={`task:${task.id}`}
                x={position.x}
                y={position.y}
                zoom={zoom}
                onPositionChange={setItemPosition}
              >
                <WhiteboardTaskCard task={task} categoryName={categoryName} />
              </DraggableBoardItem>
            );
          })}

          {notes.map((note, index) => {
            const position = getItemPosition(`note:${note.id}`, {
              x: 1320 + (index % 2) * 330,
              y: 70 + Math.floor(index / 2) * 270,
            });

            return (
              <DraggableBoardItem
                key={note.id}
                itemKey={`note:${note.id}`}
                x={position.x}
                y={position.y}
                zoom={zoom}
                onPositionChange={setItemPosition}
              >
                <WhiteboardNoteCard note={note} index={index} />
              </DraggableBoardItem>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   page                                     */
/* -------------------------------------------------------------------------- */

export default function PlanWhiteboardPage() {
  const navigate = useNavigate();
  const { planId } = useParams();

  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [notes, setNotes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [zoom, setZoom] = useState(() => {
    const raw = Number(localStorage.getItem("plan-details:whiteboard-zoom"));
    return Number.isFinite(raw) && raw > 0 ? raw : 1;
  });

  const fetchPlan = useCallback(async () => {
    try {
      setLoading(true);

      const res = await fetch(`${SERVER_URL}/plans/${planId}`, {
        credentials: "include",
      });

      const data = await res.json();

      if (!data.ok) {
        setPlan(null);
        return;
      }

      setPlan(data.plan || null);
      setTasks(Array.isArray(data.tasks) ? data.tasks : []);
      setNotes(Array.isArray(data.notes) ? data.notes : []);
      setCategories(Array.isArray(data.categories) ? data.categories : []);
    } catch {
      setPlan(null);
    } finally {
      setLoading(false);
    }
  }, [planId]);

  useEffect(() => {
    if (planId) fetchPlan();
  }, [planId, fetchPlan]);

  useEffect(() => {
    localStorage.setItem("plan-details:whiteboard-zoom", String(zoom));
  }, [zoom]);

  function handleResetBoard() {
    localStorage.removeItem(`plan-details-board:${planId}`);
    setZoom(1);
  }

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background text-foreground">
        Loading board...
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center gap-4 bg-background text-foreground">
        <h1 className="text-xl font-semibold">Plan not found</h1>
        <button
          onClick={() => navigate("/dashboard/plans")}
          className="rounded-xl border border-border bg-card px-4 py-2 hover:bg-secondary transition"
        >
          Back to plans
        </button>
      </div>
    );
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-background">
      <div className="absolute left-4 top-4 z-20 flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-card/95 px-3 py-3 shadow-lg backdrop-blur">
        <button
          onClick={() => navigate(`/dashboard/plans/${planId}`)}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary transition"
        >
          <ArrowLeft size={15} />
          Back to plan
        </button>

        <div className="mx-1 h-8 w-px bg-border" />

        <div className="text-sm font-semibold text-foreground">
          {plan.title}
        </div>

        <button
          onClick={() => setZoom((prev) => clamp(prev - 0.1, 0.65, 1.8))}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground hover:bg-secondary transition"
        >
          <ZoomOut size={14} />
        </button>

        <div className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-muted-foreground">
          {Math.round(zoom * 100)}%
        </div>

        <button
          onClick={() => setZoom((prev) => clamp(prev + 0.1, 0.65, 1.8))}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground hover:bg-secondary transition"
        >
          <ZoomIn size={14} />
        </button>

        <button
          onClick={handleResetBoard}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground hover:bg-secondary transition"
        >
          <RotateCcw size={14} />
          Reset
        </button>
      </div>

      <WhiteboardCanvas
        planId={planId}
        tasks={tasks}
        notes={notes}
        categories={categories}
        zoom={zoom}
        setZoom={setZoom}
      />
    </div>
  );
}