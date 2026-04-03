import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Loader2, PanelsTopLeft } from "lucide-react";

import { TaskDialog } from "../../../components/taskComps/task-dialog";
import { TaskList } from "../../../components/taskComps/task-list";
import { CategoryDialog } from "../../../components/categories/category-dialog";
import { AddActions } from "../../../components/baseComps/addActions";
import { TasksContext } from "../../../contexts/dashboardContexts";
import GroupBoard from "../../../components/boardComps/group-board";
import PlanHeader from "../../../components/plans/plan-header";
import PlanSummary from "../../../components/plans/plan-summary";
import TaskCategorySwitcher from "../../../components/plans/task-category-switcher";
import PlanNotesPanel from "../../../components/plans/plan-notes-panel";
import PlanMutemPanel from "../../../components/plans/plan-mutem-panel";
import PlanNoteDialog from "../../../components/plans/plan-note-dialog";
import { usePlanPage } from "../plansLaoyout";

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
    openEditCategoryDialog,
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
                onEditGroup={(group) => {
                  openEditCategoryDialog(group);
                }}
                renderItems={(group) => <TaskList tasks={group.tasks} />}
                deleteTitle={t("Delete category", "Delete category")}
                deleteDescription={(group) =>
                  `Are you sure you want to delete "${group?.title}" category? This action cannot be undone.`
                }
              />
            </div>

            <div className="min-w-0">
              <PlanNotesPanel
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

          <PlanMutemPanel />
        </div>

        <TaskDialog
          isOpen={isTaskDialogOpen}
          onClose={closeTaskDialog}
          onSubmit={editingTask ? editPlanTask : addPlanTask}
          initialTask={taskDialogInitialTask}
          categories={categories}
          openAddCategoryDialog={() => {}}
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
