import { useMemo, useContext, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { Loader2, PanelsTopLeft } from "lucide-react";

import { TaskDialog } from "../../../components/taskComps/task-dialog";
import { TaskList } from "../../../components/taskComps/task-list";
import { CategoryDialog } from "../../../components/categories/category-dialog";
import { AddActions } from "../../../components/baseComps/addActions";
import {
  TaskListContext,
  TasksContext,
  createTaskListContextValue,
} from "../../../../contexts/dashboardContexts";
import GroupBoard from "../../../components/boardComps/group-board";
import PlanHeader from "../../../components/plans/plan-header";
import PlanSummary from "../../../components/plans/plan-summary";
import TaskCategorySwitcher from "../../../components/plans/task-category-switcher";
import PlanNotesPanel from "../../../components/plans/plan-notes-panel";
import PlanNoteDialog from "../../../components/plans/plan-note-dialog";
import MutemPanel from "../../../components/mutem/mutem-panel";
import { MutemProvider } from "../../../../contexts/mutemContext";
// import { PlanPageContext } from "../plansLaoyout";
import { PlanPageContext } from "../../../../contexts/dashboardContexts";

export default function PlanDetailsPage() {
  const { t } = useTranslation();

  const ctx = useContext(PlanPageContext);
  const navigate = ctx?.route?.navigate;
  const planId = ctx?.route?.planId;
  const loading = ctx?.status?.loading;
  const actionLoading = ctx?.status?.actionLoading;
  const plan = ctx?.plans?.values?.current;
  const notes = ctx?.notes?.values?.items || [];
  const noteText = ctx?.notes?.values?.text;
  const setNoteText = ctx?.notes?.values?.setText;
  const editingNote = ctx?.notes?.values?.editing;
  const isNoteDialogOpen = ctx?.notes?.dialogs?.isOpen;
  const closeNoteDialog = ctx?.notes?.handles?.closeDialog;
  const addNote = ctx?.notes?.handles?.add;
  const editNote = ctx?.notes?.handles?.edit;
  const deleteNote = ctx?.notes?.handles?.delete;
  const openEditNoteDialog = ctx?.notes?.handles?.openEditDialog;
  const categories = ctx?.categories?.values?.items || [];
  const visibleCategories = ctx?.categories?.values?.visibleItems || [];
  const selectedCategoryId = ctx?.categories?.values?.selectedId;
  const setSelectedCategoryId = ctx?.categories?.values?.setSelectedId;
  const editingCategory = ctx?.categories?.values?.editing;
  const isCategoryDialogOpen = ctx?.categories?.dialogs?.isOpen;
  const addCategory = ctx?.categories?.handles?.add;
  const editCategory = ctx?.categories?.handles?.edit;
  const deleteCategory = ctx?.categories?.handles?.delete;
  const closeCategoryDialog = ctx?.categories?.handles?.closeDialog;
  const openEditCategoryDialog = ctx?.categories?.handles?.openEditDialog;
  const tasks = ctx?.categories?.tasks?.values?.items || [];
  const subTasks = ctx?.categories?.tasks?.values?.subItems || [];
  const editingTask = ctx?.categories?.tasks?.values?.editing;
  const taskDialogInitialTask = ctx?.categories?.tasks?.values?.initialTask;
  const appliedCount = ctx?.categories?.tasks?.values?.appliedCount || 0;
  const isTaskDialogOpen = ctx?.categories?.tasks?.dialogs?.isOpen;
  const addPlanTask = ctx?.categories?.tasks?.handles?.add;
  const editPlanTask = ctx?.categories?.tasks?.handles?.edit;
  const closeTaskDialog = ctx?.categories?.tasks?.handles?.closeDialog;
  const tasksContextValue = ctx?.tasksContextValue;
  const taskListCtx = useMemo(
    () => createTaskListContextValue(tasksContextValue),
    [tasksContextValue]
  );
  const applyPlanMutemItems = useCallback(
    ({ categories: createdCategories = [], tasks: createdTasks = [], notes: createdNotes = [] }) => {
      if (createdCategories.length) {
        ctx?.categories?.values?.setItems?.((prev) => [...createdCategories, ...prev]);
      }

      if (createdTasks.length) {
        ctx?.categories?.tasks?.values?.setItems?.((prev) => [...createdTasks, ...prev]);
        const createdSubTasks = createdTasks.flatMap((task) => task.subTasks || []);
        if (createdSubTasks.length) {
          ctx?.categories?.tasks?.values?.setSubItems?.((prev) => [
            ...createdSubTasks,
            ...prev,
          ]);
        }
      }

      if (createdNotes.length) {
        ctx?.notes?.values?.setItems?.((prev) => [...createdNotes, ...prev]);
      }

      const nextUpdatedAt = new Date().toISOString();
      ctx?.plans?.values?.setCurrent?.((prev) =>
        prev ? { ...prev, updated_at: nextUpdatedAt } : prev
      );
      ctx?.plans?.values?.setItems?.((prev) =>
        Array.isArray(prev)
          ? prev.map((item) =>
              String(item.id) === String(planId)
                ? {
                    ...item,
                    updated_at: nextUpdatedAt,
                    tasks_count:
                      Number(item.tasks_count || tasks.length) + createdTasks.length,
                    notes_count:
                      Number(item.notes_count || notes.length) + createdNotes.length,
                  }
                : item
            )
          : prev
      );
    },
    [ctx, planId, tasks.length, notes.length]
  );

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
              <TaskListContext.Provider value={taskListCtx}>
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
                renderItems={
                  

                    (group) => <TaskList tasks={group.tasks} />
                 
                }
                deleteTitle={t("Delete category", "Delete category")}
                deleteDescription={(group) =>
                  `Are you sure you want to delete "${group?.title}" category? This action cannot be undone.`
                }
                onAddGroupItem={(group) =>
                  ctx?.categories?.tasks?.handles?.openAddDialog?.({
                    category_id: group.id,
                  })
                }
              />
             </TaskListContext.Provider>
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

          <MutemProvider
            scope="plan"
            planId={planId}
            applyCreatedItems={applyPlanMutemItems}
            initialInsight={{
              title: "Mutem for this plan",
              text:
                notes.length > 0
                  ? "I can turn these notes into draft tasks, spot missing steps, or help tighten the plan."
                  : "Share a rough idea, and I can help shape it into categories, draft tasks, or planning notes.",
            }}
            placeholder="Ask Mutem to shape this plan, answer a question, or draft the next steps..."
          >
            <MutemPanel
              title="Mutem for This Plan"
              subtitle="Use Mutem like a planning partner. It can answer questions, draft plan tasks, add categories, and capture notes without leaving the page."
            />
          </MutemProvider>
        </div>

        <TaskDialog
          isOpen={isTaskDialogOpen}
          onClose={closeTaskDialog}
          onSubmit={editingTask ? editPlanTask : addPlanTask}
          initialTask={taskDialogInitialTask}
          categories={categories}
          openAddCategoryDialog={ctx?.categories?.handles?.openAddDialog}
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
