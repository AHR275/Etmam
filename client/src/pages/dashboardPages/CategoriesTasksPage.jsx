import { useContext, useMemo, useState } from "react";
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
  const taskListCtx = useMemo(() => createTaskListContextValue(ctx), [ctx]);

  if (!isUser) navigate("/dashboard");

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
            onDeleteGroup={(group) => {
              handleDeleteCategory?.(group.id);
            }}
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
