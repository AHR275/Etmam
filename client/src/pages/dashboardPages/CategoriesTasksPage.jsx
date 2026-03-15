import { useContext, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { TasksContext } from "../../contexts/dashboardContexts";
import { TaskList } from "../../components/taskComps/task-list";
import { AddActions } from "../../components/addActions";

function toDateOnlyISO(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function CategoriesTasks() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [selectedDate] = useState(toDateOnlyISO(new Date()));
  const ctx = useContext(TasksContext);

  const { tasks = [], categories = [], openAddTaskDialog, openEditCategoryDialog, isUser } = ctx || {};
  if (!isUser) navigate("/dashboard");

  // default selected category = first one (or "" if none)
  const [selectedCategoryId, setSelectedCategoryId] = useState(categories?.[0]?.id ?? "");

  // if categories load after first render, set default once
  useMemo(() => {
    if (!selectedCategoryId && categories?.length) {
      setSelectedCategoryId(categories[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories]);

  const filteredTasks = useMemo(() => {
    if (!selectedCategoryId) return [];
    return tasks.filter((t) => String(t.category_id) === String(selectedCategoryId));
  }, [tasks, selectedCategoryId]);

  const selectedCategory = useMemo(
    () => categories.find((c) => String(c.id) === String(selectedCategoryId)),
    [categories, selectedCategoryId]
  );

  return (
    <div className="px-6">
      <div className="max-w-4xl mx-auto">
        {/* Categories navigation (horizontal) */}
        <div className="mt-4">
          <AddActions />
          <div className="flex mt-3 items-center justify-between gap-3">
            <div className="flex-1 overflow-x-auto px-2">
              <div className="flex gap-2 min-w-max pb-2">
                {categories.map((cat) => {
                  const active = String(cat.id) === String(selectedCategoryId);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategoryId(cat.id)}
                      className={`px-4 py-2 rounded-2 border transition-colors whitespace-nowrap
                        ${
                          active
                            ? ` text-primary-foreground border-primary`
                            : "bg-card text-foreground border-border hover:bg-secondary"
                        }`}
                      style={active ? { backgroundColor: cat.color } : null}
                      title={cat.name}
                      aria-label={t("dashboard.categories.selectCategoryAria", { name: cat.name })}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Optional small label */}
          {selectedCategory ? (
            <p className="text-sm text-muted-foreground mt-2">
              {t("dashboard.categories.showingTasksIn")}{" "}
              <span className="font-semibold text-foreground">{selectedCategory.name}</span>
            </p>
          ) : null}
        </div>

        <div className="space-y-4 mt-4">
          <TaskList tasks={filteredTasks} selectedDate={selectedDate} />
        </div>
      </div>
    </div>
  );
}