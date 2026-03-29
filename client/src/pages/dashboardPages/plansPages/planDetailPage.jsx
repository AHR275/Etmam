import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ArrowLeft,
  NotebookPen,
  Sparkles,
  Loader2,
  PanelsTopLeft,
  Edit2, Trash2, 

} from "lucide-react";

import { TaskDialog } from "../../../components/taskComps/task-dialog";
import { TaskList } from "../../../components/taskComps/task-list";
import { CategoryDialog } from "../../../components/categories/category-dialog";
import { AddActions } from "../../../components/baseComps/addActions";
import { TasksContext } from "../../../contexts/dashboardContexts";
import GroupBoard from "../../../components/boardComps/group-board";
import { usePlanPage } from "../plansLaoyout";

/* -------------------------------------------------------------------------- */
/*                                   helpers                                  */
/* -------------------------------------------------------------------------- */

function formatDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString();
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
          onClick={() => setSelectedCategoryId(String(category.id))}
          className={`rounded-xl px-3 py-1.5 text-sm font-medium transition ${
            String(selectedCategoryId) === String(category.id)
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
function NoteCard({ note, index = 0, onEdit, onDelete }) {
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
        relative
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
      {/* 🔥 ACTION BUTTONS */}
   

      {/* CONTENT */}
      {note.title ? (
        <h3 className="text-sm font-semibold text-foreground break-words pr-12">
          {note.title}
        </h3>
      ) : null}

      <p className="mt-2 flex-1 whitespace-pre-wrap break-words text-sm leading-6 text-foreground/90">
        {note.content}
      </p>



      <div className="flex flex-row justify-between">

        <div className="mt-3 text-[11px] text-muted-foreground">
          {formatDateTime(note.updated_at || note.created_at)}
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>onEdit(note) }
            className="p-2 text-muted-foreground hover:text-primary hover:bg-secondary rounded-2 transition-colors"
            aria-label="Edit task"
          >
            <Edit2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() =>onDelete(note.id)}
            className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-2 transition-colors"
            aria-label="Delete task"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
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
          className="mt-4 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
        />

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={6}
          placeholder="Write your note..."
          className="mt-3 w-full resize-none rounded-xl border border-border bg-background px-3 py-2 text-sm"
        />

        <div className="mt-4 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-xl border border-border bg-background px-4 py-2 text-sm"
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

function NotesPanel({
  notes,
  noteText,
  setNoteText,
  onCreateNote,
  onEditNote,
  onDeleteNote,
  loading,
}) {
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
            onClick={() => onCreateNote()}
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
<div className="grid grid-cols-1 gap-4">
  {notes.map((note, index) => (
    <div key={note.id} className="space-y-2">
      <NoteCard
  key={note.id}
  note={note}
  index={index}
  onEdit={onEditNote}
  onDelete={onDeleteNote}
/>

      
    </div>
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
  const { t } = useTranslation();

const {
  navigate,
  planId,
  loading,
  actionLoading,
  plan,
  notes,
  tasks,
  subTasks,
  categories,
  selectedCategoryId,
  setSelectedCategoryId,
  noteText,
  setNoteText,
  isTaskDialogOpen,
  editingTask,
  isCategoryDialogOpen,
  editingCategory,

  isNoteDialogOpen,
  editingNote,
  closeNoteDialog,

  addNote,
  editNote,
  deleteNote,
  openEditNoteDialog,

  addPlanTask,
  editPlanTask,
  deleteCategory,
  addCategory,
  editCategory,
  closeTaskDialog,
  closeCategoryDialog,
  taskDialogInitialTask,
  appliedCount,
  visibleCategories,
  tasksContextValue,
} = usePlanPage();

  const categoryGroups = useMemo(() => {
    const map = {};

    for (const category of visibleCategories) {
      map[String(category.id)] = {
        id: category.id,
        title: category.name,
        color: category.color || "#3b82f6",
        tasks: [],
      };
    }

    for (const task of tasks) {
      const key = String(task.category_id ?? "uncategorized");

      if (!map[key]) {
        if (selectedCategoryId !== "all") continue;

        map[key] = {
          id: key,
          title: t("uncategorized", "Uncategorized"),
          color: "#3b82f6",
          tasks: [],
        };
      }

      map[key].tasks.push(task);
    }

    return Object.values(map);
  }, [visibleCategories, tasks, t, selectedCategoryId]);

  if (loading) {
    return (
      <div className="space-y-3 ">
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
    <TasksContext.Provider value={tasksContextValue}>
      <>
        <div className="space-y-3 px-2">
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
                onClick={() => navigate(`/dashboard/plans/${planId}/whiteboard`)}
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

              <GroupBoard
                groups={categoryGroups}
                addLabel={t("newItem", "New item")}
                deleteLabel={t("delete", "Delete")}
                onDeleteGroup={async (group) => {
                  await deleteCategory(group.id);
                }}
                renderItems={(group) => <TaskList tasks={group.tasks} />}
                deleteTitle={t("Delete category", "Delete category")}
                deleteDescription={(group) =>
                  `Are you sure you want to delete "${group?.title}" category? This action cannot be undone.`
                }
              />
            </div>

            <div className="min-w-0">
            <NotesPanel
              notes={notes}
              noteText={noteText}
              setNoteText={setNoteText}
              onCreateNote={() => addNote({ content: noteText })}
              onEditNote={openEditNoteDialog}
              onDeleteNote={deleteNote}
              loading={actionLoading}
            />
            </div>
          </div>

          <MutemPanel />
        </div>

        <TaskDialog
  isOpen={isTaskDialogOpen}
  onClose={closeTaskDialog}
  onSubmit={editingTask ? editPlanTask : addPlanTask}
  initialTask={taskDialogInitialTask}
  categories={categories}
  openAddCategoryDialog={() => {}}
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