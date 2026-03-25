import { ChevronDown, ChevronRight, Plus, Trash2 } from "lucide-react";
import { ConfirmActionDialog } from "../baseComps/confirm-actions-dialog";
// import { useS } from "react-router-dom";
import { useState } from "react";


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
  id,
  title,
  count,
  color = "#3b82f6",
  children,
  collapsed = false,
  onToggleCollapse,
  onAdd,
  onDelete,
  addLabel = "New item",
  deleteLabel = "Delete",
}) {
  const bgLight = hexToRgba(color, 0.12);
  const borderColor = hexToRgba(color, 0.25);
  const headerBg = hexToRgba(color, 0.22);
  const dangerBg = "rgba(239, 68, 68, 0.12)";
  const dangerBorder = "rgba(239, 68, 68, 0.35)";
  const dangerHover = "rgba(239, 68, 68, 0.18)";
    const [deleteState, setDeleteState] = useState({
    open: false,
    item: {id,title},
  });

  return (
    <>

    
    <div
      className="rounded-3xl overflow-hidden border shadow-sm"
      style={{
        backgroundColor: bgLight,
        borderColor,
      }}
    >
      <button
        type="button"
        onClick={onToggleCollapse}
        className="w-full text-left px-4 py-4"
        style={{
          backgroundColor: headerBg,
          borderBottom: `1px solid ${borderColor}`,
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
              <h3
                className={`text-lg font-medium  ${
                  collapsed ? "truncate" : "text-clip"
                }`}
              >
                {title}
              </h3>

            {typeof count === "number" && (
              <span
                className="text-xs font-semibold px-2.5 py-1 rounded-full text-white"
                style={{ backgroundColor: color }}
              >
                {count}
              </span>
            )}
          </div>

          <div className="text-white">
            {collapsed ? <ChevronRight size={20} /> : <ChevronDown size={20} />}
          </div>
        </div>
      </button>

      {!collapsed && (
        <div className="px-1 py-3 space-y-3">
          {children}
        </div>
      )}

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

      {!collapsed && typeof onDelete === "function" && (
        <div
          className="px-4 py-3"
          style={{ borderTop: `1px solid ${dangerBorder}` }}
        >
          <button
            type="button"
            onClick={onDelete}
            className="w-full rounded-2xl px-3 py-2.5 flex items-center justify-center gap-2 text-sm font-medium transition"
            style={{
              backgroundColor: dangerBg,
              border: `1px solid ${dangerBorder}`,
              color: "#f87171",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = dangerHover;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = dangerBg;
            }}
          >
            <Trash2 size={16} />
            {deleteLabel}
          </button>
        </div>
      )}


    </div>

    </>
  );
}