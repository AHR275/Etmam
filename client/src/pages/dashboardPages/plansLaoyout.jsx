import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Outlet, useNavigate, useParams } from "react-router-dom";

import { ConfirmActionDialog } from "../../components/baseComps/confirm-actions-dialog.jsx";
import PlanDialog from "../../components/plans/plan-dialog.jsx";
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
  const [plansLoading, setPlansLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [plans, setPlans] = useState([]);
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

  const [isPlanDialogOpen, setIsPlanDialogOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [isDeletePlanDialogOpen, setIsDeletePlanDialogOpen] = useState(false);
  const [planPendingDelete, setPlanPendingDelete] = useState(null);

  const fetchPlans = useCallback(async () => {
    try {
      setPlansLoading(true);

      const res = await fetch(`${SERVER_URL}/plans`, {
        credentials: "include",
        method: "GET",
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.ok) {
        console.error("fetchPlans error:", data);
        setPlans([]);
        return;
      }

      setPlans(Array.isArray(data.plans) ? data.plans : []);
    } catch (error) {
      console.error("fetchPlans error:", error);
      setPlans([]);
    } finally {
      setPlansLoading(false);
    }
  }, []);

  const fetchPlan = useCallback(async () => {
    if (!planId) {
      setPlan(null);
      setNotes([]);
      setTasks([]);
      setSubTasks([]);
      setCategories([]);
      setLoading(false);
      return;
    }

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
    fetchPlans();
  }, [fetchPlans]);

  useEffect(() => {
    fetchPlan();
  }, [fetchPlan]);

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

  const closePlanDialog = useCallback(() => {
    setIsPlanDialogOpen(false);
    setEditingPlan(null);
  }, []);

  const closeDeletePlanDialog = useCallback(() => {
    setIsDeletePlanDialogOpen(false);
    setPlanPendingDelete(null);
  }, []);

  const openAddPlanDialog = useCallback(() => {
    setEditingPlan(null);
    setIsPlanDialogOpen(true);
  }, []);

  const openEditPlanDialog = useCallback((nextPlan) => {
    setEditingPlan(nextPlan);
    setIsPlanDialogOpen(true);
  }, []);

  const openDeletePlanDialog = useCallback((nextPlan) => {
    setPlanPendingDelete(nextPlan);
    setIsDeletePlanDialogOpen(true);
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

  const createPlan = useCallback(
    async (payload) => {
      try {
        setActionLoading(true);

        const res = await fetch(`${SERVER_URL}/plans`, {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: payload?.title?.trim(),
            description: payload?.description?.trim(),
          }),
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok || !data.ok || !data.plan?.id) {
          console.error("createPlan error:", data);
          return false;
        }

        setPlans((prev) => [data.plan, ...prev]);
        closePlanDialog();
        navigate(`/dashboard/plans/${data.plan.id}`);
        return true;
      } catch (error) {
        console.error("createPlan error:", error);
        return false;
      } finally {
        setActionLoading(false);
      }
    },
    [closePlanDialog, navigate]
  );

  const editPlan = useCallback(
    async (payload) => {
      if (!payload?.id) return false;

      try {
        setActionLoading(true);

        const res = await fetch(`${SERVER_URL}/plans/${payload.id}`, {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: payload?.title?.trim(),
            description: payload?.description?.trim(),
          }),
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok || !data.ok || !data.plan) {
          console.error("editPlan error:", data);
          return false;
        }

        setPlans((prev) =>
          prev.map((item) => (item.id === data.plan.id ? data.plan : item))
        );
        setPlan((prev) => (prev?.id === data.plan.id ? data.plan : prev));
        closePlanDialog();
        return true;
      } catch (error) {
        console.error("editPlan error:", error);
        return false;
      } finally {
        setActionLoading(false);
      }
    },
    [closePlanDialog]
  );

  const deletePlan = useCallback(async () => {
    if (!planPendingDelete?.id) return false;

    try {
      setActionLoading(true);

      const res = await fetch(`${SERVER_URL}/plans/${planPendingDelete.id}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.ok) {
        console.error("deletePlan error:", data);
        return false;
      }

      setPlans((prev) =>
        prev.filter((item) => item.id !== planPendingDelete.id)
      );

      if (String(planId) === String(planPendingDelete.id)) {
        navigate("/dashboard/plans");
      }

      closeDeletePlanDialog();
      await fetchPlans();
      return true;
    } catch (error) {
      console.error("deletePlan error:", error);
      return false;
    } finally {
      setActionLoading(false);
    }
  }, [closeDeletePlanDialog, navigate, planId, planPendingDelete]);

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

      await fetchPlans();
      return true;
    } catch (error) {
      console.error("addNote error:", error);
      return false;
    } finally {
      setActionLoading(false);
    }
  },
  [planId, closeNoteDialog, fetchPlans]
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

      closeNoteDialog();
      await fetchPlan();
      await fetchPlans();
      return true;
    } catch (error) {
      console.error("editNote error:", error);
      return false;
    } finally {
      setActionLoading(false);
    }
  },
  [planId, fetchPlan, closeNoteDialog, fetchPlans]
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
      await fetchPlans();
      return true;
    } catch (error) {
      console.error("deleteNote error:", error);
      return false;
    } finally {
      setActionLoading(false);
    }
  },
  [planId, fetchPlan, fetchPlans]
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
        await fetchPlans();
        return true;
      } catch (error) {
        console.error("addPlanTask error:", error);
        return false;
      }
    },
    [planId, fetchPlan, closeTaskDialog, fetchPlans]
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
        await fetchPlans();
        return true;
      } catch (error) {
        console.error("editPlanTask error:", error);
        return false;
      }
    },
    [planId, fetchPlan, closeTaskDialog, fetchPlans]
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
        await fetchPlans();
        return true;
      } catch (error) {
        console.error("deletePlanTask error:", error);
        return false;
      }
    },
    [planId, fetchPlan, fetchPlans]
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
        await fetchPlans();
        return true;
      } catch (error) {
        console.error("addPlanSubTask error:", error);
        return false;
      }
    },
    [planId, fetchPlan, fetchPlans]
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
        await fetchPlans();
        return true;
      } catch (error) {
        console.error("editPlanSubTask error:", error);
        return false;
      }
    },
    [planId, fetchPlan, fetchPlans]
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
        await fetchPlans();
        return true;
      } catch (error) {
        console.error("deletePlanSubTask error:", error);
        return false;
      }
    },
    [planId, fetchPlan, fetchPlans]
  );

  const addCategory = useCallback(
    async (name, color) => {
      try {
        const res = await fetch(`${SERVER_URL}/plans/${planId}/categories`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            planId,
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
        await fetchPlans();
        return true;
      } catch (error) {
        console.error("addCategory error:", error);
        return false;
      }
    },
    [planId, fetchPlan, closeCategoryDialog, fetchPlans]
  );

  const editCategory = useCallback(
    async (initialCategory, name, color) => {
      try {
        const res = await fetch(`${SERVER_URL}/plans/${planId}/categories/${initialCategory.id}`, {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, color ,planId}),
        });

        const data = await res.json();

        if (!res.ok) {
          console.error("Update plan category failed:", data);
          return false;
        }

        closeCategoryDialog();
        await fetchPlan();
        await fetchPlans();
        return true;
      } catch (error) {
        console.error("editCategory error:", error);
        return false;
      }
    },
    [fetchPlan, closeCategoryDialog, fetchPlans, planId]
  );

  const deleteCategory = useCallback(
    async (categoryId) => {
      try {
        const res = await fetch(`${SERVER_URL}/plans/${planId}/categories/${categoryId}`, {
          method: "DELETE",
          credentials: "include",
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          console.error("Delete plan category failed:", data);
          return false;
        }

        await fetchPlan();
        await fetchPlans();
        return true;
      } catch (error) {
        console.error("deleteCategory error:", error);
        return false;
      }
    },
    [fetchPlan, fetchPlans, planId]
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
      plansLoading,
      actionLoading,

      plans,
      plan,
      notes,
      tasks,
      subTasks,
      categories,

      setPlan,
      setPlans,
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

      isPlanDialogOpen,
      setIsPlanDialogOpen,
      editingPlan,
      setEditingPlan,
      isDeletePlanDialogOpen,
      setIsDeletePlanDialogOpen,
      planPendingDelete,
      setPlanPendingDelete,

      fetchPlans,
      fetchPlan,

      closePlanDialog,
      closeTaskDialog,
      closeCategoryDialog,
      closeDeletePlanDialog,

      openAddPlanDialog,
      openEditPlanDialog,
      openDeletePlanDialog,
      openAddTaskDialog,
      openEditTaskDialog,
      openAddCategoryDialog,
      openEditCategoryDialog,

      createPlan,
      editPlan,
      deletePlan,
      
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
  plansLoading,
  actionLoading,
  plans,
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
  isPlanDialogOpen,
  editingPlan,
  isDeletePlanDialogOpen,
  planPendingDelete,

  editingNote,
  isNoteDialogOpen,

  fetchPlans,
  fetchPlan,

  closePlanDialog,
  closeTaskDialog,
  closeCategoryDialog,
  closeDeletePlanDialog,
  closeNoteDialog,

  openAddPlanDialog,
  openEditPlanDialog,
  openDeletePlanDialog,
  openAddTaskDialog,
  openEditTaskDialog,
  openAddCategoryDialog,
  openEditCategoryDialog,
  openAddNoteDialog,
  openEditNoteDialog,

  createPlan,
  editPlan,
  deletePlan,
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

      <PlanDialog
        isOpen={isPlanDialogOpen}
        onClose={closePlanDialog}
        onSubmit={editingPlan ? editPlan : createPlan}
        initialPlan={editingPlan || undefined}
        loading={actionLoading}
      />

      <ConfirmActionDialog
        isOpen={isDeletePlanDialogOpen}
        onClose={closeDeletePlanDialog}
        onConfirm={deletePlan}
        title="Delete plan"
        description={
          planPendingDelete
            ? `Are you sure you want to delete "${planPendingDelete.title}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        variant="danger"
        loading={actionLoading}
      />
    </PlanPageContext.Provider>
  );
}
