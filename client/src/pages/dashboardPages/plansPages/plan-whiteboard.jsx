import { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  NotebookPen,
  Plus,
} from "lucide-react";

import GroupBoardCard from "../../../components/boardComps/group-board-card";
import { TaskList } from "../../../components/taskComps/task-list";
import { TaskDialog } from "../../../components/taskComps/task-dialog";
import { CategoryDialog } from "../../../components/categories/category-dialog";
import { TasksContext } from "../../../contexts/dashboardContexts";
import { usePlanPage } from "../plansLaoyout";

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
/*                              draggable wrapper                             */
/* -------------------------------------------------------------------------- */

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
      className="absolute cursor-grab active:cursor-grabbing"
      style={{
        left: `${x}px`,
        top: `${y}px`,
      }}
    >
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  notes UI                                  */
/* -------------------------------------------------------------------------- */

function WhiteboardNoteCard({ note, index = 0, onEdit, onDelete }) {
  const variants = [
    "bg-[var(--note-1)]",
    "bg-[var(--note-2)]",
    "bg-[var(--note-3)]",
    "bg-[var(--note-4)]",
  ];

  const variant = variants[index % variants.length];

  return (
    <div
      className={`${variant} rounded-2xl border border-border/60 p-4 shadow-sm min-w-[300px] max-w-[320px]`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {note.title ? (
            <h3 className="text-sm font-semibold text-foreground break-words">
              {note.title}
            </h3>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(note);
            }}
            className="rounded-lg p-2 text-muted-foreground hover:bg-background/70 hover:text-foreground transition"
            aria-label="Edit note"
          >
            <NotebookPen size={14} />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(note.id);
            }}
            className="rounded-lg p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition"
            aria-label="Delete note"
          >
            <RotateCcw size={14} className="hidden" />
            <span className="text-xs font-semibold">×</span>
          </button>
        </div>
      </div>

      <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-foreground/90">
        {note.content}
      </p>

      <div className="mt-3 text-[11px] text-muted-foreground">
        {formatDateTime(note.updated_at || note.created_at)}
      </div>
    </div>
  );
}

function NoteDialog({ isOpen, onClose, onSubmit, initialNote }) {
  const [title, setTitle] = useState(initialNote?.title || "");
  const [content, setContent] = useState(initialNote?.content || "");

  useEffect(() => {
    setTitle(initialNote?.title || "");
    setContent(initialNote?.content || "");
  }, [initialNote]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-4 shadow-xl">
        <h2 className="text-lg font-semibold text-foreground">
          {initialNote ? "Edit note" : "New note"}
        </h2>

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
          className="mt-4 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground"
        />

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={6}
          placeholder="Write your note..."
          className="mt-3 w-full resize-none rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground"
        />

        <div className="mt-4 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-xl border border-border bg-background px-4 py-2 text-sm text-foreground"
          >
            Cancel
          </button>

          <button
            onClick={() =>
              onSubmit({
                ...(initialNote || {}),
                title,
                content,
              })
            }
            className="rounded-xl bg-[var(--primary0)] px-4 py-2 text-sm text-white"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              whiteboard canvas                             */
/* -------------------------------------------------------------------------- */

function WhiteboardCanvas({
  planId,
  tasks,
  notes,
  categories,
  zoom,
  setZoom,
  tasksContextValue,
  onOpenEditNote,
  onDeleteNote,
}) {
  const [boardOffset, setBoardOffset] = useState({ x: 0, y: 0 });
  const [positions, setPositions] = useState({});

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

  const groups = useMemo(() => {
    const safeCategories = Array.isArray(categories) ? categories : [];
    const safeTasks = Array.isArray(tasks) ? tasks : [];

    const categoryGroups = safeCategories.map((category) => ({
      id: category.id,
      title: category.name,
      color: category.color,
      tasks: safeTasks.filter(
        (task) => String(task.category_id) === String(category.id)
      ),
    }));

    const uncategorizedTasks = safeTasks.filter(
      (task) =>
        !task.category_id ||
        !safeCategories.some(
          (category) => String(category.id) === String(task.category_id)
        )
    );

    if (uncategorizedTasks.length > 0) {
      categoryGroups.push({
        id: "uncategorized",
        title: "Uncategorized",
        color: null,
        tasks: uncategorizedTasks,
      });
    }

    return categoryGroups;
  }, [categories, tasks]);

  const handleCanvasPointerDown = (e) => {
    const isMiddleMouse = e.button === 1;
    const isDirectCanvasClick = e.target === e.currentTarget;

    if (!isMiddleMouse && !isDirectCanvasClick) return;

    e.preventDefault();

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
  e.preventDefault();

  if (e.shiftKey) {
    setBoardOffset((prev) => ({
      ...prev,
      x: prev.x - e.deltaY,
    }));
    return;
  }

  const rect = e.currentTarget.getBoundingClientRect();
  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;

  const zoomStep = 0.08;

  setZoom((prevZoom) => {
    const nextZoom = clamp(
      prevZoom + (e.deltaY < 0 ? zoomStep : -zoomStep),
      0.1,
      1.8
    );

    const scaleRatio = nextZoom / prevZoom;

    setBoardOffset((prevOffset) => ({
      x: mouseX - (mouseX - prevOffset.x) * scaleRatio,
      y: mouseY - (mouseY - prevOffset.y) * scaleRatio,
    }));

    return nextZoom;
  });
};

  return (
    <TasksContext.Provider value={tasksContextValue}>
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
          <div className="relative h-[2200px] w-[3200px]">
            {groups.map((group, index) => {
              const position = getItemPosition(`group:${group.id}`, {
                x: 40 + (index % 3) * 460,
                y: 80 + Math.floor(index / 3) * 540,
              });

              return (
                <DraggableBoardItem
                  key={group.id}
                  itemKey={`group:${group.id}`}
                  x={position.x}
                  y={position.y}
                  zoom={zoom}
                  onPositionChange={setItemPosition}
                >
                  <div className="w-[400px]">
                    <GroupBoardCard
                      id={group.id}
                      title={group.title}
                      count={group.tasks.length}
                      color={group.color}
                      collapsed={false}
                      onAdd={
                        group.id === "uncategorized"
                          ? () => onOpenAddTask()
                          : () => onOpenAddTask({ category_id: group.id })
                      }
                      onDelete={
                        group.id === "uncategorized"
                          ? undefined
                          : () => {}
                      }
                      addLabel="New task"
                    >
                      <TaskList tasks={group.tasks} />
                    </GroupBoardCard>
                  </div>
                </DraggableBoardItem>
              );
            })}

            {notes.map((note, index) => {
              const position = getItemPosition(`note:${note.id}`, {
                x: 1600 + (index % 2) * 360,
                y: 100 + Math.floor(index / 2) * 280,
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
                  <WhiteboardNoteCard
                    note={note}
                    index={index}
                    onEdit={onOpenEditNote}
                    onDelete={onDeleteNote}
                  />
                </DraggableBoardItem>
              );
            })}

            {notes.length === 0 ? (
              <DraggableBoardItem
                itemKey="notes:empty"
                x={1600}
                y={100}
                zoom={zoom}
                onPositionChange={setItemPosition}
              >
                <div className="w-[320px] rounded-2xl border border-dashed border-border bg-card/80 p-4 text-sm text-muted-foreground">
                  No notes yet
                </div>
              </DraggableBoardItem>
            ) : null}

            
          </div>
        </div>
      </div>
    </TasksContext.Provider>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   page                                     */
/* -------------------------------------------------------------------------- */

export default function PlanWhiteboardPage() {
  const navigate = useNavigate();

  const {
    planId,
    plan,
    tasks,
    notes,
    categories,
    loading,
    tasksContextValue,

    isTaskDialogOpen,
    editingTask,
    taskDialogInitialTask,
    closeTaskDialog,
    addPlanTask,
    editPlanTask,

    isCategoryDialogOpen,
    editingCategory,
    closeCategoryDialog,
    addCategory,
    editCategory,

    isNoteDialogOpen,
    editingNote,
    closeNoteDialog,
    addNote,
    editNote,
    deleteNote,

    openAddTaskDialog,
    openAddCategoryDialog,
    openAddNoteDialog,
    openEditNoteDialog,
  } = usePlanPage();

  const [zoom, setZoom] = useState(() => {
    const raw = Number(localStorage.getItem("plan-details:whiteboard-zoom"));
    return Number.isFinite(raw) && raw > 0 ? raw : 1;
  });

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
      <div className="absolute left-4 top-4 z-20 flex flex-wrap items-center gap-2 rounded-2xl bg-card/90 px-3 py-3 shadow-lg backdrop-blur">
  <button
    onClick={() => navigate(`/dashboard/plans/${planId}`)}
    className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary transition"
  >
    <ArrowLeft size={15} />
    Back
  </button>

  <div className="mx-1 h-6 w-px bg-border/60" />

  <div className="max-w-[220px] truncate text-sm font-semibold text-foreground">
    {plan.title}
  </div>

  <div className="mx-1 h-6 w-px bg-border/60" />

  <div className="inline-flex items-center gap-1 rounded-xl bg-background/80 p-1">
    <button
      onClick={() => setZoom((prev) => clamp(prev - 0.1, 0.1, 1.8))}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-foreground hover:bg-secondary transition"
      aria-label="Zoom out"
    >
      <ZoomOut size={15} />
    </button>

    <div className="min-w-[58px] text-center text-sm font-medium text-muted-foreground">
      {Math.round(zoom * 100)}%
    </div>

    <button
      onClick={() => setZoom((prev) => clamp(prev + 0.1, 0.1, 1.8))}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-foreground hover:bg-secondary transition"
      aria-label="Zoom in"
    >
      <ZoomIn size={15} />
    </button>

    <button
      onClick={handleResetBoard}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-foreground hover:bg-secondary transition"
      aria-label="Reset board"
    >
      <RotateCcw size={15} />
    </button>
  </div>

  <div className="mx-1 h-6 w-px bg-border/60" />

  <div className="inline-flex items-center gap-1 rounded-xl bg-background/80 p-1">
    <button
      onClick={openAddCategoryDialog}
      className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary transition"
    >
      <Plus size={14} />
      Category
    </button>

    <button
      onClick={() => openAddTaskDialog()}
      className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary transition"
    >
      <Plus size={14} />
      Task
    </button>

    <button
      onClick={openAddNoteDialog}
      className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary transition"
    >
      <NotebookPen size={14} />
      Note
    </button>
  </div>
</div>

     <WhiteboardCanvas
  planId={planId}
  tasks={tasks}
  notes={notes}
  categories={categories}
  zoom={zoom}
  setZoom={setZoom}
  tasksContextValue={tasksContextValue}
  onOpenEditNote={openEditNoteDialog}
  onDeleteNote={deleteNote}
/>

      <TaskDialog
        isOpen={isTaskDialogOpen}
        onClose={closeTaskDialog}
        onSubmit={editingTask ? editPlanTask : addPlanTask}
        initialTask={taskDialogInitialTask}
        categories={categories}
        openAddCategoryDialog={openAddCategoryDialog}
      />

      <CategoryDialog
        isOpen={isCategoryDialogOpen}
        onClose={closeCategoryDialog}
        handleAddCategory={addCategory}
        handleEditCategory={editCategory}
        initialCategory={editingCategory || undefined}
        user_id={plan?.user_id}
      />

      <NoteDialog
        isOpen={isNoteDialogOpen}
        onClose={closeNoteDialog}
        onSubmit={editingNote ? editNote : addNote}
        initialNote={editingNote || undefined}
      />
    </div>
  );
}