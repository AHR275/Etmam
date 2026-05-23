import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useContext
} from "react";
import { Outlet, useNavigate, useParams } from "react-router-dom";

import PlanDialog from "../../components/plans/plan-dialog.jsx";
import { SERVER_URL } from "../../middleware/config.js";
import { PlanPageContext ,TasksContext} from "../../contexts/dashboardContexts.jsx";

function toYMDInTZ(dateLike, tz) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(dateLike));
}

function updateTaskCompletionState(items, taskId, dateStr, isCompleted, toDate) {
  return items.map((task) => {
    if (task.id !== taskId) return task;

    const currentCompleted = Array.isArray(task.completedDates)
      ? task.completedDates
      : [];

    return {
      ...task,
      completedDates: isCompleted
        ? currentCompleted.filter((item) => toDate(item.completed_on) !== dateStr)
        : [...currentCompleted, { completed_on: dateStr }],
    };
  });
}

function updateSubTaskCompletionState(items, subTaskId, dateStr, isCompleted, toDate) {
  return items.map((task) => ({
    ...task,
    subTasks: (task.subTasks || []).map((subTask) => {
      if (subTask.id !== subTaskId) return subTask;

      const currentCompleted = Array.isArray(subTask.completedDates)
        ? subTask.completedDates
        : [];

      return {
        ...subTask,
        completedDates: isCompleted
          ? currentCompleted.filter((item) => toDate(item.completed_on) !== dateStr)
          : [...currentCompleted, { completed_on: dateStr }],
      };
    }),
  }));
}

function updateSubTaskItemsCompletionState(items, subTaskId, dateStr, isCompleted, toDate) {
  return items.map((subTask) => {
    if (subTask.id !== subTaskId) return subTask;

    const currentCompleted = Array.isArray(subTask.completedDates)
      ? subTask.completedDates
      : [];

    return {
      ...subTask,
      completedDates: isCompleted
        ? currentCompleted.filter((item) => toDate(item.completed_on) !== dateStr)
        : [...currentCompleted, { completed_on: dateStr }],
    };
  });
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
  
  // Remove local delete dialog state - we'll use parent's confirm dialog
  // const [isDeletePlanDialogOpen, setIsDeletePlanDialogOpen] = useState(false);
  // const [planPendingDelete, setPlanPendingDelete] = useState(null);

  const dashboardCtx = useContext(TasksContext); // Assuming this is available
  const dashboardConfirmDialog = dashboardCtx?.dialogs?.confirm?.open;
  
  // ... rest of your state and functions
  
  // Create a function that uses Dashboard's confirm dialog
  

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
      const normalizedSubTasks = safeSubTasks.map((subTask) => ({
        ...subTask,
        task_id: subTask.task_id ?? subTask.plan_task_id,
      }));

      // group subtasks by task_id
      const subTasksMap = {};

      for (const sub of normalizedSubTasks) {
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
      setSubTasks(normalizedSubTasks);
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

  // Remove local dialog close functions
  // const closeDeletePlanDialog = useCallback(() => {
  //   setIsDeletePlanDialogOpen(false);
  //   setPlanPendingDelete(null);
  // }, []);

  const openAddPlanDialog = useCallback(() => {
    setEditingPlan(null);
    setIsPlanDialogOpen(true);
  }, []);

  const openEditPlanDialog = useCallback((nextPlan) => {
    setEditingPlan(nextPlan);
    setIsPlanDialogOpen(true);
  }, []);

  // Update to use the parent's confirm dialog
  // We'll receive openConfirmDialog from the parent Dashboard via context
  // For now, we'll create a callback that will be called by the parent
  const onDeletePlanRequest = useCallback((nextPlan, openConfirmDialogFn) => {
    if (!openConfirmDialogFn) {
      console.error("Confirm dialog function not provided");
      return;
    }
    
    openConfirmDialogFn({
      item: nextPlan,
      title: "Delete plan",
      description: `Are you sure you want to delete "${nextPlan.title}"? This action cannot be undone.`,
      confirmLabel: "Delete",
      variant: "danger",
      onConfirm: () => deletePlan(nextPlan.id),
    });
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

  const deletePlan = useCallback(async (planIdToDelete) => {
    if (!planIdToDelete) return false;

    try {
      setActionLoading(true);

      const res = await fetch(`${SERVER_URL}/plans/${planIdToDelete}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.ok) {
        console.error("deletePlan error:", data);
        return false;
      }

      setPlans((prev) =>
        prev.filter((item) => item.id !== planIdToDelete)
      );

      if (String(planId) === String(planIdToDelete)) {
        navigate("/dashboard/plans");
      }

      await fetchPlans();
      return true;
    } catch (error) {
      console.error("deletePlan error:", error);
      return false;
    } finally {
      setActionLoading(false);
    }
  }, [navigate, planId, fetchPlans]);

  const openDeletePlanDialog = useCallback((planToDelete) => {
    if (!dashboardConfirmDialog) {
      console.error("Confirm dialog not available from Dashboard");
      return;
    }
    
    dashboardConfirmDialog({
      item: planToDelete,
      title: "Delete plan",
      description: `Are you sure you want to delete "${planToDelete.title}"? This action cannot be undone.`,
      confirmLabel: "Delete",
      variant: "danger",
      onConfirm: () => deletePlan(planToDelete.id),
    });
  }, [dashboardConfirmDialog, deletePlan]);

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

        const res = await fetch(`${SERVER_URL}/plans/${planId}/notes?id=${note.id}`, {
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

        const res = await fetch(`${SERVER_URL}/plans/${planId}/notes?id=${noteId}`, {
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

        const res = await fetch(`${SERVER_URL}/plans/${planId}/tasks?id=${task.id}`, {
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
        const res = await fetch(`${SERVER_URL}/plans/${planId}/tasks?id=${task.id}`, {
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

  const togglePlanTaskComplete = useCallback(
    async (taskId, completedDates, dateStr) => {
      const isCompleted = completedDates?.some(
        (item) => toYMDInTZ(item.completed_on, userTimeZone) === dateStr
      );

      const previousTasks = tasks;

      setTasks((prev) =>
        updateTaskCompletionState(
          prev,
          taskId,
          dateStr,
          isCompleted,
          (value) => toYMDInTZ(value, userTimeZone)
        )
      );

      try {
        const method = isCompleted ? "DELETE" : "POST";

        const res = await fetch(
          `${SERVER_URL}/plans/${planId}/tasks/${taskId}/completions`,
          {
            method,
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ date: dateStr }),
          }
        );

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          console.error("toggle plan task completion failed:", data);
          setTasks(previousTasks);
          return;
        }
      } catch (error) {
        console.error("togglePlanTaskComplete error:", error);
        setTasks(previousTasks);
      }
    },
    [planId, tasks, userTimeZone]
  );

  const togglePlanSubTaskComplete = useCallback(
    async (subTaskId, completedDates, dateStr) => {
      const targetSubTask = subTasks.find(
        (subTask) => String(subTask.id) === String(subTaskId)
      );

      if (!targetSubTask?.task_id) return;

      const isCompleted = completedDates?.some(
        (item) => toYMDInTZ(item.completed_on, userTimeZone) === dateStr
      );
      const previousTasks = tasks;
      const previousSubTasks = subTasks;

      setTasks((prev) =>
        updateSubTaskCompletionState(
          prev,
          subTaskId,
          dateStr,
          isCompleted,
          (value) => toYMDInTZ(value, userTimeZone)
        )
      );

      setSubTasks((prev) =>
        updateSubTaskItemsCompletionState(
          prev,
          subTaskId,
          dateStr,
          isCompleted,
          (value) => toYMDInTZ(value, userTimeZone)
        )
      );

      try {
        const method = isCompleted ? "DELETE" : "POST";

        const res = await fetch(
          `${SERVER_URL}/plans/${planId}/tasks/${targetSubTask.task_id}/sub-tasks/${subTaskId}/completions`,
          {
            method,
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ date: dateStr }),
          }
        );

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          console.error("toggle plan sub task completion failed:", data);
          setTasks(previousTasks);
          setSubTasks(previousSubTasks);
          return;
        }
      } catch (error) {
        console.error("togglePlanSubTaskComplete error:", error);
        setTasks(previousTasks);
        setSubTasks(previousSubTasks);
      }
    },
    [planId, subTasks, tasks, userTimeZone]
  );

  const attachFileToPlanTask = useCallback(
    async (taskId, file) => {
      if (!planId) throw new Error("Missing planId");
      if (!taskId) throw new Error("Missing taskId");
      if (!file) throw new Error("Missing file");

      const form = new FormData();
      form.append("file", file);

      const res = await fetch(
        `${SERVER_URL}/uploads/plan-task-attachment?planId=${encodeURIComponent(planId)}&taskId=${encodeURIComponent(taskId)}`,
        {
          method: "POST",
          body: form,
          credentials: "include",
        }
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }

      await fetchPlan();
      await fetchPlans();
      return data;
    },
    [planId, fetchPlan, fetchPlans]
  );

  const deleteFileFromPlanTask = useCallback(
    async (fileId) => {
      if (!planId) throw new Error("Missing planId");
      if (!fileId) throw new Error("Missing fileId");

      const res = await fetch(
        `${SERVER_URL}/uploads/plan-task-attachment?planId=${encodeURIComponent(planId)}&id=${encodeURIComponent(fileId)}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || "Failed to delete file");
      }

      await fetchPlan();
      await fetchPlans();
      return data;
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
        const res = await fetch(`${SERVER_URL}/plans/${planId}/categories?id=${initialCategory.id}`, {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, color, planId }),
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
        const res = await fetch(`${SERVER_URL}/plans/${planId}/categories?id=${categoryId}`, {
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
      app: {
        user: { id: plan?.user_id },
        isUser: true,
        toYMDInTZ: (dateLike) => toYMDInTZ(dateLike, userTimeZone),
        userTimeZone,
      },
      categories: {
        values: {
          items: categories,
          setItems: setCategories,
        },
        handles: {
          openAddDialog: openAddCategoryDialog,
          openEditDialog: openEditCategoryDialog,
          add: addCategory,
          edit: editCategory,
          delete: deleteCategory,
          refresh: fetchPlan,
        },
        tasks: {
          values: {
            items: tasks,
            setItems: setTasks,
          },
          handles: {
            openAddDialog: openAddTaskDialog,
            openEditDialog: openEditTaskDialog,
            add: addPlanTask,
            edit: editPlanTask,
            delete: deletePlanTask,
            toggleComplete: togglePlanTaskComplete,
            refresh: fetchPlan,
            attachments: {
              attachFile: attachFileToPlanTask,
              deleteFile: deleteFileFromPlanTask,
            },
          },
          subTasks: {
            handles: {
              add: addPlanSubTask,
              edit: editPlanSubTask,
              delete: deletePlanSubTask,
              toggleComplete: togglePlanSubTaskComplete,
            },
          },
        },
      },
      evaluations: {
        values: {
          daily: [],
          category: [],
        },
        handles: {},
      },
    }),
    [
      plan?.user_id,
      userTimeZone,
      categories,
      openAddCategoryDialog,
      openEditCategoryDialog,
      addCategory,
      editCategory,
      deleteCategory,
      fetchPlan,
      tasks,
      openAddTaskDialog,
      openEditTaskDialog,
      addPlanTask,
      editPlanTask,
      deletePlanTask,
      togglePlanTaskComplete,
      attachFileToPlanTask,
      deleteFileFromPlanTask,
      addPlanSubTask,
      editPlanSubTask,
      deletePlanSubTask,
      togglePlanSubTaskComplete,
    ]
  );

  const value = useMemo(
    () => ({
      route: {
        navigate,
        planId,
      },
      status: {
        loading,
        plansLoading,
        actionLoading,
      },
      plans: {
        values: {
          items: plans,
          current: plan,
          setItems: setPlans,
          setCurrent: setPlan,
          editing: editingPlan,
        },
        dialogs: {
          isEditOpen: isPlanDialogOpen,
          setIsEditOpen: setIsPlanDialogOpen,
        },
        handles: {
          fetch: fetchPlans,
          openAddDialog: openAddPlanDialog,
          openEditDialog: openEditPlanDialog,
          closeDialog: closePlanDialog,
          create: createPlan,
          edit: editPlan,
           delete: deletePlan,
        // Add this: a function that triggers delete with confirm dialog
        openDeleteDialog: openDeletePlanDialog,
        onDeleteRequest: onDeletePlanRequest, // This is the new pattern
        },
      },
      notes: {
        values: {
          items: notes,
          setItems: setNotes,
          text: noteText,
          setText: setNoteText,
          editing: editingNote,
        },
        dialogs: {
          isOpen: isNoteDialogOpen,
          setIsOpen: setIsNoteDialogOpen,
        },
        handles: {
          openAddDialog: openAddNoteDialog,
          openEditDialog: openEditNoteDialog,
          closeDialog: closeNoteDialog,
          add: addNote,
          edit: editNote,
          delete: deleteNote,
        },
      },
      categories: {
        values: {
          items: categories,
          setItems: setCategories,
          selectedId: selectedCategoryId,
          setSelectedId: setSelectedCategoryId,
          visibleItems: visibleCategories,
          editing: editingCategory,
        },
        dialogs: {
          isOpen: isCategoryDialogOpen,
          setIsOpen: setIsCategoryDialogOpen,
        },
        handles: {
          openAddDialog: openAddCategoryDialog,
          openEditDialog: openEditCategoryDialog,
          closeDialog: closeCategoryDialog,
          add: addCategory,
          edit: editCategory,
          delete: deleteCategory,
          refresh: fetchPlan,
        },
        tasks: {
          values: {
            items: tasks,
            setItems: setTasks,
            subItems: subTasks,
            setSubItems: setSubTasks,
            editing: editingTask,
            draft: taskDialogDraft,
            initialTask: taskDialogInitialTask,
            appliedCount,
          },
          dialogs: {
            isOpen: isTaskDialogOpen,
            setIsOpen: setIsTaskDialogOpen,
          },
          handles: {
            openAddDialog: openAddTaskDialog,
            openEditDialog: openEditTaskDialog,
            closeDialog: closeTaskDialog,
            add: addPlanTask,
            edit: editPlanTask,
            delete: deletePlanTask,
            refresh: fetchPlan,
            attachments: {
              attachFile: attachFileToPlanTask,
              deleteFile: deleteFileFromPlanTask,
            },
          },
          subTasks: {
            handles: {
              add: addPlanSubTask,
              edit: editPlanSubTask,
              delete: deletePlanSubTask,
            },
          },
        },
      },
      evaluations: {
        values: {
          daily: [],
          category: [],
        },
      },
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
      editingPlan,
      isPlanDialogOpen,
      fetchPlans,
      openAddPlanDialog,
      openEditPlanDialog,
      closePlanDialog,
      createPlan,
      editPlan,
      deletePlan,
      onDeletePlanRequest,
      notes,
      noteText,
      editingNote,
      isNoteDialogOpen,
      addNote,
      editNote,
      deleteNote,
      openAddNoteDialog,
      openEditNoteDialog,
      closeNoteDialog,
      categories,
      selectedCategoryId,
      visibleCategories,
      editingCategory,
      isCategoryDialogOpen,
      openAddCategoryDialog,
      openEditCategoryDialog,
      closeCategoryDialog,
      addCategory,
      editCategory,
      deleteCategory,
      fetchPlan,
      tasks,
      subTasks,
      editingTask,
      taskDialogDraft,
      taskDialogInitialTask,
      appliedCount,
      isTaskDialogOpen,
      openAddTaskDialog,
      openEditTaskDialog,
      closeTaskDialog,
      addPlanTask,
      editPlanTask,
      deletePlanTask,
      attachFileToPlanTask,
      deleteFileFromPlanTask,
      addPlanSubTask,
      editPlanSubTask,
      deletePlanSubTask,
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

      {/* Remove the local ConfirmActionDialog - it will be handled by Dashboard */}
    </PlanPageContext.Provider>
  );
}