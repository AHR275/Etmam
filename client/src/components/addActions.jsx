import { useContext } from "react";
import { Plus } from "lucide-react";
// import { TasksContext } from "../dashboard"; // adjust path if needed
import { TasksContext } from "../pages/dashboard";

export function AddActions() {
  const ctx = useContext(TasksContext);

  const { openAddCategoryDialog, openAddTaskDialog } = ctx || {};

  return (
    <div className="flex gap-2 justify-end">
      <button
        type="button"
        onClick={openAddCategoryDialog}
        disabled={!openAddCategoryDialog}
        className="flex items-center gap-2 px-3 py-2 bg-primary text-primary-foreground rounded-2 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Plus className="w-5 h-5" />
        Add Category
      </button>

      <button
        type="button"
        onClick={openAddTaskDialog}
        disabled={!openAddTaskDialog}
        className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-2 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Plus className="w-5 h-5" />
        Add Task
      </button>
    </div>
  );
}