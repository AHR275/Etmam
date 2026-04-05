import { useContext, useState } from "react";
import GroupBoardCard from "./group-board-card";
import { ConfirmActionDialog } from "../baseComps/confirm-actions-dialog";
import { GroupBoardContext } from "../../contexts/dashboardContexts";
import { Outlet } from "react-router-dom";

export default function GroupBoard({
  groups = [],
  className = "",
  renderItems,
  onAddGroupItem,
  onEditGroup,
  onDeleteGroup,
  addLabel = "New item",
  deleteLabel = "Delete",
  deleteTitle = "Delete category",
  deleteDescription,
 
}) {
  const [collapsedMap, setCollapsedMap] = useState({});
  const [deleteState, setDeleteState] = useState({
    open: false,
    item: null,
  });
  const [deleteLoading, setDeleteLoading] = useState(false);

  

  

  

  const toggleCollapse = (groupId) => {
    setCollapsedMap((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  const handleAskDelete = (group) => {
    setDeleteState({
      open: true,
      item: group,
    });
  };

  const handleCloseDelete = () => {
    setDeleteState({
      open: false,
      item: null,
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteState.item || typeof onDeleteGroup !== "function") return;
    try {
      setDeleteLoading(true);
      await onDeleteGroup(deleteState.item);
      handleCloseDelete();
    } finally {
      setDeleteLoading(false);
    }
  };

  const descriptionText =
    typeof deleteDescription === "function"
      ? deleteDescription(deleteState.item)
      : deleteDescription ||
        `Are you sure you want to delete "${deleteState.item?.title}" category? This action cannot be undone.`;

  return (
    <>
    
      <Outlet/>
    
      <ConfirmActionDialog
        isOpen={deleteState.open}
        onClose={handleCloseDelete}
        onConfirm={handleConfirmDelete}
        title={deleteTitle}
        description={descriptionText}
        confirmLabel={deleteLabel}
        variant="danger"
        loading={deleteLoading}
      />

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
                  ? () => handleAskDelete(group)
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
