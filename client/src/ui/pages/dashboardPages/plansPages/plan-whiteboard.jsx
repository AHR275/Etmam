import { useEffect, useState, useCallback, useMemo, useContext } from "react";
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
import {
  PlanPageContext,
  TaskListContext,
  TasksContext,
  createTaskListContextValue,
} from "../../../../contexts/dashboardContexts";
import PlanNoteCard from   "../../../components/plans/plan-note-card";
import PlanNoteDialog from "../../../components/plans/plan-note-dialog";
// import { PlanPageContext } from "../plansLaoyout";
// import { PlanPageContext } from "../../../contexts/dashboardContexts";

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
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
  onOpenAddTask,
}) {
  const [boardOffset, setBoardOffset] = useState({ x: 0, y: 0 });
  const [positions, setPositions] = useState({});
  const taskListCtx = useMemo(
    () => createTaskListContextValue(tasksContextValue),
    [tasksContextValue]
  );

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
                      onDelete={group.id === "uncategorized" ? undefined : () => {}}
                      addLabel="New task"
                    >
                      <TaskListContext.Provider value={taskListCtx}>
                        <TaskList tasks={group.tasks} />
                      </TaskListContext.Provider>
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
                  <PlanNoteCard
                    note={note}
                    index={index}
                    onEdit={onOpenEditNote}
                    onDelete={onDeleteNote}
                    className="min-w-[300px] max-w-[320px]"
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

export default function PlanWhiteboardPage() {
  const navigate = useNavigate();

  const {
    route,
    status,
    plans,
    notes: notesBranch,
    categories: categoriesBranch,
    tasksContextValue,
  } = useContext(PlanPageContext);

  const planId = route?.planId;
  const plan = plans?.values?.current;
  const tasks = categoriesBranch?.tasks?.values?.items || [];
  const notes = notesBranch?.values?.items || [];
  const categories = categoriesBranch?.values?.items || [];
  const loading = status?.loading;
  const actionLoading = status?.actionLoading;
  const isTaskDialogOpen = categoriesBranch?.tasks?.dialogs?.isOpen;
  const editingTask = categoriesBranch?.tasks?.values?.editing;
  const taskDialogInitialTask = categoriesBranch?.tasks?.values?.initialTask;
  const closeTaskDialog = categoriesBranch?.tasks?.handles?.closeDialog;
  const addPlanTask = categoriesBranch?.tasks?.handles?.add;
  const editPlanTask = categoriesBranch?.tasks?.handles?.edit;
  const isCategoryDialogOpen = categoriesBranch?.dialogs?.isOpen;
  const editingCategory = categoriesBranch?.values?.editing;
  const closeCategoryDialog = categoriesBranch?.handles?.closeDialog;
  const addCategory = categoriesBranch?.handles?.add;
  const editCategory = categoriesBranch?.handles?.edit;
  const isNoteDialogOpen = notesBranch?.dialogs?.isOpen;
  const editingNote = notesBranch?.values?.editing;
  const closeNoteDialog = notesBranch?.handles?.closeDialog;
  const addNote = notesBranch?.handles?.add;
  const editNote = notesBranch?.handles?.edit;
  const deleteNote = notesBranch?.handles?.delete;
  const openAddTaskDialog = categoriesBranch?.tasks?.handles?.openAddDialog;
  const openAddCategoryDialog = categoriesBranch?.handles?.openAddDialog;
  const openAddNoteDialog = notesBranch?.handles?.openAddDialog;
  const openEditNoteDialog = notesBranch?.handles?.openEditDialog;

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
        onOpenAddTask={openAddTaskDialog}
      />

      <TaskDialog
        isOpen={isTaskDialogOpen}
        onClose={closeTaskDialog}
        onSubmit={editingTask ? editPlanTask : addPlanTask}
        initialTask={taskDialogInitialTask}
        categories={categories}
        openAddCategoryDialog={openAddCategoryDialog}
        loading={actionLoading}
      />

      <CategoryDialog
        isOpen={isCategoryDialogOpen}
        onClose={closeCategoryDialog}
        handleAddCategory={addCategory}
        handleEditCategory={editCategory}
        initialCategory={editingCategory || undefined}
        user_id={plan?.user_id}
        loading={actionLoading}
      />

      <PlanNoteDialog
        isOpen={isNoteDialogOpen}
        onClose={closeNoteDialog}
        onSubmit={editingNote ? editNote : addNote}
        initialNote={editingNote || undefined}
        loading={actionLoading}
      />
    </div>
  );
}
