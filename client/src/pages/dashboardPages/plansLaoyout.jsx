import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Outlet, useNavigate, useParams } from "react-router-dom";

import { SERVER_URL } from "../../middleware/config.js";

const PlanPageContext = createContext(null);

export function usePlanPage() {
  const context = useContext(PlanPageContext);

  if (!context) {
    throw new Error("usePlanPage must be used inside PlanLayout");
  }

  return context;
}

function toYMDInTZ(dateLike, tz) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(dateLike));
}

export default function PlanLayout() {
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
  const [editingNote, setEditingNote] = useState(null);
  const [isNoteDialogOpen, setIsNoteDialogOpen] = useState(false);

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
        setPlan(null);
        return;
      }

      setPlan(data.plan || null);
      setNotes(Array.isArray(data.notes) ? data.notes : []);
      setCategories(Array.isArray(data.categories) ? data.categories : []);
      const safeTasks = Array.isArray(data.tasks) ? data.tasks : [];
      const safeSubTasks = Array.isArray(data.sub_tasks) ? data.sub_tasks : [];

      // group subtasks by task_id
      const subTasksMap = {};

      for (const sub of safeSubTasks) {
        const key = String(sub.task_id);

        if (!subTasksMap[key]) {
          subTasksMap[key] = [];
        }

        subTasksMap[key].push(sub);
      }

      // attach to tasks
      const tasksWithSubTasks = safeTasks.map((task) => ({
        ...task,
        subTasks: subTasksMap[String(task.id)] || [],
      }));

      setTasks(tasksWithSubTasks);
      setSubTasks(safeSubTasks); // optional (you can remove later)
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

  const closeTaskDialog = useCallback(() => {
    setIsTaskDialogOpen(false);
    setEditingTask(null);
    setTaskDialogDraft(null);
  }, []);

  const closeCategoryDialog = useCallback(() => {
    setIsCategoryDialogOpen(false);
    setEditingCategory(null);
  }, []);

  const closeNoteDialog = useCallback(() => {
  setIsNoteDialogOpen(false);
  setEditingNote(null);
}, []);

  const openAddNoteDialog = useCallback(() => {
    setEditingNote(null);
    setIsNoteDialogOpen(true);
  }, []);

  const openEditNoteDialog = useCallback((note) => {
    setEditingNote(note);
    setIsNoteDialogOpen(true);
  }, []);

  const openAddTaskDialog = useCallback(
    (prefill = null) => {
      if (!categories.length) {
        setEditingCategory(null);
        setIsCategoryDialogOpen(true);
        return;
      }

      setEditingTask(null);
      setTaskDialogDraft(prefill);
      setIsTaskDialogOpen(true);
    },
    [categories.length]
  );

  const openEditTaskDialog = useCallback((task) => {
    setEditingTask(task);
    setTaskDialogDraft(null);
    setIsTaskDialogOpen(true);
  }, []);

  const openAddCategoryDialog = useCallback(() => {
    setEditingCategory(null);
    setIsCategoryDialogOpen(true);
  }, []);

  const openEditCategoryDialog = useCallback((category) => {
    setEditingCategory(category);
    setIsCategoryDialogOpen(true);
  }, []);

  const addNote = useCallback(
  async (payload) => {
    const content = (payload?.content || "").trim();
    const title = (payload?.title || "").trim();

    if (!content) return false;

    try {
      setActionLoading(true);

      const res = await fetch(`${SERVER_URL}/plans/${planId}/notes`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          content,
        }),
      });

      const data = await res.json();

      if (!data.ok) {
        console.error(data.error || "Failed to create note");
        return false;
      }

      setNotes((prev) => [...prev, data.note]);
      setNoteText("");
      closeNoteDialog();

      setPlan((prev) =>
        prev
          ? {
              ...prev,
              updated_at:
                data.note?.updated_at ||
                data.note?.created_at ||
                prev.updated_at,
            }
          : prev
      );

      return true;
    } catch (error) {
      console.error("addNote error:", error);
      return false;
    } finally {
      setActionLoading(false);
    }
  },
  [planId, closeNoteDialog]
);

const editNote = useCallback(
  async (note) => {
    const content = (note?.content || "").trim();
    const title = (note?.title || "").trim();

    if (!note?.id || !content) return false;

    try {
      setActionLoading(true);

      const res = await fetch(`${SERVER_URL}/plans/${planId}/notes/${note.id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          content,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        console.error(data.error || "Failed to update note");
        return false;
      }

      await fetchPlan();
      closeNoteDialog();
      return true;
    } catch (error) {
      console.error("editNote error:", error);
      return false;
    } finally {
      setActionLoading(false);
    }
  },
  [planId, fetchPlan, closeNoteDialog]
);

const deleteNote = useCallback(
  async (noteId) => {
    if (!noteId) return false;

    try {
      setActionLoading(true);

      const res = await fetch(`${SERVER_URL}/plans/${planId}/notes/${noteId}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        console.error(data.error || "Failed to delete note");
        return false;
      }

      await fetchPlan();
      return true;
    } catch (error) {
      console.error("deleteNote error:", error);
      return false;
    } finally {
      setActionLoading(false);
    }
  },
  [planId, fetchPlan]
);
  const addPlanTask = useCallback(
    async (task) => {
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
          return false;
        }

        closeTaskDialog();
        await fetchPlan();
        return true;
      } catch (error) {
        console.error("addPlanTask error:", error);
        return false;
      }
    },
    [planId, fetchPlan, closeTaskDialog]
  );

  const editPlanTask = useCallback(
    async (task) => {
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
          return false;
        }

        closeTaskDialog();
        await fetchPlan();
        return true;
      } catch (error) {
        console.error("editPlanTask error:", error);
        return false;
      }
    },
    [planId, fetchPlan, closeTaskDialog]
  );

  const deletePlanTask = useCallback(
    async (task) => {
      try {
        const res = await fetch(`${SERVER_URL}/plans/${planId}/tasks/${task.id}`, {
          method: "DELETE",
          credentials: "include",
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          console.error("Delete plan task failed:", data);
          return false;
        }

        await fetchPlan();
        return true;
      } catch (error) {
        console.error("deletePlanTask error:", error);
        return false;
      }
    },
    [planId, fetchPlan]
  );

  const addPlanSubTask = useCallback(
    async (subTask) => {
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
          return false;
        }

        await fetchPlan();
        return true;
      } catch (error) {
        console.error("addPlanSubTask error:", error);
        return false;
      }
    },
    [planId, fetchPlan]
  );

  const editPlanSubTask = useCallback(
    async (subTask) => {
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
          return false;
        }

        await fetchPlan();
        return true;
      } catch (error) {
        console.error("editPlanSubTask error:", error);
        return false;
      }
    },
    [planId, fetchPlan]
  );

  const deletePlanSubTask = useCallback(
    async (subTask) => {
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
          return false;
        }

        await fetchPlan();
        return true;
      } catch (error) {
        console.error("deletePlanSubTask error:", error);
        return false;
      }
    },
    [planId, fetchPlan]
  );

  const addCategory = useCallback(
    async (name, color) => {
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
          return false;
        }

        closeCategoryDialog();
        await fetchPlan();
        return true;
      } catch (error) {
        console.error("addCategory error:", error);
        return false;
      }
    },
    [planId, fetchPlan, closeCategoryDialog]
  );

  const editCategory = useCallback(
    async (initialCategory, name, color) => {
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
          return false;
        }

        closeCategoryDialog();
        await fetchPlan();
        return true;
      } catch (error) {
        console.error("editCategory error:", error);
        return false;
      }
    },
    [fetchPlan, closeCategoryDialog]
  );

  const deleteCategory = useCallback(
    async (categoryId) => {
      try {
        const res = await fetch(`${SERVER_URL}/plan-categories/${categoryId}`, {
          method: "DELETE",
          credentials: "include",
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          console.error("Delete plan category failed:", data);
          return false;
        }

        await fetchPlan();
        return true;
      } catch (error) {
        console.error("deleteCategory error:", error);
        return false;
      }
    },
    [fetchPlan]
  );

  const appliedCount = useMemo(
    () => tasks.filter((task) => task.is_applied).length,
    [tasks]
  );

  const visibleCategories = useMemo(() => {
    if (selectedCategoryId === "all") return categories;

    return categories.filter(
      (category) => String(category.id) === String(selectedCategoryId)
    );
  }, [categories, selectedCategoryId]);

  const taskDialogInitialTask = useMemo(() => {
    if (editingTask) return editingTask;
    if (taskDialogDraft) return taskDialogDraft;
    return undefined;
  }, [editingTask, taskDialogDraft]);

  const tasksContextValue = useMemo(
    () => ({
      user: { id: plan?.user_id },
      isUser: true,

      tasks,
      setTasks,

      categories,
      setCategories,

      dailyEvaluation: [],
      categoryEvaluation: [],

      openAddTaskDialog,
      openEditTaskDialog,
      openAddCategoryDialog,

      deleteTask: deletePlanTask,
      toggleComplete: async () => {},
      toggleSubComplete: async () => {},

      handleAddSubTask: addPlanSubTask,
      handleEditSubTask: editPlanSubTask,
      handleDeleteSubTask: deletePlanSubTask,

      handleAttachFileToTask: async () => {},
      handleDeleteFileFromTask: async () => {},

      refreshTasks: fetchPlan,
      refreshCategories: fetchPlan,

      toYMDInTZ: (dateLike) => toYMDInTZ(dateLike, userTimeZone),
      userTimeZone,
    }),
    [
      plan?.user_id,
      tasks,
      categories,
      openAddTaskDialog,
      openEditTaskDialog,
      openAddCategoryDialog,
      deletePlanTask,
      addPlanSubTask,
      editPlanSubTask,
      deletePlanSubTask,
      fetchPlan,
      userTimeZone,
    ]
  );

  const value = useMemo(
    () => ({
      navigate,
      planId,
      loading,
      actionLoading,

      plan,
      notes,
      tasks,
      subTasks,
      categories,

      setPlan,
      setNotes,
      setTasks,
      setSubTasks,
      setCategories,

      selectedCategoryId,
      setSelectedCategoryId,

      noteText,
      setNoteText,

      isTaskDialogOpen,
      setIsTaskDialogOpen,
      editingTask,
      setEditingTask,
      taskDialogDraft,
      setTaskDialogDraft,

      isCategoryDialogOpen,
      setIsCategoryDialogOpen,
      editingCategory,
      setEditingCategory,

      fetchPlan,

      closeTaskDialog,
      closeCategoryDialog,

      openAddTaskDialog,
      openEditTaskDialog,
      openAddCategoryDialog,
      openEditCategoryDialog,

      
      addPlanTask,
      editPlanTask,
      deletePlanTask,

      addPlanSubTask,
      editPlanSubTask,
      deletePlanSubTask,

      addCategory,
      editCategory,
      deleteCategory,


      editingNote,
      setEditingNote,
      isNoteDialogOpen,
      setIsNoteDialogOpen,

      closeNoteDialog,
      openAddNoteDialog,
      openEditNoteDialog,

      addNote,
      editNote,
      deleteNote,

      appliedCount,
      visibleCategories,
      taskDialogInitialTask,

      userTimeZone,
      tasksContextValue,
    }),
    [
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
  noteText,
  isTaskDialogOpen,
  editingTask,
  taskDialogDraft,
  isCategoryDialogOpen,
  editingCategory,

  editingNote,
  isNoteDialogOpen,

  fetchPlan,

  closeTaskDialog,
  closeCategoryDialog,
  closeNoteDialog,

  openAddTaskDialog,
  openEditTaskDialog,
  openAddCategoryDialog,
  openEditCategoryDialog,
  openAddNoteDialog,
  openEditNoteDialog,

  addNote,
  editNote,
  deleteNote,

  addPlanTask,
  editPlanTask,
  deletePlanTask,
  addPlanSubTask,
  editPlanSubTask,
  deletePlanSubTask,
  addCategory,
  editCategory,
  deleteCategory,
  appliedCount,
  visibleCategories,
  taskDialogInitialTask,
  userTimeZone,
  tasksContextValue,
]
  );

  return (
    <PlanPageContext.Provider value={value}>
      <Outlet context={value} />
    </PlanPageContext.Provider>
  );
}