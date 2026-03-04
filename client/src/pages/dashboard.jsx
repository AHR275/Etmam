import { createContext, useEffect, useMemo, useState } from "react";
import { Moon, Sun, Menu, User } from "lucide-react";
import { Outlet, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { Sidebar } from "../components/sidebar";
import LoadingScreen from "../components/loadingScreen";
import Alert from "../components/alert";

import { TaskDialog } from "../components/task-dialog";
import { CategoryDialog } from "../components/category-dialog";
import VerificationEmailDialog from "../components/verificationEmail-dialog";

import { SERVER_URL } from "../app/js/config";
import IsAuth from "../app/js/Auth";
import {
  getCategories,
  getDailyEvaluation,
  getTasks,
  getCategoryEvaluation,
  updateUserData,
} from "../app/js/userData";

import DailyStreak from "../components/dailyStreak";
import LangSwitch from "../components/langSwitch";

export const SidebarContext = createContext(null);
export const TasksContext = createContext(null);

export default function Dashboard() {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === "ar";

  const navigate = useNavigate();
  const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  // ---------------- UI states ----------------
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showSidebarPanel, setShowSidebarPanel] = useState(false); // NEW
  const [isDark, setIsDark] = useState(() => !localStorage.getItem("isDark") || false);
  const [isLoading, setIsLoading] = useState(false);

  // alerts
  const [isAlert, setIsAlert] = useState(false);
  const [alertVariant, setAlertVariant] = useState("info");
  const [alertTitle, setAlertTitle] = useState("");
  const [alertDescription, setAlertDescription] = useState("");
  const setAlert = (title, description, variant = "info") => {
    setIsAlert(true);
    setAlertTitle(title);
    setAlertDescription(description);
    setAlertVariant(variant);
  };

  // dialogs
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [isEmailVerficationDialogOpen, setIsEmailVerficationDialogOpen] = useState(false);

  // ---------------- Data states ----------------
  const [user, setUser] = useState(null);
  const [isUser, setIsUser] = useState(false);

  const [categories, setCategories] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [dailyEvaluation, setDailyEvaluation] = useState([]);
  const [categoryEvaluation, setCategoryEvaluation] = useState([]);

  // refresh flags
  const [refreshCategories, setRefreshCategories] = useState(0);
  const [refreshTasks, setRefreshTasks] = useState(0);

  

  // ---------------- Date range for evaluation ----------------
  const toYMDInTZ = (dateLike, tz = userTimeZone) => {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(dateLike));
  };

  const shiftDaysInTZ = (dateLike, days, tz = userTimeZone) => {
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
  };

  const today = useMemo(() => new Date(), []);
  const from = useMemo(() => shiftDaysInTZ(today, -40), [today]);
  const to = useMemo(() => shiftDaysInTZ(today, 7), [today]);

  // ---------------- Auth ----------------
  useEffect(() => {
    (async () => {
      const [authed, userinfo] = await IsAuth();
      if (!authed) return navigate("/login");
      setIsUser(true);
      setUser(userinfo);
    })();
  }, [navigate]);

  // auto close alert
  useEffect(() => {
    if (!isAlert) return;
    const tt = setTimeout(() => setIsAlert(false), 5000);
    return () => clearTimeout(tt);
  }, [isAlert]);

  // ---------------- Load dashboard data ONCE per refresh ----------------
  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!isUser || !user?.id) return;

      try {
        if (!cancelled) setIsLoading(true);

        const [categoriesInfo, tasksInfo, dailyInfo, categoryInfo] = await Promise.all([
          getCategories(user.id),
          getTasks(user.id),
          getDailyEvaluation(user.id, from, to),
          getCategoryEvaluation(),
        ]);

        await updateUserData({
          timezone: userTimeZone,
          username: user.username,
        });

        if (cancelled) return;

        setCategories(categoriesInfo ?? []);
        setTasks(tasksInfo ?? []);
        setDailyEvaluation(dailyInfo ?? []);
        setCategoryEvaluation(categoryInfo ?? []);
        console.log(tasksInfo);
      } catch (err) {
        console.error("load dashboard error:", err);
        setAlert(t("dashboard.alerts.error"), t("dashboard.alerts.failedToLoadDashboardData"), "error");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [isUser, user?.id, refreshCategories, refreshTasks, from, to, userTimeZone, user?.username, t]);

  useEffect(() => {
    if (user && user.email_verified === false) {
      setIsEmailVerficationDialogOpen(true);
    }
  }, [user]);

  // ---------------- Theme ----------------
  const toggleTheme = () => {
    setIsDark((v) => !v);
    localStorage.setItem("isDark", !isDark);

    if (isDark) document.documentElement.classList.remove("dark");
    if (!isDark) document.documentElement.classList.add("dark");
  };

  // ---------------- Task CRUD (shared to pages via context) ----------------
  const openAddTaskDialog = () => {
    if (!isUser) {
      setAlert(t("dashboard.alerts.loginRequiredTitle"), t("dashboard.alerts.pleaseSignInFirst"), "warning");
      return;
    }
    if (!categories.length) {
      setIsCategoryDialogOpen(true);
      return;
    }
    setEditingTask(null);
    setIsTaskDialogOpen(true);
  };

  const openEditTaskDialog = (task) => {
    setEditingTask(task);
    setIsTaskDialogOpen(true);
  };

  const closeTaskDialog = () => {
    setIsTaskDialogOpen(false);
    setEditingTask(null);
  };

  const closeEmailVerficationDialog = () => {
    setIsEmailVerficationDialogOpen(false);
  };

  const handleVerifyEmail = async (e, email) => {
    const { name } = user;
    const userId = user.id;
    const body = { email, name, userId };
    try {
      const res = await fetch(`${SERVER_URL}/users/send-verification`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        console.error("Send verification email fieled:", data);
        setAlert(t("dashboard.alerts.error"), data?.message || t("dashboard.alerts.failedToSendVerificationEmail"), "error");
        return;
      }

      setRefreshTasks((n) => n + 1);
      setAlert(t("dashboard.alerts.emailSentTitle"), t("dashboard.alerts.emailSentDesc"), "success");
    } catch (err) {
      console.error(err);
      setAlert(t("dashboard.alerts.error"), t("dashboard.alerts.failedToSendVerificationEmail"), "error");
    } finally {
      setIsLoading(false);
      setIsTaskDialogOpen(false);
    }
  };

  const handleAddTask = async (task) => {
    setIsLoading(true);
    try {
      const payload = { ...task };
      if (payload.due_at) payload.due_at = new Date(payload.due_at).toISOString();

      const res = await fetch(`${SERVER_URL}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        console.error("Create task failed:", data);
        setAlert(t("dashboard.alerts.error"), data?.message || t("dashboard.alerts.failedToCreateTask"), "error");
        return;
      }

      setRefreshTasks((n) => n + 1);
      setAlert(t("dashboard.alerts.success"), t("dashboard.alerts.taskCreated"), "success");
    } catch (err) {
      console.error(err);
      setAlert(t("dashboard.alerts.error"), t("dashboard.alerts.failedToCreateTask"), "error");
    } finally {
      setIsLoading(false);
      setIsTaskDialogOpen(false);
    }
  };

  const handleEditTask = async (task) => {
    setIsLoading(true);
    try {
      const payload = { ...task };
      const id = payload.id;
      if (payload.due_at) payload.due_at = new Date(payload.due_at).toISOString();

      const res = await fetch(`${SERVER_URL}/tasks?id=${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        console.error("Update task failed:", data);
        setAlert(t("dashboard.alerts.error"), data?.message || t("dashboard.alerts.failedToUpdateTask"), "error");
        return;
      }

      setRefreshTasks((n) => n + 1);
      setAlert(t("dashboard.alerts.success"), t("dashboard.alerts.taskUpdated"), "success");
    } catch (err) {
      console.error(err);
      setAlert(t("dashboard.alerts.error"), t("dashboard.alerts.failedToUpdateTask"), "error");
    } finally {
      setIsLoading(false);
      setIsTaskDialogOpen(false);
      setEditingTask(null);
    }
  };

  const handleDeleteTask = async (task) => {
    setIsLoading(true);
    try {
      const id = task.id;

      const res = await fetch(`${SERVER_URL}/tasks?id=${id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(task),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        console.error("Delete task failed:", data);
        setAlert(t("dashboard.alerts.error"), data?.message || t("dashboard.alerts.failedToDeleteTask"), "error");
        return;
      }

      setRefreshTasks((n) => n + 1);
      setAlert(t("dashboard.alerts.success"), t("dashboard.alerts.taskDeleted"), "success");
    } catch (err) {
      console.error(err);
      setAlert(t("dashboard.alerts.error"), t("dashboard.alerts.failedToDeleteTask"), "error");
    } finally {
      setIsLoading(false);
    }
  };

  // completion uses date string passed by page
  const toggleComplete = async (task_id, completedDates, dateStr) => {
    console.log(dateStr, typeof dateStr);
    setIsLoading(true);
    try {
      const isCompleted = completedDates?.some((c) => toYMDInTZ(c.completed_on, userTimeZone) === dateStr);

      const method = isCompleted ? "DELETE" : "POST";

      const res = await fetch(`${SERVER_URL}/completions/tasks?task_id=${task_id}`, {
        method,
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: dateStr }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        console.error("toggle complete failed:", res.status, data);
        setAlert(t("dashboard.alerts.error"), data?.message || t("dashboard.alerts.failedToUpdateCompletion"), "error");
        return;
      }

      setRefreshTasks((n) => n + 1);
    } catch (err) {
      console.error(err);
      setAlert(t("dashboard.alerts.error"), t("dashboard.alerts.failedToUpdateCompletion"), "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddSubTask = async (subTask) => {
    setIsLoading(true);
    try {
      const res = await fetch(`${SERVER_URL}/sub_tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(subTask),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        console.error("Create task failed:", data);
        setAlert(t("dashboard.alerts.error"), data?.message || t("dashboard.alerts.failedToCreateTask"), "error");
        return;
      }

      setRefreshTasks((n) => n + 1);
      setAlert(t("dashboard.alerts.success"), t("dashboard.alerts.taskCreated"), "success");
    } catch (err) {
      console.error(err);
      setAlert(t("dashboard.alerts.error"), t("dashboard.alerts.failedToCreateTask"), "error");
    } finally {
      setIsLoading(false);
      setIsTaskDialogOpen(false);
    }
  };

  const handleEditSubTask = async (subTask) => {
    setIsLoading(true);
    try {
      const id = subTask.id;

      const res = await fetch(`${SERVER_URL}/sub_tasks?id=${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(subTask),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        console.error("Update task failed:", data);
        setAlert(t("dashboard.alerts.error"), data?.message || t("dashboard.alerts.failedToUpdateTask"), "error");
        return;
      }

      setRefreshTasks((n) => n + 1);
      setAlert(t("dashboard.alerts.success"), t("dashboard.alerts.taskUpdated"), "success");
    } catch (err) {
      console.error(err);
      setAlert(t("dashboard.alerts.error"), t("dashboard.alerts.failedToUpdateTask"), "error");
    } finally {
      setIsLoading(false);
      setIsTaskDialogOpen(false);
      setEditingTask(null);
    }
  };

  const handleDeleteSubTask = async (task) => {
    setIsLoading(true);
    try {
      const id = task.id;

      const res = await fetch(`${SERVER_URL}/sub_tasks?id=${id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(task),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        console.error("Delete task failed:", data);
        setAlert(t("dashboard.alerts.error"), data?.message || t("dashboard.alerts.failedToDeleteTask"), "error");
        return;
      }

      setRefreshTasks((n) => n + 1);
      setAlert(t("dashboard.alerts.success"), t("dashboard.alerts.taskDeleted"), "success");
    } catch (err) {
      console.error(err);
      setAlert(t("dashboard.alerts.error"), t("dashboard.alerts.failedToDeleteTask"), "error");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSubComplete = async (sub_task_id, completedDates, dateStr) => {
    console.log(dateStr, typeof dateStr);
    setIsLoading(true);
    try {
      const isCompleted = completedDates?.some((c) => toYMDInTZ(c.completed_on, userTimeZone) === dateStr);

      const method = isCompleted ? "DELETE" : "POST";

      const res = await fetch(`${SERVER_URL}/completions/sub_tasks?sub_task_id=${sub_task_id}`, {
        method,
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: dateStr }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        console.error("toggle complete failed:", res.status, data);
        setAlert(t("dashboard.alerts.error"), data?.message || t("dashboard.alerts.failedToUpdateCompletion"), "error");
        return;
      }

      setRefreshTasks((n) => n + 1);
    } catch (err) {
      console.error(err);
      setAlert(t("dashboard.alerts.error"), t("dashboard.alerts.failedToUpdateCompletion"), "error");
    } finally {
      setIsLoading(false);
    }
  };

  // ---------------- Category CRUD ----------------
  const onAddCategory = () => {
    if (isUser) setIsCategoryDialogOpen(true);
    else setAlert(t("dashboard.alerts.loginRequiredTitle"), t("dashboard.alerts.pleaseSignInFirst"), "warning");
  };

  const openEditCategoryDialog = (category) => {
    setEditingCategory(category);
    setIsCategoryDialogOpen(true);
  };

  const closeCategoryDialog = () => {
    setIsCategoryDialogOpen(false);
    setEditingCategory(null);
  };

  const handleDeleteCategory = async (id) => {
    setIsLoading(true);
    try {
      const res = await fetch(`${SERVER_URL}/categories?id=${id}`, {
        method: "DELETE",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        console.error("Delete category failed:", data);
        setAlert(t("dashboard.alerts.error"), data?.message || t("dashboard.alerts.failedToDeleteCategory"), "error");
        return;
      }
      setRefreshCategories((n) => n + 1);
    } catch (err) {
      console.error(err);
      setAlert(t("dashboard.alerts.error"), t("dashboard.alerts.failedToDeleteCategory"), "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddCategory = async (name, color, user_id) => {
    setIsLoading(true);
    try {
      const res = await fetch(`${SERVER_URL}/categories`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, color, user_id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAlert(t("dashboard.alerts.error"), data?.message || t("dashboard.alerts.failedToCreateCategory"), "error");
        return;
      }
      setRefreshCategories((n) => n + 1);
    } catch (err) {
      console.error(err);
      setAlert(t("dashboard.alerts.error"), t("dashboard.alerts.failedToCreateCategory"), "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditCategory = async (initialCategory, name, color) => {
    setIsLoading(true);
    try {
      const id = initialCategory.id;
      const res = await fetch(`${SERVER_URL}/categories?id=${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, color }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAlert(t("dashboard.alerts.error"), data?.message || t("dashboard.alerts.failedToUpdateCategory"), "error");
        return;
      }
      setRefreshCategories((n) => n + 1);
    } catch (err) {
      console.error(err);
      setAlert(t("dashboard.alerts.error"), t("dashboard.alerts.failedToUpdateCategory"), "error");
    } finally {
      setIsLoading(false);
    }
  };

  // ---------------- Context values ----------------
  const sidebarCtx = useMemo(
    () => ({
      isSidebarOpen,
      setIsSidebarOpen,
      categories,
      onEditCategory: openEditCategoryDialog,
      onDeleteCategory: handleDeleteCategory,
      onAddCategory,
    }),
    [isSidebarOpen, categories]
  );

  const tasksCtx = useMemo(
    () => ({
      user,
      isUser,
      tasks,
      categories,
      dailyEvaluation,
      categoryEvaluation,
      // actions for pages
      openAddTaskDialog,
      openEditTaskDialog,
      openAddCategoryDialog: onAddCategory,
      deleteTask: handleDeleteTask,
      toggleComplete,
      toggleSubComplete,
      handleAddSubTask,
      handleEditSubTask,
      handleDeleteSubTask,
      // (optional) expose refresh triggers if you want
      refreshTasks: () => setRefreshTasks((n) => n + 1),
      refreshCategories: () => setRefreshCategories((n) => n + 1),
      // utils
      toYMDInTZ,
      userTimeZone,
    }),
    [user, isUser, tasks, categories, dailyEvaluation, categoryEvaluation]
  );

  return (
    <div className={isDark ? "dark" : ""}>
      <div className="min-h-screen bg-background text-foreground overflow-hidden">
        <LoadingScreen show={isLoading} />
        {isEmailVerficationDialogOpen && (
          <VerificationEmailDialog
            user={user}
            onSubmit={handleVerifyEmail}
            onClose={closeEmailVerficationDialog}
            isOpen={isEmailVerficationDialogOpen}
          />
        )}
        <SidebarContext.Provider value={sidebarCtx}>
          <Sidebar />
        </SidebarContext.Provider>

        <div
          id="main-div"
          className={[
            "min-h-screen flex flex-col relative z-10 transform transition-transform duration-300",
            isSidebarOpen
              ? isRtl
                ? "-translate-x-64" // ✅ move content LEFT when sidebar opens on the right
                : "translate-x-64"  // ✅ move content RIGHT when sidebar opens on the left
              : "translate-x-0",
          ].join(" ")}
        >
          {isSidebarOpen && (
            <div
              className="fixed inset-0 bg-black/40 z-20"
              onClick={() => setIsSidebarOpen(false)}
            />
          )}

          <header className="bg-background pl-8 relative z-10">
            <button
              className="p-2 hover:bg-accent rounded-circle transition-colors absolute"
              style={{
                top: "22px",
                ...(isRtl ? { right: "10px" } : { left: "10px" }) // ✅ opener goes to right in AR
              }}
              onClick={() => setIsSidebarOpen((v) => !v)}
              aria-label={t("dashboard.header.toggleSidebar")}
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="px-6 md:px-3 pb-1 pt-6 flex items-center justify-end md:justify-between md:mr-3">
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

              <div className="flex flex-row items-end md:items-center md:gap-3 px-2 py-1 px-2 md:px-6">
                {isUser ? (
                  <DailyStreak userStreak_current={user?.streak_current} isDark={isDark} />
                ) : null}
                <LangSwitch />
                <button
                  onClick={toggleTheme}
                  className="p-3 rounded-circle hover:bg-accent transition-colors"
                  aria-label={t("dashboard.header.toggleTheme")}
                >
                  {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>

                {isUser ? (
                  <>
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
                  </>
                ) : (
                  <button
                    className="p-3 rounded-2 hover:bg-accent transition-colors"
                    onClick={() => setAlert(t("dashboard.alerts.info"), t("dashboard.alerts.pleaseLoginFirst"), "info")}
                  >
                    {t("dashboard.header.register")}
                  </button>
                )}
              </div>
            </div>
          </header>

          <main id="main-container" className="flex-1 overflow-y-auto pb-5">
            <TasksContext.Provider value={tasksCtx}>
              <Outlet />
            </TasksContext.Provider>
          </main>
        </div>

        {/* One shared TaskDialog for all pages */}
        <TaskDialog
          isOpen={isTaskDialogOpen}
          onClose={closeTaskDialog}
          onSubmit={editingTask ? handleEditTask : handleAddTask}
          initialTask={editingTask || undefined}
          categories={categories}
          openAddCategoryDialog={onAddCategory}
        />

        <CategoryDialog
          isOpen={isCategoryDialogOpen}
          onClose={closeCategoryDialog}
          handleAddCategory={handleAddCategory}
          handleEditCategory={handleEditCategory}
          initialCategory={editingCategory || undefined}
          user_id={user?.id}
        />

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
    </div>
  );
}