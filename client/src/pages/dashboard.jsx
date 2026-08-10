import { useEffect, useMemo, useState, useCallback } from "react";
import { Menu, User } from "lucide-react";
import { Outlet, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { Sidebar } from "../components/baseComps/sidebar";
import Alert from "../components/baseComps/alert";

import { TaskDialog } from "../components/taskComps/task-dialog";
import { CategoryDialog } from "../components/categories/category-dialog";
import VerificationEmailDialog from "../components/verificationEmail-dialog";
import ConfirmActionDialog from "../components/baseComps/confirm-actions-dialog";
import ConfirmOptionsDialog from "../components/baseComps/confirm-option-dialog";
import PortalWrapper from "../components/baseComps/portal-wrapper";
import NotificationBell from "../components/notificationBell";


import LottiePlayer from "../components/baseComps/lottie-player";
// import taskComplete from "../assets/anim/completeTask.json"

import { SERVER_URL } from "../middleware/config";
import IsAuth from "../middleware/Auth";
import {
  getDashboardBootstrap,
  getCategories,
  getDailyEvaluation,
  getTasks,
  updateUserData,
  getNotifications
} from "../middleware/userData";

import DailyStreak from "../components/evaluations/dailyStreak";
import { SidebarContext, TasksContext } from "../contexts/dashboardContexts";
import LangSwitch from "../components/langs/langSwitch";
import ThemeSwitch from "../components/themeSwitch";

import { taskSounds } from "../../public/assets/sounds/effects";


function DashboardSkeleton() {
  return (
    <div className="px-4 md:px-6 py-4 space-y-5 animate-pulse">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="h-24 rounded-2 bg-accent/40" />
        <div className="h-24 rounded-2 bg-accent/40" />
        <div className="h-24 rounded-2 bg-accent/40" />
      </div>

      <div className="space-y-4">
        <div className="h-6 w-40 rounded bg-accent/40" />
        <div className="h-28 rounded-2 bg-accent/40" />
        <div className="h-28 rounded-2 bg-accent/40" />
        <div className="h-28 rounded-2 bg-accent/40" />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === "ar";

  const navigate = useNavigate();
  const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  // ---------------- UI states ----------------
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  // alerts
  const [isAlert, setIsAlert] = useState(false);
  const [alertVariant, setAlertVariant] = useState("info");
  const [alertTitle, setAlertTitle] = useState("");
  const [alertDescription, setAlertDescription] = useState("");

  const notify = useCallback((title, description, variant = "info") => {
    setIsAlert(true);
    setAlertTitle(title);
    setAlertDescription(description);
    setAlertVariant(variant);
  }, []);

  // ---------------- Confirm action dialog ----------------
  const CONFIRM_DEFAULT = {
    open: false,
    item: null,
    title: "",
    description: "",
    confirmLabel: "Confirm",
    variant: "danger",
    onConfirm: null,
  };

  const [confirmState, setConfirmState] = useState(CONFIRM_DEFAULT);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const openConfirmDialog = useCallback(({
    item,
    title,
    description,
    confirmLabel = "Confirm",
    variant = "danger",
    onConfirm,
  }) => {
    if (!item || !onConfirm) {
    console.warn("Confirm dialog requires both 'item' and 'onConfirm'");
    return;
  }
    setConfirmState({ open: true, item, title, description, confirmLabel, variant, onConfirm });
  }, []);

  const closeConfirmDialog = useCallback(() => {
    setConfirmState(CONFIRM_DEFAULT);
    setConfirmLoading(false);
  }, []);

  // ---------------- Confirm options dialog ----------------
  const OPTIONS_DEFAULT = {
    open: false,
    title: "",
    description: "",
    variant: "primary",
    loading: false,
    context: null,
    options: [],
  };

  const [actionOptionsDialog, setActionOptionsDialog] = useState(OPTIONS_DEFAULT);

  const openActionOptionsDialog = useCallback(({
    title,
    description,
    variant = "primary",
    context = null,
    options = [],
  }) => {
    setActionOptionsDialog({
      open: true,
      title,
      description,
      variant,
      loading: false,
      context,
      options,
    });
  }, []);

  const closeActionOptionsDialog = useCallback(() => {
    setActionOptionsDialog(OPTIONS_DEFAULT);
  }, []);

  // ---------------- Other dialogs ----------------
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [isEmailVerficationDialogOpen, setIsEmailVerficationDialogOpen] = useState(false);
  const [dialogLoading, setDialogLoading] = useState(false);

  // ---------------- Data states ----------------
  const [user, setUser] = useState(null);
  const [isUser, setIsUser] = useState(false);

  const [categories, setCategories] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [dailyEvaluation, setDailyEvaluation] = useState([]);
  const [categoryEvaluation, setCategoryEvaluation] = useState([]);
  const [notifications, setNotifications] = useState([]);


  const [animationState, setAnimationState] = useState({
  src: null,
  playing: false,
  loop: false,
  className:'sm:w-64 sm:h-64 md:w-80 md:h-80 lg:w-96 lg:h-96', 
  speed:2.2, 
});

  // ---------------- Date range ----------------
  const toYMDInTZ = useCallback(
    (dateLike, tz = userTimeZone) => {
      return new Intl.DateTimeFormat("en-CA", {
        timeZone: tz,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date(dateLike));
    },
    [userTimeZone]
  );

  const shiftDaysInTZ = useCallback(
    (dateLike, days, tz = userTimeZone) => {
      const ymd = toYMDInTZ(dateLike, tz);
      const [y, m, d] = ymd.split("-").map(Number);
      const dt = new Date(Date.UTC(y, m - 1, d));
      dt.setUTCDate(dt.getUTCDate() + days);
      return new Intl.DateTimeFormat("en-CA", {
        timeZone: tz,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(dt);
    },
    [toYMDInTZ, userTimeZone]
  );

  const today = useMemo(() => new Date(), []);
  const from  = useMemo(() => shiftDaysInTZ(today, -40), [today, shiftDaysInTZ]);
  const to    = useMemo(() => shiftDaysInTZ(today,   7), [today, shiftDaysInTZ]);

  // ---------------- Helpers ----------------
  const replaceTaskEverywhere = useCallback((updatedTask) => {
    setTasks((prev) => prev.map((item) => (item.id === updatedTask.id ? updatedTask : item)));
  }, []);

  const updateTaskStatusEverywhere = useCallback((taskId, latestStatus, statusEntry = latestStatus) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task;
        const nextHistoryBase = Array.isArray(task.statusHistory) ? task.statusHistory : [];
        const nextHistory = [
          ...(statusEntry ? [statusEntry] : []),
          ...nextHistoryBase.filter((item) => item.status_date !== statusEntry?.status_date),
        ].sort((a, b) => String(b?.status_date || "").localeCompare(String(a?.status_date || "")));
        return {
          ...task,
          latestStatus: latestStatus || task.latestStatus,
          statusHistory: nextHistory,
          completedDates:
            statusEntry?.status === "completed"
              ? [
                  ...(task.completedDates || []).filter(
                    (item) => item.completed_on !== statusEntry.status_date
                  ),
                  { completed_on: statusEntry.status_date, completed_at: statusEntry.changed_at },
                ]
              : (task.completedDates || []).filter(
                  (item) => item.completed_on !== statusEntry?.status_date
                ),
        };
      })
    );
  }, []);

  const replaceSubTaskEverywhere = useCallback((updatedSubTask) => {
    setTasks((prev) =>
      prev.map((task) => ({
        ...task,
        subTasks: (task.subTasks || []).map((subTask) =>
          subTask.id === updatedSubTask.id ? updatedSubTask : subTask
        ),
      }))
    );
  }, []);

  const loadTasksOnly = useCallback(async (userId) => {
    if (!userId) return;
    const tasksInfo = await getTasks();
    setTasks(tasksInfo ?? []);
  }, []);

  const loadCategoriesOnly = useCallback(async (userId) => {
    if (!userId) return;
    const categoriesInfo = await getCategories();
    setCategories(categoriesInfo ?? []);
  }, []);

  const loadDailyEvaluationOnly = useCallback(async (userId) => {
    if (!userId) return;
    const dailyInfo = await getDailyEvaluation(from, to);
    setDailyEvaluation(dailyInfo ?? []);
  }, [from, to]);

  const loadNotificationsOnly = useCallback(async (userId) => {
    if (!userId) return;
    const NotfiInfo = await getNotifications();
    setDailyEvaluation(NotfiInfo ?? []);
  }, []);

 

  // ---------------- Auth ----------------
  useEffect(() => {
    (async () => {
      const [authed, userinfo] = await IsAuth();
      if (!authed) { navigate("/login"); return; }
      setIsUser(true);
      setUser(userinfo);
    })();
  }, [navigate]);

  useEffect(() => {
    if (!isAlert) return;
    const tt = setTimeout(() => setIsAlert(false), 5000);
    return () => clearTimeout(tt);
  }, [isAlert]);

  // ---------------- Dashboard load ----------------
  const loadDashboardData = useCallback(async () => {
    if (!isUser || !user?.id) return;
    try {
      setIsInitialLoading(true);
      const dashboardData = await getDashboardBootstrap({ from, to });
      setCategories(dashboardData?.categories ?? []);
      setTasks(dashboardData?.tasks ?? []);
      setDailyEvaluation(dashboardData?.evaluations?.daily ?? []);
      setCategoryEvaluation(dashboardData?.evaluations?.category ?? []);
      setNotifications(dashboardData?.notifications ?? []);
      console.log("dashboard :" , dashboardData);
    } catch (err) {
      console.error("load dashboard error:", err);
      notify(t("alerts.error"), t("alerts.failedToLoadDashboardData"), "error");
    } finally {
      setIsInitialLoading(false);
    }
  }, [isUser, user?.id, from, to, t, notify]);

  useEffect(() => {
    loadDashboardData();
  }, [isUser, user?.id, from, to, loadDashboardData]);

  useEffect(() => {
    if (!user?.username) return;
    updateUserData({ timezone: userTimeZone, username: user.username }).catch(console.error);
  }, [userTimeZone, user?.username]);

  useEffect(() => {
    if (!user) return;
    const emailContact = user.contacts?.find((c) => c.type === "email");
    if (emailContact && emailContact.verified === false) {
      setIsEmailVerficationDialogOpen(true);
    }
  }, [user]);

  // ---------------- Task dialog helpers ----------------
  const openAddTaskDialog = useCallback(() => {
    if (!isUser) {
      notify(t("alerts.loginRequiredTitle"), t("alerts.pleaseSignInFirst"), "warning");
      navigate("/login");
      return;
    }
    if (!categories.length) { setIsCategoryDialogOpen(true); return; }
    setEditingTask(null);
    setIsTaskDialogOpen(true);
  }, [isUser, categories.length, navigate, notify, t]);

  const openEditTaskDialog = useCallback((task) => {
    setEditingTask(task);
    setIsTaskDialogOpen(true);
  }, []);

  const closeTaskDialog = useCallback(() => {
    setIsTaskDialogOpen(false);
    setEditingTask(null);
  }, []);

  const markNotificationAsRead = useCallback(async (notificationId) => {
  try {
    const res = await fetch(`${SERVER_URL}/notifications/${notificationId}/read`, {
      method: "PATCH",
      credentials: "include",
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.message || "Failed to mark notification as read");

    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    );
  } catch (err) {
    console.error(err);
    notify(t("alerts.error"), t("alerts.failedToUpdateNotification"), "error");
  }
}, [notify, t]);

  // ---------------- Email verification ----------------
  const handleVerifyEmail = async (e, email) => {
    try {
      setDialogLoading(true);
      const res = await fetch(`${SERVER_URL}/verifications/email/send-verification`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, name: user?.name, userId: user?.id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        notify(t("alerts.error"), data?.message || t("alerts.failedToSendVerificationEmail"), "error");
        return;
      }
      notify(t("alerts.emailSentTitle"), t("alerts.emailSentDesc"), "success");
    } catch (err) {
      console.error(err);
      notify(t("alerts.error"), t("alerts.failedToSendVerificationEmail"), "error");
    } finally {
      setDialogLoading(false);
    }
  };

  // ---------------- Task CRUD ----------------
  const handleAddTask = async (task) => {
    try {
      setDialogLoading(true);
      const payload = { ...task };
      if (payload.due_at) payload.due_at = new Date(payload.due_at).toISOString();
      if(payload.scope===undefined)
        payload.scope={type:'personal'};
      const res = await fetch(`${SERVER_URL}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      setIsTaskDialogOpen(false);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        notify(t("alerts.error"), data?.message || t("alerts.failedToCreateTask"), "error");
        return;
      }
      if (data?.task) setTasks((prev) => [data.task, ...prev]);
      else await loadTasksOnly(user?.id);
      notify(t("alerts.success"), t("alerts.taskCreated"), "success");
      return data?.task?.id 
    } catch (err) {
      console.error(err);
      notify(t("alerts.error"), t("alerts.failedToCreateTask"), "error");
    } finally {
      setDialogLoading(false);
    }
  };

  const handleEditTask = async (task) => {
    const payload = { ...task };
    const id = payload.id;
    if (payload.due_at) payload.due_at = new Date(payload.due_at).toISOString();
    const previousTasks = tasks;
    setTasks((prev) => prev.map((item) => (item.id === id ? { ...item, ...payload } : item)));
    try {
      setDialogLoading(true);
      const res = await fetch(`${SERVER_URL}/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      setIsTaskDialogOpen(false);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setTasks(previousTasks);
        notify(t("alerts.error"), data?.message || t("alerts.failedToUpdateTask"), "error");
        return;
      }
      if (data?.task) replaceTaskEverywhere(data.task);
      notify(t("alerts.success"), t("alerts.taskUpdated"), "success");
      setEditingTask(null);
    } catch (err) {
      setTasks(previousTasks);
      console.error(err);
      notify(t("alerts.error"), t("alerts.failedToUpdateTask"), "error");
    } finally {
      setDialogLoading(false);
    }
  };

  const handleDeleteTask = async (task) => {
    const previousTasks = tasks;
    const id = task.id;
    setTasks((prev) => prev.filter((item) => item.id !== id));
    try {
      setConfirmLoading(true);
      const res = await fetch(`${SERVER_URL}/tasks/${id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setTasks(previousTasks);
        notify(t("alerts.error"), data?.message || t("alerts.failedToDeleteTask"), "error");
        return;
      }
      await loadDailyEvaluationOnly(user?.id);
      notify(t("alerts.success"), t("alerts.taskDeleted"), "success");
      closeConfirmDialog();
    } catch (err) {
      setTasks(previousTasks);
      console.error(err);
      notify(t("alerts.error"), t("alerts.failedToDeleteTask"), "error");
    } finally {
      setConfirmLoading(false);
    }
  };

  const onDeleteTask = useCallback((task) => {
    openConfirmDialog({
      item: task,
      title: t("dialogs.deleteTask.title", "Delete task"),
      description: t("dialogs.deleteTask.description", `Are you sure you want to delete "${task?.title}"? This cannot be undone.`),
      confirmLabel: t("common.delete", "Delete"),
      variant: "danger",
      onConfirm: () => handleDeleteTask(task),
    });
  }, [openConfirmDialog, t]);

  const updateTaskStatus = useCallback(async (taskId, status, date, compensationDate = null) => {
    const res = await fetch(`${SERVER_URL}/tasks/${taskId}/status-history`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, date, compensationDate }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.message || data?.error || "Failed to update task status");
    if (data?.latestStatus || data?.statusEntry) {
      updateTaskStatusEverywhere(taskId, data.latestStatus, data.statusEntry);
    } else {
      await loadTasksOnly(user?.id);
    }
    return data?.latestStatus ?? null;
  }, [loadTasksOnly, updateTaskStatusEverywhere, user?.id]);

  const toggleComplete = async (task_id, statusObj) => {
    const { status, status_date, compensationDate } = statusObj;
    const isCompen = compensationDate !== null;
    let newStatusValue;
    switch (status) {
      case "overdued":  newStatusValue = "delayed";   break;
      case "delayed":   newStatusValue = "overdued";  break;
      case "completed": newStatusValue = "waiting";   break;
      case "waiting":   newStatusValue = "completed"; break;
      case "missed":    newStatusValue = "overdued";  break;
      default:          newStatusValue = isCompen ? "overdued" : "completed";
    }
    if (newStatusValue === "completed" || newStatusValue === "overdued") {
      taskSounds.complete.play();
     setAnimationState({
          src: "completeTask.json",
          playing: true,
          loop: false,
          className: `
            fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
            w-40 h-40 
            sm:w-56 sm:h-56 
            md:w-72 md:h-72 
            lg:w-96 lg:h-96
            z-[10000]
          `
      })
    }
    const previousTasks = structuredClone(tasks);
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== task_id) return task;
        const currentHistory = Array.isArray(task.statusHistory) ? task.statusHistory : [];
        const nextStatusEntry = {
          status: newStatusValue,
          status_date,
          compensationDate,
          changed_at: new Date().toISOString(),
        };
        const nextHistory = [
          nextStatusEntry,
          ...currentHistory.filter((item) => item.status_date !== status_date),
        ].sort((a, b) => String(b?.status_date || "").localeCompare(String(a?.status_date || "")));
        return { ...task, latestStatus: nextHistory[0], statusHistory: nextHistory };
      })
    );
    try {
      await updateTaskStatus(task_id, newStatusValue, status_date, compensationDate);
    } catch (err) {
      setTasks(previousTasks);
      notify(t("alerts.error"), t("alerts.failedToUpdateCompletion"), "error");
    }
  };

  // ---------------- Subtask CRUD ----------------
  const handleAddSubTask = async (subTask) => {
    try {
      const res = await fetch(`${SERVER_URL}/sub_tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(subTask),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        notify(t("alerts.error"), data?.message || t("alerts.failedToCreateTask"), "error");
        return;
      }
      if (data?.task) replaceTaskEverywhere(data.task);
      else await loadTasksOnly(user?.id);
      notify(t("alerts.success"), t("alerts.taskCreated"), "success");
      setIsTaskDialogOpen(false);
    } catch (err) {
      console.error(err);
      notify(t("alerts.error"), t("alerts.failedToCreateTask"), "error");
    }
  };

  const handleEditSubTask = async (subTask) => {
    const previousTasks = tasks;
    const id = subTask.id;
    setTasks((prev) =>
      prev.map((task) => ({
        ...task,
        subTasks: (task.subTasks || []).map((item) =>
          item.id === id ? { ...item, ...subTask } : item
        ),
      }))
    );
    try {
      const res = await fetch(`${SERVER_URL}/sub_tasks?id=${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(subTask),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setTasks(previousTasks);
        notify(t("alerts.error"), data?.message || t("alerts.failedToUpdateTask"), "error");
        return;
      }
      if (data?.sub_task) replaceSubTaskEverywhere(data.sub_task);
      else if (data?.task) replaceTaskEverywhere(data.task);
      notify(t("alerts.success"), t("alerts.taskUpdated"), "success");
      setIsTaskDialogOpen(false);
      setEditingTask(null);
    } catch (err) {
      setTasks(previousTasks);
      console.error(err);
      notify(t("alerts.error"), t("alerts.failedToUpdateTask"), "error");
    }
  };

  const handleDeleteSubTask = async (subTask) => {
    const previousTasks = tasks;
    const id = subTask.id;
    setTasks((prev) =>
      prev.map((task) => ({
        ...task,
        subTasks: (task.subTasks || []).filter((item) => item.id !== id),
      }))
    );
    try {
      const res = await fetch(`${SERVER_URL}/sub_tasks?id=${id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(subTask),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setTasks(previousTasks);
        notify(t("alerts.error"), data?.message || t("alerts.failedToDeleteTask"), "error");
        return;
      }
      await loadDailyEvaluationOnly(user?.id);
      notify(t("alerts.success"), t("alerts.taskDeleted"), "success");
    } catch (err) {
      setTasks(previousTasks);
      console.error(err);
      notify(t("alerts.error"), t("alerts.failedToDeleteTask"), "error");
    }
  };

  const toggleSubComplete = async (sub_task_id, completedDates, dateStr) => {
    const isCompleted = completedDates?.some(
      (c) => toYMDInTZ(c.completed_on, userTimeZone) === dateStr
    );
    const previousTasks = tasks;
    setTasks((prev) =>
      prev.map((task) => ({
        ...task,
        subTasks: (task.subTasks || []).map((subTask) => {
          if (subTask.id !== sub_task_id) return subTask;
          const currentCompleted = Array.isArray(subTask.completedDates) ? subTask.completedDates : [];
          return {
            ...subTask,
            completedDates: isCompleted
              ? currentCompleted.filter((c) => toYMDInTZ(c.completed_on, userTimeZone) !== dateStr)
              : [...currentCompleted, { completed_on: dateStr }],
          };
        }),
      }))
    );
    try {
      const method = isCompleted ? "DELETE" : "POST";
      const res = await fetch(`${SERVER_URL}/completions/sub_tasks?sub_task_id=${sub_task_id}`, {
        method,
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: dateStr }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setTasks(previousTasks);
        notify(t("alerts.error"), data?.message || t("alerts.failedToUpdateCompletion"), "error");
      }
    } catch (err) {
      setTasks(previousTasks);
      console.error(err);
      notify(t("alerts.error"), t("alerts.failedToUpdateCompletion"), "error");
    }
  };

  // ---------------- Attachments ----------------
  async function handleAttachFileToTask(taskId, file) {
    if (!taskId) throw new Error("Missing taskId");
    if (!file) throw new Error("Missing file");
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(
      `${SERVER_URL}/uploads/task-attachment?taskId=${encodeURIComponent(taskId)}`,
      { method: "POST", body: form, credentials: "include" }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Upload failed");
    if (data?.task) replaceTaskEverywhere(data.task);
    else await loadTasksOnly(user?.id);
    return data;
  }

  async function handleDeleteFileFromTask(fileId) {
    if (!fileId) throw new Error("Missing fileId");
    const res = await fetch(
      `${SERVER_URL}/uploads/task-attachment?id=${encodeURIComponent(fileId)}`,
      { method: "DELETE", credentials: "include" }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Failed to delete file");
    if (data?.task) replaceTaskEverywhere(data.task);
    else await loadTasksOnly(user?.id);
    return data;
  }

  // ---------------- Category CRUD ----------------
  const onAddCategory = useCallback(() => {
    if (isUser) {
      setEditingCategory(null);
      setIsCategoryDialogOpen(true);
    } else {
      notify(t("alerts.loginRequiredTitle"), t("alerts.pleaseSignInFirst"), "warning");
    }
  }, [isUser, notify, t]);

  const openEditCategoryDialog = useCallback((category) => {
    setEditingCategory(category);
    setIsCategoryDialogOpen(true);
  }, []);

  const closeCategoryDialog = useCallback(() => {
    setIsCategoryDialogOpen(false);
    setEditingCategory(null);
  }, []);

  const handleDeleteCategory = async (id) => {
    const previousCategories = categories;
    const previousTasks = tasks;
    setCategories((prev) => prev.filter((item) => item.id !== id));
    setTasks((prev) => prev.filter((task) => task.category_id !== id));
    try {
      const res = await fetch(`${SERVER_URL}/categories?id=${id}`, {
        method: "DELETE",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setCategories(previousCategories);
        setTasks(previousTasks);
        notify(t("alerts.error"), data?.message || t("alerts.failedToDeleteCategory"), "error");
        return;
      }
      await loadDailyEvaluationOnly(user?.id);
    } catch (err) {
      setCategories(previousCategories);
      setTasks(previousTasks);
      console.error(err);
      notify(t("alerts.error"), t("alerts.failedToDeleteCategory"), "error");
    }
  };

  const onDeleteCategory = useCallback((category) => {
  // Validate category
  if (!category || !category.id) {
    console.error("Cannot delete category: invalid category", category);
    return;
  }
  
  openConfirmDialog({
    item: category,
    title: t("dialogs.deleteCategory.title", "Delete Category"),
    description: t("dialogs.deleteCategory.description", `Are you sure you want to delete "${category.name}"? All tasks in this category will be moved to "Uncategorized".`),
    confirmLabel: t("common.delete", "Delete"),
    variant: "danger",
    onConfirm: () => handleDeleteCategory(category.id),
  });
}, [openConfirmDialog, t, handleDeleteCategory]);

  const handleAddCategory = async (name, color, user_id) => {
    try {
      setDialogLoading(true);
      const res = await fetch(`${SERVER_URL}/categories`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, color, user_id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        notify(t("alerts.error"), data?.message || t("alerts.failedToCreateCategory"), "error");
        return;
      }
      if (data?.category) setCategories((prev) => [...prev, data.category]);
      else await loadCategoriesOnly(user?.id);
      setIsCategoryDialogOpen(false);
    } catch (err) {
      console.error(err);
      notify(t("alerts.error"), t("alerts.failedToCreateCategory"), "error");
    } finally {
      setDialogLoading(false);
    }
  };

  const handleEditCategory = async (initialCategory, name, color) => {
    const id = initialCategory.id;
    const previousCategories = categories;
    setCategories((prev) => prev.map((item) => (item.id === id ? { ...item, name, color } : item)));
    try {
      setDialogLoading(true);
      const res = await fetch(`${SERVER_URL}/categories?id=${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, color }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setCategories(previousCategories);
        notify(t("alerts.error"), data?.message || t("alerts.failedToUpdateCategory"), "error");
        return;
      }
      if (data?.category) {
        setCategories((prev) => prev.map((item) => (item.id === id ? data.category : item)));
      }
      setIsCategoryDialogOpen(false);
      setEditingCategory(null);
    } catch (err) {
      setCategories(previousCategories);
      console.error(err);
      notify(t("alerts.error"), t("alerts.failedToUpdateCategory"), "error");
    } finally {
      setDialogLoading(false);
    }
  };


  

  // ---------------- Context values ----------------
  const sidebarCtx = useMemo(
    () => ({
      isSidebarOpen,
      setIsSidebarOpen,
      categories,
      onEditCategory: openEditCategoryDialog,
      onDeleteCategory,
      onAddCategory,
    }),
    [isSidebarOpen, categories]
  );

  const tasksCtx = useMemo(
    () => ({
      app: {
        user,
        isUser,
        toYMDInTZ,
        userTimeZone,
        notify,
      },

      // ── Dialogs exposed to child pages ──────────────────────────────────────
      dialogs: {
        confirm: {
          open: openConfirmDialog,
          close: closeConfirmDialog,
        },
        options: {
          open: openActionOptionsDialog,
          close: closeActionOptionsDialog,
        },
      },

      categories: {
        values: {
          items: categories,
          setItems: setCategories,
        },
        handles: {
          openAddDialog: onAddCategory,
          openEditDialog: openEditCategoryDialog,
          add: handleAddCategory,
          edit: handleEditCategory,
          delete: onDeleteCategory,
          refresh: () => loadCategoriesOnly(user?.id),
        },
        tasks: {
          values: {
            items: tasks,
            setItems: setTasks,
          },
          handles: {
            openAddDialog: openAddTaskDialog,
            openEditDialog: openEditTaskDialog,
            add: handleAddTask,
            edit: handleEditTask,
            delete: onDeleteTask,
            toggleComplete,
            updateStatus: updateTaskStatus,
            refresh: () => loadTasksOnly(user?.id),
            attachments: {
              attachFile: handleAttachFileToTask,
              deleteFile: handleDeleteFileFromTask,
            },
          },
          subTasks: {
            handles: {
              add: handleAddSubTask,
              edit: handleEditSubTask,
              delete: handleDeleteSubTask,
              toggleComplete: toggleSubComplete,
            },
          },
        },
      },
      evaluations: {
        values: {
          daily: dailyEvaluation,
          category: categoryEvaluation,
        },
        handles: {
          refreshDaily: () => loadDailyEvaluationOnly(user?.id),
        },
      },
      
    }),
    [
      user, isUser, toYMDInTZ, userTimeZone, notify,
      openConfirmDialog, closeConfirmDialog,
      openActionOptionsDialog, closeActionOptionsDialog,
      categories, tasks, dailyEvaluation, categoryEvaluation,
      onAddCategory, openEditCategoryDialog,
      handleAddCategory, handleEditCategory, handleDeleteCategory, loadCategoriesOnly,
      openAddTaskDialog, openEditTaskDialog,
      handleAddTask, handleEditTask, onDeleteTask,
      toggleComplete, updateTaskStatus, loadTasksOnly,
      handleAttachFileToTask, handleDeleteFileFromTask,
      handleAddSubTask, handleEditSubTask, handleDeleteSubTask, toggleSubComplete,
      loadDailyEvaluationOnly,
    ]
  );

  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden">

      {/* ── Portals ─────────────────────────────────────────────────────────── */}
      <PortalWrapper
        isOpen={confirmState.open && confirmState.item !== null}
        onClose={closeConfirmDialog}
        closeOnBackdrop={!confirmLoading}
        closeOnEsc={!confirmLoading}
      >
        <ConfirmActionDialog
          onClose={closeConfirmDialog}
          onConfirm={confirmState.onConfirm}
          title={confirmState.title}
          description={confirmState.description}
          variant={confirmState.variant}
          confirmLabel={confirmState.confirmLabel}
          loading={confirmLoading}
        />
      </PortalWrapper>

      <PortalWrapper
        isOpen={actionOptionsDialog.open}
        onClose={closeActionOptionsDialog}
        closeOnBackdrop={!actionOptionsDialog.loading}
        closeOnEsc={!actionOptionsDialog.loading}
      >
        <ConfirmOptionsDialog
          onClose={closeActionOptionsDialog}
          title={actionOptionsDialog.title}
          description={actionOptionsDialog.description}
          variant={actionOptionsDialog.variant}
          options={actionOptionsDialog.options}
          loading={actionOptionsDialog.loading}
        />
      </PortalWrapper>

      <PortalWrapper
        isOpen={animationState.playing}
        onClose={()=>setAnimationState(a=> ({...a, playing:false }))}
        // closeOnBackdrop={!actionOptionsDialog.loading}
        // closeOnEsc={!actionOptionsDialog.loading}
      >
         <LottiePlayer 
          animation={animationState}
          onComplete={() => setAnimationState(a => ({ ...a, playing: false }))}
        />
      </PortalWrapper>

      {isEmailVerficationDialogOpen && (
        <VerificationEmailDialog
          user={user}
          onSubmit={handleVerifyEmail}
          onClose={() => setIsEmailVerficationDialogOpen(false)}
          isOpen={isEmailVerficationDialogOpen}
          loading={dialogLoading}
        />
      )}

      {/* ── Sidebar ─────────────────────────────────────────────────────────── */}
      <SidebarContext.Provider value={sidebarCtx}>
        <Sidebar />
      </SidebarContext.Provider>

      {/* ── Main ────────────────────────────────────────────────────────────── */}
      <div
        id="main-div"
        className={[
          "min-h-screen flex flex-col relative z-10 transform transition-transform duration-300",
          isSidebarOpen
            ? isRtl ? "-translate-x-64" : "translate-x-64"
            : "translate-x-0",
        ].join(" ")}
      >
        {isSidebarOpen && (
          <div
            className="fixed inset-0 bg-black/40 z-20"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        <header className={`bg-background relative z-10 ${isRtl ? "pr-8" : "pl-8"}`}>
          <button
            className="p-2 hover:bg-accent rounded-circle transition-colors absolute"
            style={{ top: "22px", ...(isRtl ? { right: "10px" } : { left: "10px" }) }}
            onClick={() => setIsSidebarOpen((v) => !v)}
            aria-label={t("dashboard.header.toggleSidebar")}
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="px-6 md:px-3 pb-1 pt-6 flex items-center justify-end md:justify-between">
            <div className="hidden md:block">
              <div className="inline-block text-[50px] w-fit h-[50px] align-top font-extrabold bg-gradient-to-r from-blue-600 to-purple-600 text-transparent bg-clip-text p-1">
                <h1 className="inline-block h-[50px] align-top">{t("common.appName")}</h1>
              </div>
              <p className="text-muted-foreground mt-1">
                {t("dashboard.header.subtitle")}
                {user?.name ? (
                  <span className="font-extrabold bg-gradient-to-r from-blue-600 to-purple-600 text-transparent bg-clip-text">
                    , {user.name}
                  </span>
                ) : null}
              </p>
            </div>

            <div className="flex flex-row items-end md:items-center md:gap-3 px-2 py-1 md:px-6">
              {isUser ? 
              <>
                <DailyStreak userStreak_current={user?.streak_current} />   
                <NotificationBell notifications={ 
                    {
                      values: {
                        items: notifications,
                        setItems: setNotifications,
                      },
                      handles: {
                        get: loadNotificationsOnly,
                        markAsRead: markNotificationAsRead,
                      },
                    }
                  }
                />
              </>
              : null}
              <LangSwitch />
              <ThemeSwitch />
              {isUser ? (
                <button onClick={() => navigate("/profile")} aria-label={t("dashboard.header.openProfile")}>
                  {user?.avatar_url ? (
                    <img
                      src={user.avatar_url}
                      className="rounded-circle w-[50px] h-[50px] border-border border"
                      alt={t("dashboard.header.avatarAlt")}
                    />
                  ) : (
                    <User className="w-[50px] h-[50px] border-border border rounded-circle" />
                  )}
                </button>
              ) : (
                <button
                  className="p-3 rounded-2 hover:bg-accent transition-colors"
                  onClick={() => notify(t("alerts.info"), t("alerts.pleaseLoginFirst"), "info")}
                >
                  {t("dashboard.header.register")}
                </button>
              )}
            </div>
          </div>
        </header>

        <main id="main-container" className="flex-1 overflow-y-auto pb-3">
          <TasksContext.Provider value={tasksCtx}>
            {isInitialLoading ? <DashboardSkeleton /> : <Outlet />}
          </TasksContext.Provider>
        </main>
      </div>

      {/* ── Other dialogs ───────────────────────────────────────────────────── */}
      <TaskDialog
        isOpen={isTaskDialogOpen}
        onClose={closeTaskDialog}
        onSubmit={editingTask ? handleEditTask : handleAddTask}
        initialTask={editingTask || undefined}
        categories={categories}
        openAddCategoryDialog={onAddCategory}
        loading={dialogLoading}
      />

      <CategoryDialog
        isOpen={isCategoryDialogOpen}
        onClose={closeCategoryDialog}
        handleAddCategory={handleAddCategory}
        handleEditCategory={handleEditCategory}
        initialCategory={editingCategory || undefined}
        user_id={user?.id}
        loading={dialogLoading}
      />

      {/* ── Alert toast ─────────────────────────────────────────────────────── */}
      {isAlert && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[99999] w-[92%] max-w-xl">
          <Alert
            title={alertTitle}
            description={alertDescription}
            variant={alertVariant}
            onClose={() => setIsAlert(false)}
            isOpen={isAlert}
          />
        </div>
      )}
    </div>
  );
}