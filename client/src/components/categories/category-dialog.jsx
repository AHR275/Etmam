import { useState, useEffect } from "react";

import { X } from "lucide-react";
import { useTranslation } from "react-i18next";

// import  { Category } from '../App';
const presetColors = [
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#eab308",
  "#84cc16",
  "#22c55e",
  "#10b981",
  "#14b8a6",
  "#06b6d4",
  "#0ea5e9",
  "#3b82f6",
  "#6366f1",
  "#8b5cf6",
  "#a855f7",
  "#d946ef",
  "#ec4899",
  "#f43f5e",
];

export function CategoryDialog({
  isOpen,
  onClose,
  initialCategory,
  user_id,
  handleAddCategory,
  handleEditCategory,
  loading = false,
}) {
  const { t } = useTranslation();

  const [name, setName] = useState("");
  const [color, setColor] = useState("#8b5cf6");
  const [formSnapshot, setFormSnapshot] = useState({
    name: "",
    color: "#8b5cf6",
  });
  const [isFormChanged, setIsFormChanged] = useState(false);

  useEffect(() => {
    const nextSnapshot = initialCategory
      ? {
          name: initialCategory.title || initialCategory.name || "",
          color: initialCategory.color || "#8b5cf6",
        }
      : {
          name: "",
          color: "#8b5cf6",
        };

    setName(nextSnapshot.name);
    setColor(nextSnapshot.color);
    setFormSnapshot(nextSnapshot);
  }, [initialCategory, isOpen]);

  useEffect(() => {
    const hasChanges =
      formSnapshot.name !== name || formSnapshot.color !== color;
    setIsFormChanged(hasChanges);
  }, [name, color, formSnapshot]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim() || !isFormChanged || loading) return;

    try {
      if (!initialCategory) {
        await handleAddCategory(name.trim(), color, user_id);
      } else {
        await handleEditCategory(initialCategory, name.trim(), color);
      }
    } catch (err) {
      console.error("Fetch failed:", err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={!loading ? onClose : undefined}
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-lg">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold">
            {initialCategory ? t("dialogs.category.editTitle") : t("dialogs.category.addTitle")}
          </h2>
          <button
            onClick={onClose}
            disabled={loading}
            className="rounded-2 p-2 transition-colors hover:bg-secondary"
            aria-label={t("common.close")}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="category-name" className="mb-2 block">
              {t("dialogs.category.nameLabel")}
            </label>
            <input
              id="category-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={loading}
              className="w-full rounded-2 border border-border bg-input-background px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder={t("dialogs.category.namePlaceholder")}
              required
            />
          </div>

          <div>
            <label htmlFor="category-color-input" className="form-label">
              {t("dialogs.category.colorPickerLabel")}
            </label>
            <input
              type="color"
              className="form-control form-control-color"
              id="category-color-input"
              value={color}
              title={t("dialogs.category.colorPickerTitle")}
              disabled={loading}
              onChange={(e) => {
                setColor(e.target.value);
              }}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 rounded-2 border border-border px-4 py-2 transition-colors hover:bg-secondary"
            >
              {t("common.cancel")}
            </button>
            <button
              type="submit"
              className="flex-1 rounded-2 bg-[var(--primary0)] px-4 py-2 text-[var(--primary0-foreground)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={!isFormChanged || loading}
            >
              {loading
                ? t("common.loading", "Loading...")
                : initialCategory
                  ? t("common.saveChanges")
                  : t("dialogs.category.addButton")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
