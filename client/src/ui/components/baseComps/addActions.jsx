import { useContext } from "react";
import { Plus } from "lucide-react";
// import { TasksContext } from "../dashboard"; // adjust path if needed
import { TasksContext } from "../../../contexts/dashboardContexts";
import { useTranslation } from "react-i18next";

export function AddActions() {
  const { t } = useTranslation();
  const ctx = useContext(TasksContext);

  const openAddCategoryDialog = ctx?.categories?.handles?.openAddDialog;
  const openAddTaskDialog = ctx?.categories?.tasks?.handles?.openAddDialog;

  return (
    <div className="flex gap-2 justify-end">
      <button
        type="button"
        onClick={openAddCategoryDialog}
        disabled={!openAddCategoryDialog}
        className="flex items-center gap-2 px-3 py-2 bg-[var(--primary0)] text-[var(--primary0-foreground)] rounded-2 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Plus className="w-5 h-5" />
        {t("actions.addCategory")}
      </button>

      <button
        type="button"
        onClick={openAddTaskDialog}
        disabled={!openAddTaskDialog}
        className="flex items-center gap-2 px-4 py-2 bg-[var(--primary0)] text-[var(--primary0-foreground)] rounded-2 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Plus className="w-5 h-5" />
        {t("actions.addTask")}
      </button>
    </div>
  );
}
