import { ChevronDown, ChevronRight, Edit2, Plus, Trash2 } from "lucide-react";
import { useContext } from "react";

function hexToRgba(hex, alpha = 1) {
  if (!hex) return `rgba(59, 130, 246, ${alpha})`;

  let clean = hex.replace("#", "").trim();

  if (clean.length === 3) {
    clean = clean.split("").map((c) => c + c).join("");
  }

  if (clean.length !== 6) {
    return `rgba(59, 130, 246, ${alpha})`;
  }

  const num = parseInt(clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default function GroupBoardCard({
  group,
  title,
  count,
  color = "#3b82f6",
  children,
  collapsed = false,
  onToggleCollapse,
  onAdd,
  onEdit,
  onDelete,
  addLabel = "New item",
  deleteLabel = "Delete",
}) {
  const bgLight = hexToRgba(color, 0.12);
  const borderColor = hexToRgba(color, 0.25);
  const headerBg = hexToRgba(color, 0.22);
  

  return (
    <div
      className="rounded-2xl overflow-hidden  shadow-sm"
      style={{
        backgroundColor: bgLight,
        borderColor,
      }}
    >
      <div
        className="w-full px-4 py-4"
        style={{
          backgroundColor: headerBg,
          borderBottom: `1px solid ${borderColor}`,
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onToggleCollapse}
              className="min-w-0 text-left"
            >
              <h3
                className={`text-lg font-medium ${
                  collapsed ? "truncate" : "text-clip"
                }`}
              >
                {title}
              </h3>
            </button>

            {typeof count === "number" && (
              <span
                className="text-xs font-semibold px-2.5 py-1 rounded-full text-white"
                style={{ backgroundColor: color }}
              >
                {count}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {typeof onEdit === "function" && (
              <button
                type="button"
                onClick={onEdit}
                className="p-2 text-muted-foreground hover:text-primary hover:bg-secondary rounded-2 transition-colors"
                aria-label={`Edit ${title}`}
              >
                <Edit2 className="w-4 h-4" />
              </button>
            )}

            {typeof onDelete === "function" && (
              <button
                type="button"
                onClick={()=>onDelete(group)}
                className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-2 transition-colors"
                aria-label={`Delete ${title}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={onToggleCollapse}
              className="p-2 text-white hover:bg-white/10 rounded-2 transition-colors"
              aria-label={collapsed ? `Expand ${title}` : `Collapse ${title}`}
            >
              {collapsed ? <ChevronRight size={20} /> : <ChevronDown size={20} />}
            </button>
          </div>
        </div>
      </div>

      {!collapsed && <div className="px-1 py-3 space-y-3">{children}</div>}

      {!collapsed && typeof onAdd === "function" && (
        <div
          className="px-4 py-3 flex justify-between items-center"
          style={{ borderTop: `1px solid ${borderColor}` }}
        >
          <button
            type="button"
            onClick={onAdd}
            className="text-sm font-medium flex items-center gap-2 text-foreground hover:opacity-80 transition"
          >
            {addLabel}
          </button>

          <Plus size={16} className="opacity-80" />
        </div>
      )}
    </div>
  );
}
