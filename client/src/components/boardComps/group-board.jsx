import { useContext, useState } from "react";
import GroupBoardCard from "./group-board-card";
import { GroupBoardContext } from "../../contexts/dashboardContexts";
import { Outlet } from "react-router-dom";

export default function GroupBoard({
  groups = [],
  className = "",
  renderItems,
  onAddGroupItem,
  onEditGroup,
  onDeleteGroup,  // This should now trigger the parent's confirm dialog
  addLabel = "New item",
  deleteLabel = "Delete",
  deleteTitle = "Delete category",
  deleteDescription,
}) {
  const [collapsedMap, setCollapsedMap] = useState({});
  
  // Remove local delete state - we'll use parent's dialog
  // const [deleteState, setDeleteState] = useState({...});
  // const [deleteLoading, setDeleteLoading] = useState(false);

  const toggleCollapse = (groupId) => {
    setCollapsedMap((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  // Remove local dialog handlers - parent will handle
  // const handleAskDelete = ...
  // const handleCloseDelete = ...
  // const handleConfirmDelete = ...

  return (
    <>
      <Outlet />
      
      {/* Remove local ConfirmActionDialog - using parent's instead */}
      
      <div
        className={`
          grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4
          items-start
          ${className}
        `}
      >
        {groups.map((group) => {
          const collapsed = !!collapsedMap[String(group.id)];

          return (
            <GroupBoardCard
              key={group.id}
              id={group.id}
              title={group.title}
              count={group.tasks?.length || 0}
              color={group.color}
              collapsed={collapsed}
              onToggleCollapse={() => toggleCollapse(String(group.id))}
              onAdd={
                typeof onAddGroupItem === "function"
                  ? () => onAddGroupItem(group)
                  : undefined
              }
              onEdit={
                typeof onEditGroup === "function"
                  ? () => onEditGroup(group)
                  : undefined
              }
              onDelete={
                typeof onDeleteGroup === "function"
                  ? () => onDeleteGroup(group)  // Direct call - parent will show dialog
                  : undefined
              }
              addLabel={addLabel}
              deleteLabel={deleteLabel}
            >
              {typeof renderItems === "function" ? renderItems(group) : null}
            </GroupBoardCard>
          );
        })}
      </div>
    </>
  );
}