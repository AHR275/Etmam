import { useContext, useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import {
  TasksContext,
  TaskListContext,
  createTaskListContextValue,
} from "../../contexts/dashboardContexts";
import { TaskList } from "../../components/taskComps/task-list";
import { AddActions } from "../../components/baseComps/addActions";
import GroupBoard from "../../components/boardComps/group-board";

function toDateOnlyISO(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function CategoriesTasks() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [selectedDate] = useState(toDateOnlyISO(new Date()));

  const ctx = useContext(TasksContext);

  const tasks = ctx?.categories?.tasks?.values?.items || [];
  const categories = ctx?.categories?.values?.items || [];
  const openAddTaskDialog = ctx?.categories?.tasks?.handles?.openAddDialog;
  const isUser = ctx?.app?.isUser;
  const onEditCategory = ctx?.categories?.handles?.openEditDialog;
  const handleDeleteCategory = ctx?.categories?.handles?.delete;
  
  // Get the centralized confirm dialog from Dashboard context
  const openConfirmDialog = ctx?.dialogs?.confirm?.open;
  
  const taskListCtx = useMemo(() => createTaskListContextValue(ctx), [ctx]);

  if (!isUser) navigate("/dashboard");

  // Create a wrapper that uses the Dashboard's confirm dialog
  const handleDeleteCategoryWithConfirm = useCallback((category) => {
    // Validate category
    if (!category || !category.id) {
      console.error("Cannot delete category: invalid category", category);
      return;
    }
    
    // Use Dashboard's centralized confirm dialog
    if (openConfirmDialog) {
      openConfirmDialog({
        item: category,
        title: t("dialogs.deleteCategory.title", "Delete Category"),
        description: t("dialogs.deleteCategory.description", `Are you sure you want to delete "${category.title || category.name}"? Tasks in this category will become uncategorized.`),
        confirmLabel: t("common.delete", "Delete"),
        variant: "danger",
        onConfirm: () => handleDeleteCategory(category.id),
      });
    } else {
      // Fallback if confirm dialog not available (shouldn't happen)
      console.warn("Confirm dialog not available, deleting directly");
      handleDeleteCategory(category.id);
    }
  }, [openConfirmDialog, handleDeleteCategory, t]);

  const categoryGroups = useMemo(() => {
    const map = {};

    for (const category of categories) {
      map[String(category.id)] = {
        id: category.id,
        title: category.name,
        color: category.color || "#3b82f6",
        tasks: [],
      };
    }

    for (const task of tasks) {
      const key = String(task.category_id ?? "");

      if (!map[key]) {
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
  }, [categories, tasks, t]);

  return (
    <div className="px-2 md:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="mt-4">
          <AddActions />
        </div>

        <div className="mt-5">
          <TaskListContext.Provider value={taskListCtx}>
            <GroupBoard
              groups={categoryGroups}
              addLabel={t("newItem", "New item")}
              deleteLabel={t("delete", "Delete")}
              onAddGroupItem={(group) => {
                openAddTaskDialog?.({
                  category_id: group.id,
                });
              }}
              onEditGroup={(group) => {
                onEditCategory?.(group);
              }}
              onDeleteGroup={handleDeleteCategoryWithConfirm}  // Use wrapped handler
              renderItems={(group) => (
                <TaskList tasks={group.tasks} selectedDate={selectedDate} />
              )}
            />
          </TaskListContext.Provider>
        </div>
      </div>
    </div>
  );
}