import { useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, NotebookPen, Sparkles, Loader2, PanelsTopLeft } from "lucide-react";

import { SERVER_URL } from "../../../middleware/config.js";
import { TaskDialog } from "../../../components/taskComps/task-dialog";
import { TaskList } from "../../../components/taskComps/task-list";
import { CategoryDialog } from "../../../components/categories/category-dialog";
import { AddActions } from "../../../components/baseComps/addActions";
import { TasksContext } from "../../../contexts/dashboardContexts";
import GroupBoard from "../../../components/boardComps/group-board";
import GroupBoardCard from "../../../components/boardComps/group-board-card";

/* -------------------------------------------------------------------------- */
/*                                   helpers                                  */
/* -------------------------------------------------------------------------- */

function formatDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString();
}

function toYMDInTZ(dateLike, tz) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(dateLike));
}

/* -------------------------------------------------------------------------- */
/*                                  sections                                  */
/* -------------------------------------------------------------------------- */

function PlanHeader({ plan, onBack }) {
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

function PlanSummary({ tasksCount, notesCount, subTasksCount, appliedCount }) {
  return (
    <div className="inline-flex max-w-full flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-border bg-card px-4 py-2.5 text-xs md:text-sm">
      <span className="text-muted-foreground">
        Tasks: <span className="font-semibold text-foreground">{tasksCount}</span>
      </span>
      <span className="text-muted-foreground">
        Notes: <span className="font-semibold text-foreground">{notesCount}</span>
      </span>
      <span className="text-muted-foreground">
        Subtasks: <span className="font-semibold text-foreground">{subTasksCount}</span>
      </span>
      <span className="text-muted-foreground">
        Applied: <span className="font-semibold text-foreground">{appliedCount}</span>
      </span>
    </div>
  );
}

function TaskCategorySwitcher({
  categories,
  selectedCategoryId,
  setSelectedCategoryId,
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => setSelectedCategoryId("all")}
        className={`rounded-xl px-3 py-1.5 text-sm font-medium transition ${
          selectedCategoryId === "all"
            ? "bg-[var(--primary0)] text-white"
            : "border border-border bg-background text-foreground hover:bg-secondary"
        }`}
      >
        All
      </button>

      {categories.map((category) => (
        <button
          key={category.id}
          onClick={() => setSelectedCategoryId(category.id)}
          className={`rounded-xl px-3 py-1.5 text-sm font-medium transition ${
            selectedCategoryId === category.id
              ? "bg-[var(--primary0)] text-white"
              : "border border-border bg-background text-foreground hover:bg-secondary"
          }`}
        >
          {category.name}
        </button>
      ))}
    </div>
  );
}

function NoteCard({ note, index = 0 }) {
  const variants = [
    "bg-[var(--note-1)]",
    "bg-[var(--note-2)]",
    "bg-[var(--note-3)]",
    "bg-[var(--note-4)]",
  ];

  const variant = variants[index % variants.length];

  return (
    <div
      className={`
        ${variant}
        rounded-2xl
        p-4
        border border-border/60
        shadow-sm
        hover:shadow-md
        transition
        min-h-[160px]
        flex flex-col
      `}
    >
      {note.title ? (
        <h3 className="text-sm font-semibold text-foreground break-words">
          {note.title}
        </h3>
      ) : null}

      <p className="mt-2 flex-1 whitespace-pre-wrap break-words text-sm leading-6 text-foreground/90">
        {note.content}
      </p>

      <div className="mt-3 text-[11px] text-muted-foreground">
        {formatDateTime(note.updated_at || note.created_at)}
      </div>
    </div>
  );
}

function NotesPanel({ notes, noteText, setNoteText, onCreateNote, loading }) {
  return (
    <section className="min-w-0 space-y-3">
      <div className="rounded-2xl border border-border bg-card p-3">
        <div className="mb-3 flex items-center gap-2">
          <NotebookPen size={16} className="text-muted-foreground" />
          <h2 className="text-sm font-semibold text-foreground">Notes</h2>
        </div>

        <textarea
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          rows={3}
          placeholder="Write a thought, idea, or reminder..."
          className="w-full resize-none rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />

        <div className="mt-2 flex justify-end">
          <button
            onClick={onCreateNote}
            disabled={loading || !noteText.trim()}
            className="rounded-xl border border-border bg-background px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary transition disabled:opacity-50"
          >
            Add note
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-3">
        <div className="mb-3 flex items-center gap-2">
          <NotebookPen size={16} className="text-muted-foreground" />
          <h2 className="text-sm font-semibold text-foreground">
            Notes ({notes.length})
          </h2>
        </div>

        {notes.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-background px-4 py-8 text-center text-sm text-muted-foreground">
            No notes yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {notes.map((note, index) => (
              <NoteCard key={note.id} note={note} index={index} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function MutemPanel() {
  return (
    <section className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center gap-2">
        <Sparkles size={16} className="text-muted-foreground" />
        <h2 className="text-sm font-semibold text-foreground">Mutem</h2>
      </div>

      <p className="mt-2 text-sm text-muted-foreground">
        Use Mutem to organize notes, turn thoughts into draft tasks, and prepare
        this plan before applying it to your system.
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        <button className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground hover:bg-secondary transition">
          Break notes into tasks
        </button>
        <button className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground hover:bg-secondary transition">
          Suggest missing steps
        </button>
        <button className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground hover:bg-secondary transition">
          Prepare apply
        </button>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   page                                     */
/* -------------------------------------------------------------------------- */

export default function PlanDetailsPage() {
  const navigate = useNavigate();
  const { planId } = useParams();

  const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [plan, setPlan] = useState(null);
  const [notes, setNotes] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [subTasks, setSubTasks] = useState([]);
  const [categories, setCategories] = useState([]);

  const [selectedCategoryId, setSelectedCategoryId] = useState("all");
  const [noteText, setNoteText] = useState("");
  const [collapsedMap, setCollapsedMap] = useState({});

  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskDialogDraft, setTaskDialogDraft] = useState(null);

  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const fetchPlan = useCallback(async () => {
    try {
      setLoading(true);

      const res = await fetch(`${SERVER_URL}/plans/${planId}`, {
        credentials: "include",
      });

      const data = await res.json();

      if (!data.ok) {
        console.error(data.error || "Failed to fetch plan");
        setPlan(null);
        return;
      }

      setPlan(data.plan || null);
      setNotes(Array.isArray(data.notes) ? data.notes : []);
      setTasks(Array.isArray(data.tasks) ? data.tasks : []);
      setSubTasks(Array.isArray(data.sub_tasks) ? data.sub_tasks : []);
      setCategories(Array.isArray(data.categories) ? data.categories : []);
    } catch (error) {
      console.error("fetchPlan error:", error);
      setPlan(null);
    } finally {
      setLoading(false);
    }
  }, [planId]);

  useEffect(() => {
    if (planId) fetchPlan();
  }, [planId, fetchPlan]);

  function toggleCollapse(categoryId) {
    setCollapsedMap((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  }

  function handleOpenNewTask(prefill = null) {
    if (!categories.length) {
      setEditingCategory(null);
      setIsCategoryDialogOpen(true);
      return;
    }

    setEditingTask(null);
    setTaskDialogDraft(prefill);
    setIsTaskDialogOpen(true);
  }

  function handleEditTask(task) {
    setEditingTask(task);
    setTaskDialogDraft(null);
    setIsTaskDialogOpen(true);
  }

  async function handleCreateNote() {
    const content = noteText.trim();
    if (!content) return;

    try {
      setActionLoading(true);

      const res = await fetch(`${SERVER_URL}/plans/${planId}/notes`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      const data = await res.json();

      if (!data.ok) {
        console.error(data.error || "Failed to create note");
        return;
      }

      setNotes((prev) => [...prev, data.note]);
      setNoteText("");
      setPlan((prev) =>
        prev
          ? {
              ...prev,
              updated_at:
                data.note?.updated_at || data.note?.created_at || prev.updated_at,
            }
          : prev
      );
    } catch (error) {
      console.error("handleCreateNote error:", error);
    } finally {
      setActionLoading(false);
    }
  }

  async function handleAddPlanTask(task) {
    try {
      const payload = { ...task };

      if (payload.due_at) {
        payload.due_at = new Date(payload.due_at).toISOString();
      }

      const res = await fetch(`${SERVER_URL}/plans/${planId}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        console.error("Create plan task failed:", data);
        return;
      }

      setIsTaskDialogOpen(false);
      setTaskDialogDraft(null);
      await fetchPlan();
    } catch (error) {
      console.error("handleAddPlanTask error:", error);
    }
  }

  async function handleEditPlanTask(task) {
    try {
      const payload = { ...task };

      if (payload.due_at) {
        payload.due_at = new Date(payload.due_at).toISOString();
      }

      const res = await fetch(`${SERVER_URL}/plans/${planId}/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        console.error("Update plan task failed:", data);
        return;
      }

      setIsTaskDialogOpen(false);
      setEditingTask(null);
      setTaskDialogDraft(null);
      await fetchPlan();
    } catch (error) {
      console.error("handleEditPlanTask error:", error);
    }
  }

  async function handleDeletePlanTask(task) {
    try {
      const res = await fetch(`${SERVER_URL}/plans/${planId}/tasks/${task.id}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        console.error("Delete plan task failed:", data);
        return;
      }

      await fetchPlan();
    } catch (error) {
      console.error("handleDeletePlanTask error:", error);
    }
  }

  async function handleAddPlanSubTask(subTask) {
    try {
      const res = await fetch(
        `${SERVER_URL}/plans/${planId}/tasks/${subTask.task_id}/sub-tasks`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            title: subTask.title,
            description: subTask.description || "",
          }),
        }
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        console.error("Create plan sub task failed:", data);
        return;
      }

      await fetchPlan();
    } catch (error) {
      console.error("handleAddPlanSubTask error:", error);
    }
  }

  async function handleEditPlanSubTask(subTask) {
    try {
      const res = await fetch(
        `${SERVER_URL}/plans/${planId}/tasks/${subTask.task_id}/sub-tasks/${subTask.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            title: subTask.title,
            description: subTask.description || "",
          }),
        }
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        console.error("Update plan sub task failed:", data);
        return;
      }

      await fetchPlan();
    } catch (error) {
      console.error("handleEditPlanSubTask error:", error);
    }
  }

  async function handleDeletePlanSubTask(subTask) {
    try {
      const res = await fetch(
        `${SERVER_URL}/plans/${planId}/tasks/${subTask.task_id}/sub-tasks/${subTask.id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        console.error("Delete plan sub task failed:", data);
        return;
      }

      await fetchPlan();
    } catch (error) {
      console.error("handleDeletePlanSubTask error:", error);
    }
  }

  async function handleAddCategory(name, color) {
    try {
      const res = await fetch(`${SERVER_URL}/plan-categories`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan_id: planId,
          name,
          color,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        console.error("Create plan category failed:", data);
        return;
      }

      setIsCategoryDialogOpen(false);
      setEditingCategory(null);
      await fetchPlan();
    } catch (error) {
      console.error("handleAddCategory error:", error);
    }
  }

  async function handleEditCategory(initialCategory, name, color) {
    try {
      const res = await fetch(`${SERVER_URL}/plan-categories/${initialCategory.id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, color }),
      });

      const data = await res.json();

      if (!res.ok) {
        console.error("Update plan category failed:", data);
        return;
      }

      setIsCategoryDialogOpen(false);
      setEditingCategory(null);
      await fetchPlan();
    } catch (error) {
      console.error("handleEditCategory error:", error);
    }
  }

  const appliedCount = useMemo(
    () => tasks.filter((task) => task.is_applied).length,
    [tasks]
  );

  const tasksByCategory = useMemo(() => {
    const grouped = {};

    for (const category of categories) {
      grouped[String(category.id)] = [];
    }

    for (const task of tasks) {
      const key = String(task.category_id || "uncategorized");
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(task);
    }

    return grouped;
  }, [tasks, categories]);

  const visibleCategories = useMemo(() => {
    if (selectedCategoryId === "all") return categories;
    return categories.filter((category) => category.id === selectedCategoryId);
  }, [categories, selectedCategoryId]);

  const selectedDate = useMemo(() => {
    if (plan?.updated_at) return new Date(plan.updated_at);
    return new Date();
  }, [plan]);

  const taskDialogInitialTask = useMemo(() => {
    if (editingTask) return editingTask;
    if (taskDialogDraft) return taskDialogDraft;
    return undefined;
  }, [editingTask, taskDialogDraft]);

  const planTasksContext = useMemo(
    () => ({
      user: { id: plan?.user_id },
      isUser: true,

      tasks,
      setTasks,

      categories,
      setCategories,

      dailyEvaluation: [],
      categoryEvaluation: [],

      openAddTaskDialog: handleOpenNewTask,
      openEditTaskDialog: handleEditTask,
      openAddCategoryDialog: () => {
        setEditingCategory(null);
        setIsCategoryDialogOpen(true);
      },

      deleteTask: handleDeletePlanTask,
      toggleComplete: async () => {},
      toggleSubComplete: async () => {},

      handleAddSubTask: handleAddPlanSubTask,
      handleEditSubTask: handleEditPlanSubTask,
      handleDeleteSubTask: handleDeletePlanSubTask,

      handleAttachFileToTask: async () => {},
      handleDeleteFileFromTask: async () => {},

      refreshTasks: fetchPlan,
      refreshCategories: fetchPlan,

      toYMDInTZ: (dateLike) => toYMDInTZ(dateLike, userTimeZone),
      userTimeZone,
    }),
    [plan?.user_id, tasks, categories, userTimeZone, fetchPlan]
  );

  if (loading) {
    return (
      <div className="space-y-3">
        <div className="h-20 animate-pulse rounded-2xl border border-border bg-card" />
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1fr)_220px]">
          <div className="h-12 animate-pulse rounded-2xl border border-border bg-card" />
          <div className="h-12 animate-pulse rounded-2xl border border-border bg-card" />
        </div>
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <div className="h-[540px] animate-pulse rounded-2xl border border-border bg-card" />
          <div className="h-[540px] animate-pulse rounded-2xl border border-border bg-card" />
        </div>
        <div className="h-36 animate-pulse rounded-2xl border border-border bg-card" />
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="rounded-2xl border border-border bg-card px-6 py-8 text-center">
        <h1 className="text-lg font-semibold text-foreground">Plan not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The plan may have been deleted or you may not have access to it.
        </p>

        <button
          onClick={() => navigate("/dashboard/plans")}
          className="mt-4 rounded-xl bg-[var(--primary0)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 transition"
        >
          Back to plans
        </button>
      </div>
    );
  }

  return (
    <TasksContext.Provider value={planTasksContext}>
      <>
        <div className="space-y-3">
          <PlanHeader
            plan={plan}
            onBack={() => navigate("/dashboard/plans")}
          />

          <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-start">
            <PlanSummary
              tasksCount={tasks.length}
              notesCount={notes.length}
              subTasksCount={subTasks.length}
              appliedCount={appliedCount}
            />

            <div className="flex flex-wrap justify-start gap-2 xl:justify-end">
              <AddActions />

              <button
                onClick={() => navigate(`/plans/${planId}/whiteboard`)}
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition"
              >
                <PanelsTopLeft size={15} />
                <span>Open whiteboard</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 xl:grid-cols-[80%_20%]">
            <div className="min-w-0 space-y-3">
              <div className="rounded-2xl border border-border bg-card px-4 py-3">
                <TaskCategorySwitcher
                  categories={categories}
                  selectedCategoryId={selectedCategoryId}
                  setSelectedCategoryId={setSelectedCategoryId}
                />
              </div>

              <GroupBoard>
                {visibleCategories.map((cat) => {
                  const groupTasks = tasksByCategory[String(cat.id)] || [];
                  const collapsed = !!collapsedMap[String(cat.id)];

                  return (
                    <GroupBoardCard
                      key={cat.id}
                      title={cat.name}
                      count={groupTasks.length}
                      color={cat.color || "#3b82f6"}
                      collapsed={collapsed}
                      onToggleCollapse={() => toggleCollapse(String(cat.id))}
                      onAdd={() =>
                        handleOpenNewTask({
                          category_id: cat.id,
                        })
                      }
                    >
                      <TaskList
                        tasks={groupTasks}
                        selectedDate={selectedDate}
                        categories={categories}
                      />
                    </GroupBoardCard>
                  );
                })}

                {visibleCategories.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-10 text-center text-sm text-muted-foreground">
                    No categories found.
                  </div>
                ) : null}
              </GroupBoard>
            </div>

            <div className="min-w-0">
              <NotesPanel
                notes={notes}
                noteText={noteText}
                setNoteText={setNoteText}
                onCreateNote={handleCreateNote}
                loading={actionLoading}
              />
            </div>
          </div>

          <MutemPanel />
        </div>

        <TaskDialog
          isOpen={isTaskDialogOpen}
          onClose={() => {
            setIsTaskDialogOpen(false);
            setEditingTask(null);
            setTaskDialogDraft(null);
          }}
          onSubmit={editingTask ? handleEditPlanTask : handleAddPlanTask}
          initialTask={taskDialogInitialTask}
          categories={categories}
          openAddCategoryDialog={() => {
            setEditingCategory(null);
            setIsCategoryDialogOpen(true);
          }}
        />

        <CategoryDialog
          isOpen={isCategoryDialogOpen}
          onClose={() => {
            setIsCategoryDialogOpen(false);
            setEditingCategory(null);
          }}
          handleAddCategory={handleAddCategory}
          handleEditCategory={handleEditCategory}
          initialCategory={editingCategory || undefined}
          user_id={plan?.user_id}
        />

        {actionLoading ? (
          <div className="fixed bottom-5 right-5 inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm text-foreground shadow-lg">
            <Loader2 size={15} className="animate-spin" />
            <span>Saving...</span>
          </div>
        ) : null}
      </>
    </TasksContext.Provider>
  );
}