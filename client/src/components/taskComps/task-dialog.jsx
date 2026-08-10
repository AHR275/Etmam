import { useState, useEffect } from "react";
import { X, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

function toISODate(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function combineDateTimeLocal(dueDate, dueTime) {
  if (!dueDate) return "";
  const t = dueTime ? dueTime : "00:00";
  return `${dueDate}T${t}`;
}

function localDateTimeToUTCISO(localDateTime) {
  if (!localDateTime) return undefined;
  const d = new Date(localDateTime);
  if (isNaN(d.getTime())) return undefined;
  return d.toISOString();
}

function buildTaskFormSnapshot(values) {
  return {
    title: values.title || "",
    description: values.description || "",
    difficulty: values.difficulty || "medium",
    importance: values.importance || "medium",
    categoryId: values.categoryId || "",
    scheduleType: values.scheduleType || "one-time",
    dueDate: values.dueDate || "",
    dueTime: values.dueTime || "",
    interval: Number(values.interval || 1),
    selectedDaysOfWeek: Array.isArray(values.selectedDaysOfWeek)
      ? [...values.selectedDaysOfWeek]
      : [],
    selectedDaysOfMonth: Array.isArray(values.selectedDaysOfMonth)
      ? [...values.selectedDaysOfMonth]
      : [],
    recurrenceStartDate: values.recurrenceStartDate || "",
    recurrenceEndDate: values.recurrenceEndDate || "",
    reminderEnabled: Boolean(values.reminderEnabled),
    reminderBeforeMinutes: Number(values.reminderBeforeMinutes || 60),
  };
}

export function TaskDialog({
  isOpen,
  onClose,
  onSubmit,
  initialTask,
  categories,
  openAddCategoryDialog,
  loading = false,
}) {
  const { t } = useTranslation();

  const steps = [
    { id: 1, label: "Details" },
    { id: 2, label: "Task Info" },
    { id: 3, label: "Schedule" },
    { id: 4, label: "Reminder" },
  ];

  const [currentStep, setCurrentStep] = useState(1);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [importance, setImportance] = useState("medium");
  const [categoryId, setCategoryId] = useState("");

  const [scheduleType, setScheduleType] = useState("one-time");
  const [dueDate, setDueDate] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [dueTime, setDueTime] = useState("");

  const [interval, setInterval] = useState(1);
  const [selectedDaysOfWeek, setSelectedDaysOfWeek] = useState([]);
  const [selectedDaysOfMonth, setSelectedDaysOfMonth] = useState([]);

  const [recurrenceStartDate, setRecurrenceStartDate] = useState("");
  const [recurrenceEndDate, setRecurrenceEndDate] = useState("");

  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderBeforeMinutes, setReminderBeforeMinutes] = useState(60);
  const [formSnapshot, setFormSnapshot] = useState(() =>
    buildTaskFormSnapshot({})
  );
  const [isFormChanged, setIsFormChanged] = useState(false);
  const [errors, setErrors]=useState({});

  const isRecurring = scheduleType !== "one-time";
  const recurrenceFrequency = isRecurring ? scheduleType : null;

  function toISODateOnly(dateString) {
    if (!dateString) return "";
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return "";
    return d.toISOString().slice(0, 10);
  }

  useEffect(() => {
    let nextSnapshot;

    if (initialTask) {
      const nextTitle = initialTask.title ?? "";
      const nextDescription = initialTask.description ?? "";
      const nextDifficulty = initialTask.difficulty ?? "medium";
      const nextImportance = initialTask.importance ?? "medium";
      const nextCategoryId =
        initialTask.category_id ?? initialTask.category ?? categories?.[0]?.id ?? "";

      let nextScheduleType;
      if (initialTask.type === "one_time" || initialTask.scheduleType === "one-time") {
        nextScheduleType = "one-time";
      } else if (initialTask.recurrence_frequency) {
        nextScheduleType = initialTask.recurrence_frequency;
      } else if (initialTask.scheduleType) {
        nextScheduleType =
          initialTask.scheduleType === "custom" ? "daily" : initialTask.scheduleType;
      } else {
        nextScheduleType = "one-time";
      }

      const nextRecurrenceStartDate = toISODateOnly(initialTask.recurrence_start_date ?? "");
      const nextRecurrenceEndDate = toISODateOnly(initialTask.recurrence_end_date ?? "");

      let nextDueDate = initialTask.dueDate ?? "";
      let nextDueTime = "";

      if (initialTask.due_at) {
        const d = new Date(initialTask.due_at);
        nextDueDate = toISODate(d);
        nextDueTime = `${String(d.getHours()).padStart(2, "0")}:${String(
          d.getMinutes()
        ).padStart(2, "0")}`;
      } else {
        if (initialTask.time_of_day) nextDueTime = String(initialTask.time_of_day).slice(0, 5);
      }

      const nextInterval =
        Number(initialTask.recurrence_interval ?? initialTask?.recurrence?.interval ?? 1) || 1;

      const byWeekday =
        initialTask.recurrence_by_weekday ??
        (initialTask?.recurrence?.daysOfWeek
          ? initialTask.recurrence.daysOfWeek.map((d) => (d === 0 ? 7 : d))
          : []);
      const nextSelectedDaysOfWeek = Array.isArray(byWeekday) ? byWeekday : [];

      const daysOfMonth =
        initialTask?.recurrence?.daysOfMonth ?? initialTask.recurrence_by_monthday ?? [];
      const nextSelectedDaysOfMonth = Array.isArray(daysOfMonth) ? daysOfMonth : [];

      const nextReminderEnabled = Boolean(initialTask.reminder_enabled);
      const nextReminderBeforeMinutes = initialTask.reminder_before_minutes ?? 60;

      setTitle(nextTitle);
      setDescription(nextDescription);
      setDifficulty(nextDifficulty);
      setImportance(nextImportance);
      setCategoryId(nextCategoryId);
      setScheduleType(nextScheduleType);
      setRecurrenceStartDate(nextRecurrenceStartDate);
      setRecurrenceEndDate(nextRecurrenceEndDate);
      setDueDate(nextDueDate);
      setDueTime(nextDueTime);
      setInterval(nextInterval);
      setSelectedDaysOfWeek(nextSelectedDaysOfWeek);
      setSelectedDaysOfMonth(nextSelectedDaysOfMonth);
      setReminderEnabled(nextReminderEnabled);
      setReminderBeforeMinutes(nextReminderBeforeMinutes);

      nextSnapshot = buildTaskFormSnapshot({
        title: nextTitle,
        description: nextDescription,
        difficulty: nextDifficulty,
        importance: nextImportance,
        categoryId: nextCategoryId,
        scheduleType: nextScheduleType,
        dueDate: nextDueDate,
        dueTime: nextDueTime,
        interval: nextInterval,
        selectedDaysOfWeek: nextSelectedDaysOfWeek,
        selectedDaysOfMonth: nextSelectedDaysOfMonth,
        recurrenceStartDate: nextRecurrenceStartDate,
        recurrenceEndDate: nextRecurrenceEndDate,
        reminderEnabled: nextReminderEnabled,
        reminderBeforeMinutes: nextReminderBeforeMinutes,
      });
    } else {
      setTitle("");
      setDescription("");
      setDifficulty("medium");
      setImportance("medium");
      setCategoryId(categories?.[0]?.id || "");
      setScheduleType("one-time");
      setDueDate("");
      setDueTime("");
      setInterval(1);
      setSelectedDaysOfWeek([]);
      setSelectedDaysOfMonth([]);
      setRecurrenceStartDate("");
      setRecurrenceEndDate("");
      setReminderEnabled(false);
      setReminderBeforeMinutes(60);

      nextSnapshot = buildTaskFormSnapshot({
        categoryId: categories?.[0]?.id || "",
      });
    }

    setCurrentStep(1);
    setFormSnapshot(nextSnapshot);
  }, [initialTask, isOpen, categories]);

  useEffect(() => {
    const nextSnapshot = buildTaskFormSnapshot({
      title,
      description,
      difficulty,
      importance,
      categoryId,
      scheduleType,
      dueDate,
      dueTime,
      interval,
      selectedDaysOfWeek,
      selectedDaysOfMonth,
      recurrenceStartDate,
      recurrenceEndDate,
      reminderEnabled,
      reminderBeforeMinutes,
    });

    setIsFormChanged(
      JSON.stringify(formSnapshot) !== JSON.stringify(nextSnapshot)
    );
  }, [
    title,
    description,
    difficulty,
    importance,
    categoryId,
    scheduleType,
    dueDate,
    dueTime,
    interval,
    selectedDaysOfWeek,
    selectedDaysOfMonth,
    recurrenceStartDate,
    recurrenceEndDate,
    reminderEnabled,
    reminderBeforeMinutes,
    formSnapshot,
  ]);

  const toggleDayOfWeek = (day) => {
    setSelectedDaysOfWeek((prev) =>
      prev.includes(day)
        ? prev.filter((d) => d !== day)
        : [...prev, day].sort((a, b) => a - b)
    );
  };

  const toggleDayOfMonth = (day) => {
    setSelectedDaysOfMonth((prev) =>
      prev.includes(day)
        ? prev.filter((d) => d !== day)
        : [...prev, day].sort((a, b) => a - b)
    );
  };

  const validateStep = (step = currentStep) => {
  const nextErrors = {};

  if (step === 1) {
    if (!title.trim()) {
      nextErrors.title = "Task name is required";
    }
  }

  if (step === 2) {
    if (!categoryId) {
      nextErrors.categoryId = "Category is required";
    }
  }

  if (step === 3) {
    if (scheduleType === "one-time") {
      if (!dueDate) {
        nextErrors.dueDate = "Date is required";
      }
      if (!dueTime) {
        nextErrors.dueTime = "Time is required";
      }
    }

    if (scheduleType !== "one-time") {
      if (!dueTime) {
        nextErrors.dueTime = "Time is required";
      }

      if (!recurrenceStartDate) {
        nextErrors.recurrenceStartDate = "Start date is required";
      }

      if (!interval || Number(interval) < 1) {
        nextErrors.interval = "Interval must be at least 1";
      }

      if (
        recurrenceEndDate &&
        recurrenceStartDate &&
        recurrenceEndDate < recurrenceStartDate
      ) {
        nextErrors.recurrenceEndDate =
          "End date cannot be earlier than start date";
      }

      if (scheduleType === "weekly" && selectedDaysOfWeek.length === 0) {
        nextErrors.selectedDaysOfWeek = "Select at least one weekday";
      }

      if (scheduleType === "monthly" && selectedDaysOfMonth.length === 0) {
        nextErrors.selectedDaysOfMonth = "Select at least one day of month";
      }
    }
  }

  if (step === 4) {
    if (reminderEnabled && (!reminderBeforeMinutes || Number(reminderBeforeMinutes) < 1)) {
      nextErrors.reminderBeforeMinutes =
        "Reminder minutes must be at least 1";
    }
  }

  setErrors(nextErrors);
  return Object.keys(nextErrors).length === 0;
};

  const handleSubmit = (e) => {
  e.preventDefault();

  const isStep1Valid = validateStep(1);
  const isStep2Valid = validateStep(2);
  const isStep3Valid = validateStep(3);
  const isStep4Valid = validateStep(4);

  if (
    !isStep1Valid ||
    !isStep2Valid ||
    !isStep3Valid ||
    !isStep4Valid ||
    !isFormChanged ||
    loading
  ) {
    return;
  }

  const localDateTime =
    scheduleType === "one-time" ? combineDateTimeLocal(dueDate, dueTime) : "";
  const dueAtUtc =
    scheduleType === "one-time" ? localDateTimeToUTCISO(localDateTime) : undefined;

  const payload = {
    title: title.trim(),
    description: description.trim(),
    difficulty,
    importance,
    category_id: categoryId,
    type: scheduleType === "one-time" ? "one_time" : "recurring",
    due_at: scheduleType === "one-time" ? dueAtUtc ?? undefined : undefined,
    time_of_day: scheduleType !== "one-time" ? dueTime || undefined : undefined,
    recurrence_frequency: scheduleType !== "one-time" ? recurrenceFrequency : undefined,
    recurrence_interval: scheduleType !== "one-time" ? interval : undefined,
    recurrence_by_weekday:
      scheduleType === "weekly"
        ? selectedDaysOfWeek.length
          ? selectedDaysOfWeek
          : undefined
        : undefined,
    recurrence_by_monthday:
      scheduleType === "monthly"
        ? selectedDaysOfMonth.length
          ? selectedDaysOfMonth
          : undefined
        : undefined,
    recurrence_start_date:
      scheduleType !== "one-time" ? recurrenceStartDate || undefined : undefined,
    recurrence_end_date:
      scheduleType !== "one-time" ? recurrenceEndDate || undefined : undefined,
    recurrence_anchor_date:
      scheduleType !== "one-time"
        ? recurrenceStartDate || toISODate(new Date())
        : undefined,
    reminder: reminderEnabled
      ? { enabled: true, before_minutes: reminderBeforeMinutes }
      : { enabled: false },
  };

  if (initialTask?.id) payload.id = initialTask.id;

  onSubmit(payload);
};
const handleNext = () => {
  const isValid = validateStep(currentStep);
  if (!isValid) return;

  if (currentStep < 4) {
    setCurrentStep((prev) => prev + 1);
  }
};

  const handlePrev = () => {
    if (currentStep > 1) setCurrentStep((prev) => prev - 1);
  };

  if (!isOpen) return null;

  const daysOfWeek = [
    { label: t("common.weekdays.mon"), value: 1 },
    { label: t("common.weekdays.tue"), value: 2 },
    { label: t("common.weekdays.wed"), value: 3 },
    { label: t("common.weekdays.thu"), value: 4 },
    { label: t("common.weekdays.fri"), value: 5 },
    { label: t("common.weekdays.sat"), value: 6 },
    { label: t("common.weekdays.sun"), value: 7 },
  ];

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={!loading ? onClose : undefined}
      />

      <div className="absolute inset-0 overflow-y-auto">
        <div className="min-h-full flex items-start justify-center p-4 sm:p-6">
          <div
            className="
              relative z-10 w-full max-w-2xl
              rounded-2xl border border-border bg-card shadow-lg
              max-h-[calc(100vh-2rem)] overflow-y-auto
              p-4
            "
          >
            <div className="flex items-center justify-between mb-4 sticky top-0 bg-card pb-3 z-10">
              <h2 className="text-xl font-semibold">
                {initialTask ? t("dialogs.task.editTitle") : t("dialogs.task.addTitle")}
              </h2>
              <button
                onClick={onClose}
                disabled={loading}
                className="p-2 hover:bg-secondary rounded-2 transition-colors"
                aria-label={t("common.close")}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Step Navbar */}
            <div className="mb-6 sticky top-[56px] bg-card pb-3 z-10">
              <div className="grid grid-cols-4 gap-2 rounded-2xl bg-muted/40 p-2">
                {steps.map((step) => {
                  const isActive = currentStep === step.id;
                  const isDone = currentStep > step.id;

                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => {
                        if (step.id <= currentStep) {
                          setCurrentStep(step.id);
                          return;
                        }

                        const isValid = validateStep(currentStep);
                        if (isValid) {
                          setCurrentStep(step.id);
                        }
                      }}
                      disabled={loading}
                      className={`rounded-2xl px-3 py-2 text-sm font-medium transition-all ${
                        isActive
                          ? "bg-[var(--primary0)] text-[var(--primary0-foreground)] shadow-sm"
                          : isDone
                          ? "bg-secondary text-foreground"
                          : "text-muted-foreground hover:bg-secondary"
                      }`}
                    >
                      <div className="flex flex-col items-center">
                        <span className="text-xs opacity-80">Part {step.id}</span>
                        <span>{step.label}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Part 1 */}
              {currentStep === 1 && (
                <div className="space-y-5">
                  <div>
                    <label htmlFor="title" className="block mb-2">
                      {t("dialogs.task.titleLabel")}
                    </label>
                    <input
                      id="title"
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      disabled={loading}
                      className="w-full px-4 py-2 bg-input-background border border-border rounded-2 focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder={t("dialogs.task.titlePlaceholder")}
                      required
                    />
                  </div>
                  {errors.title && (
                    <p className="mt-1 text-sm text-red-500">{errors.title}</p>
                  )}

                  <div>
                    <label htmlFor="description" className="block mb-2">
                      {t("dialogs.task.descriptionLabel")}
                    </label>
                    <textarea
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      disabled={loading}
                      className="w-full px-4 py-2 bg-input-background border border-border rounded-2 focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                      placeholder={t("dialogs.task.descriptionPlaceholder")}
                      rows={5}
                    />
                  </div>
                </div>
              )}

              {/* Part 2 */}
              {currentStep === 2 && (
                <div className="space-y-5">
                  <div>
                    <label htmlFor="category" className="block mb-2">
                      {t("dialogs.task.categoryLabel")}
                    </label>
                    <select
                      id="category"
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      disabled={loading}
                      className="w-full px-4 py-2 mb-2 bg-input-background border border-border rounded-2 focus:outline-none focus:ring-2 focus:ring-primary"
                      required
                    >
                      <option value="">{t("dialogs.task.categoryPlaceholder")}</option>
                      {categories?.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                    {errors.categoryId && (
                      <p className="mt-1 text-sm text-red-500">{errors.categoryId}</p>
                    )}

                    <button
                      type="button"
                      onClick={openAddCategoryDialog}
                      disabled={loading}
                      className="flex items-center gap-2 px-3 py-2 bg-[var(--primary0)] text-[var(--primary0-foreground)] rounded-2 hover:opacity-90 transition-opacity"
                    >
                      <Plus className="w-5 h-5" />
                      {t("dialogs.task.addCategoryButton")}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="importance" className="block mb-2">
                        {t("dialogs.task.importanceLabel")}
                      </label>
                      <select
                        id="importance"
                        value={importance}
                        onChange={(e) => setImportance(e.target.value)}
                        disabled={loading}
                        className="w-full px-4 py-2 bg-input-background border border-border rounded-2 focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="low">{t("common.importance.low")}</option>
                        <option value="medium">{t("common.importance.medium")}</option>
                        <option value="high">{t("common.importance.high")}</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="difficulty" className="block mb-2">
                        {t("dialogs.task.difficultyLabel")}
                      </label>
                      <select
                        id="difficulty"
                        value={difficulty}
                        onChange={(e) => setDifficulty(e.target.value)}
                        disabled={loading}
                        className="w-full px-4 py-2 bg-input-background border border-border rounded-2 focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="easy">{t("common.difficulty.easy")}</option>
                        <option value="medium">{t("common.difficulty.medium")}</option>
                        <option value="hard">{t("common.difficulty.hard")}</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Part 3 */}
              {currentStep === 3 && (
                <div className="space-y-5">
                  <div>
                    <label htmlFor="scheduleType" className="block mb-2">
                      {t("dialogs.task.scheduleTypeLabel")}
                    </label>
                    <select
                      id="scheduleType"
                      value={scheduleType}
                      onChange={(e) => setScheduleType(e.target.value)}
                      disabled={loading}
                      className="w-full px-4 py-2 bg-input-background border border-border rounded-2 focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="one-time">{t("dialogs.task.schedule.oneTime")}</option>
                      <option value="daily">{t("dialogs.task.schedule.daily")}</option>
                      <option value="weekly">{t("dialogs.task.schedule.weekly")}</option>
                      <option value="monthly">{t("dialogs.task.schedule.monthly")}</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {scheduleType === "one-time" && (
                      <div>
                        <label htmlFor="dueDate" className="block mb-2">
                          {t("dialogs.task.dueDateLabel")}
                        </label>
                        <input
                          id="dueDate"
                          type="date"
                          value={dueDate}
                          onChange={(e) => setDueDate(e.target.value)}
                          disabled={loading}
                          className="w-full px-4 py-2 bg-input-background border border-border rounded-2 focus:outline-none focus:ring-2 focus:ring-primary"
                          required
                        />
                      </div>

                      
                    ) }
                    {scheduleType === "one-time"&&errors.dueDate && (
                      <p className="mt-1 text-sm text-red-500">{errors.dueDate}</p>
                    )}


                    <div className={scheduleType === "one-time" ? "" : "col-span-2"}>
                      <label htmlFor="dueTime" className="block mb-2">
                        {t("dialogs.task.timeLabel")}
                      </label>
                      <input
                        id="dueTime"
                        type="time"
                        value={dueTime}
                        onChange={(e) => setDueTime(e.target.value)}
                        disabled={loading}
                        className="w-full px-4 py-2 bg-input-background border border-border rounded-2 focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </div>

                  {isRecurring && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="recurrenceStartDate" className="block mb-2">
                          {t("dialogs.task.recurrenceStartLabel")}
                        </label>
                        <input
                          id="recurrenceStartDate"
                          type="date"
                          value={recurrenceStartDate}
                          onChange={(e) => setRecurrenceStartDate(e.target.value)}
                          disabled={loading}
                          className="w-full px-4 py-2 bg-input-background border border-border rounded-2 focus:outline-none focus:ring-2 focus:ring-primary"
                          required
                        />
                      </div>
                        {isRecurring &&  errors.recurrenceStartDate && (
                          <p className="mt-1 text-sm text-red-500">{errors.recurrenceStartDate}</p>
                        )}

                      <div>
                        <label htmlFor="recurrenceEndDate" className="block mb-2">
                          {t("dialogs.task.recurrenceEndLabel")}
                        </label>
                        <input
                          id="recurrenceEndDate"
                          type="date"
                          value={recurrenceEndDate}
                          onChange={(e) => setRecurrenceEndDate(e.target.value)}
                          disabled={loading}
                          className="w-full px-4 py-2 bg-input-background border border-border rounded-2 focus:outline-none focus:ring-2 focus:ring-primary"
                          min={recurrenceStartDate || undefined}
                        />
                      </div>
                    </div>
                  )}

                   {isRecurring &&  errors.recurrenceEndDate && (
                          <p className="mt-1 text-sm text-red-500">{errors.recurrenceStartDate}</p>
                    )}



                  {isRecurring && (
                    <div>
                      <label htmlFor="interval" className="block mb-2">
                        {t("dialogs.task.repeatEvery")}
                      </label>
                      <div className="grid grid-cols-2 gap-4">
                        <input
                          id="interval"
                          type="number"
                          min="1"
                          max="365"
                          value={interval}
                          onChange={(e) =>
                            setInterval(Math.max(1, parseInt(e.target.value) || 1))
                          }
                          disabled={loading}
                          className="w-full px-4 py-2 bg-input-background border border-border rounded-2 focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        <div className="w-full px-4 py-2 bg-input-background border border-border rounded-2 flex items-center">
                          {scheduleType === "daily" && <span>{t("dialogs.task.units.days")}</span>}
                          {scheduleType === "weekly" && <span>{t("dialogs.task.units.weeks")}</span>}
                          {scheduleType === "monthly" && <span>{t("dialogs.task.units.months")}</span>}
                        </div>
                      </div>
                    </div>

                    
                  )}
                  {isRecurring && errors.interval && (
                    <p className="mt-1 text-sm text-red-500">{errors.interval}</p>
                  )}
                  {scheduleType === "weekly" && (
                    <div>
                      <label className="block mb-2">{t("dialogs.task.daysOfWeek")}</label>
                      <div className="flex gap-2 flex-wrap">
                        {daysOfWeek.map((day) => (
                          <button
                            key={day.value}
                            type="button"
                            onClick={() => toggleDayOfWeek(day.value)}
                            disabled={loading}
                            className={`px-3 py-2 rounded-2 border transition-colors ${
                              selectedDaysOfWeek.includes(day.value)
                                ? "bg-[var(--primary0)] text-[var(--primary0-foreground)] border-primary"
                                : "border-border hover:bg-secondary"
                            }`}
                          >
                            {day.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  { scheduleType === "weekly" && errors.selectedDaysOfWeek && (
                    <p className="mt-1 text-sm text-red-500">{errors.selectedDaysOfWeek}</p>
                  )}

                  {scheduleType === "monthly" && (
                    <div>
                      <label className="block mb-2">{t("dialogs.task.daysOfMonth")}</label>
                      <div className="grid grid-cols-7 gap-2">
                        {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                          <button
                            key={day}
                            type="button"
                            onClick={() => toggleDayOfMonth(day)}
                            disabled={loading}
                            className={`px-3 py-2 rounded-2 border transition-colors ${
                              selectedDaysOfMonth.includes(day)
                                ? "bg-[var(--primary0)] text-[var(--primary0-foreground)] border-primary"
                                : "border-border hover:bg-secondary"
                            }`}
                          >
                            {day}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {scheduleType === "monthly" && errors.selectedDaysOfMonth && (
                    <p className="mt-1 text-sm text-red-500">{errors.selectedDaysOfMonth}</p>
                  )}
                </div>
              )}

              {/* Part 4 */}
              {currentStep === 4 && (
                <div className="space-y-5">
                  <div className="rounded-2xl border border-border p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <input
                        id="reminderEnabled"
                        type="checkbox"
                        checked={reminderEnabled}
                        onChange={(e) => setReminderEnabled(e.target.checked)}
                        disabled={loading}
                        className="w-4 h-4"
                      />
                      <label htmlFor="reminderEnabled">
                        {t("dialogs.task.enableReminder")}
                      </label>
                    </div>

                    {reminderEnabled && (
                      <div className="space-y-3 pl-6">
                        <div>
                          <label htmlFor="reminderBefore" className="block mb-2 text-sm">
                            {t("dialogs.task.remindBeforeMinutes")}
                          </label>
                          <input
                            id="reminderBefore"
                            type="number"
                            min="1"
                            value={reminderBeforeMinutes}
                            onChange={(e) =>
                              setReminderBeforeMinutes(parseInt(e.target.value) || 1)
                            }
                            disabled={loading}
                            className="w-full px-4 py-2 bg-input-background border border-border rounded-2 focus:outline-none focus:ring-2 focus:ring-primary"
                          />
                        </div>
                      </div>
                    )}

                    {reminderEnabled &&errors.reminderBeforeMinutes && (
                      <p className="mt-1 text-sm text-red-500">{errors.reminderBeforeMinutes}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Footer Buttons */}
              <div className="flex gap-3 pt-4 border-t border-border">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={loading}
                  className="px-4 py-2 border border-border rounded-2 hover:bg-secondary transition-colors"
                >
                  {t("common.cancel")}
                </button>

                <div className="flex-1 flex justify-end gap-3">
                  {currentStep > 1 && (
                    <button
                      type="button"
                      onClick={handlePrev}
                      disabled={loading}
                      className="px-4 py-2 border border-border rounded-2 hover:bg-secondary transition-colors"
                    >
                      Previous
                    </button>
                  )}

                  {currentStep < 4 ? (
                    <button
                      type="button"
                      onClick={handleNext}
                      disabled={loading}
                      className="px-4 py-2 rounded-2 bg-[var(--primary0)] text-[var(--primary0-foreground)] transition-opacity hover:opacity-90"
                    >
                      Next
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={!isFormChanged || loading}
                      className="px-4 py-2 rounded-2 bg-[var(--primary0)] text-[var(--primary0-foreground)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {loading
                        ? t("common.loading", "Loading...")
                        : initialTask
                        ? t("common.saveChanges")
                        : t("dialogs.task.addButton")}
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}