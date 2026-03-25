import { useContext, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { TasksContext } from "../../contexts/dashboardContexts";
import { TaskList } from "../../components/taskComps/task-list";
import { AddActions } from "../../components/baseComps/addActions";
import GroupBoard from "../../components/boardComps/group-board";
import GroupBoardCard from "../../components/boardComps/group-board-card";
import { ConfirmActionDialog } from "../../components/baseComps/confirm-actions-dialog";

function toDateOnlyISO(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function CategoriesTasks() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [selectedDate] = useState(toDateOnlyISO(new Date()));
  const [deleteState, setDeleteState] = useState({
  open: false,
  item: null,
});
  const ctx = useContext(TasksContext);

  const {
    tasks = [],
    categories = [],
    openAddTaskDialog,
    isUser,
    handleDeleteCategory, 
  } = ctx || {};

  const [collapsedMap, setCollapsedMap] = useState({});

  if (!isUser) navigate("/dashboard");

  const tasksByCategory = useMemo(() => {
    const map = {};

    for (const category of categories) {
      map[String(category.id)] = [];
    }

    for (const task of tasks) {
      const key = String(task.category_id ?? "");
      if (!map[key]) map[key] = [];
      map[key].push(task);
    }

    return map;
  }, [tasks, categories]);

  const toggleCollapse = (groupId) => {
    setCollapsedMap((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  return (
    <div className="px-2 md:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="mt-4">
          <AddActions />
        </div>

        <div className="mt-5">
            <ConfirmActionDialog
              isOpen={deleteState.open}
              onClose={() => setDeleteState({ open: false, item: null })}
              onConfirm={() => {
                if (!deleteState.item) return;
                handleDeleteCategory(deleteState.item.id);
                setDeleteState({ open: false, item: null });
              }}
              title="Delete category"
              description={`Are you sure you want to delete "${deleteState.item?.name}" category? This action cannot be undone.`}
              confirmLabel="Delete"
              variant="danger"
          />
          <GroupBoard>

            {categories.map((cat) => {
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
                    openAddTaskDialog?.({
                      category_id: cat.id,
                    })
                  }
                  onDelete={()=>{
                    setDeleteState({
                      open: true,
                      item: cat,
                    })
                  }}
                >
                  <TaskList tasks={groupTasks} selectedDate={selectedDate} />
                </GroupBoardCard>
              );
            })}
          </GroupBoard>
        </div>
      </div>
    </div>
  );
}