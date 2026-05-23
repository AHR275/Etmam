/**
 * ConfirmActionDialog.jsx
 *
 * Plain dialog content — no portal, no scroll lock, no Escape handling.
 * Wrap with <PortalWrapper> to get all of that for free.
 *
 * Usage:
 *   <PortalWrapper isOpen={isOpen} onClose={onClose}>
 *     <ConfirmActionDialog
 *       onClose={onClose}
 *       onConfirm={handleConfirm}
 *       title="Are you sure?"
 *       description="This cannot be undone."
 *       variant="danger"
 *     />
 *   </PortalWrapper>
 */

import { X, AlertTriangle, Trash2, ArrowRightLeft } from "lucide-react";
import { useTranslation } from "react-i18next";

const VARIANT_STYLES = {
  danger: {
    icon: Trash2,
    iconClass: "text-red-500",
    buttonStyle: { backgroundColor: "#ef4444", color: "#ffffff" },
  },
  warning: {
    icon: AlertTriangle,
    iconClass: "text-amber-500",
    buttonStyle: { backgroundColor: "#f59e0b", color: "#ffffff" },
  },
  primary: {
    icon: ArrowRightLeft,
    iconClass: "text-primary",
    buttonStyle: {},
  },
};

export function ConfirmActionDialog({
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel,
  variant = "primary",
  loading = false,
  icon: CustomIcon,
}) {
  
  const { t } = useTranslation();
  const styles = VARIANT_STYLES[variant] || VARIANT_STYLES.primary;
  const Icon = CustomIcon || styles.icon;

  return (
    <div
      className="
        w-full max-w-md
        rounded-2xl border border-border bg-card shadow-lg
        max-h-[calc(100vh-2rem)] overflow-y-auto
        p-4
      "
      style={{
        backgroundColor: "var(--card)",
        border: "1px solid var(--border, rgba(255,255,255,0.12))",
      }}
    >
      {/* Header */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Icon className={`h-5 w-5 shrink-0 ${styles.iconClass}`} />
          <h2 className="truncate text-lg font-semibold">{title}</h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="rounded-2 p-2 transition hover:bg-secondary disabled:opacity-50"
          aria-label={t("common.close", "Close")}
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Description */}
      {description ? (
        <p className="mb-6 text-sm leading-6 text-muted-foreground">
          {description}
        </p>
      ) : null}

      {/* Actions */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="flex-1 rounded-2 border border-border px-4 py-2 transition hover:bg-secondary disabled:opacity-50"
        >
          {cancelLabel || t("common.cancel", "Cancel")}
        </button>

        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className="flex-1 rounded-2 px-4 py-2 font-medium transition-opacity disabled:opacity-50"
          style={styles.buttonStyle}
        >
          {loading ? t("common.loading", "Loading...") : confirmLabel}
        </button>
      </div>
    </div>
  );
}

export default ConfirmActionDialog;