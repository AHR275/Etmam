import { createContext } from "react";

export const SidebarContext = createContext(null);
export const TasksContext = createContext(null);
export const GroupBoardContext = createContext(null);
export const PlanPageContext = createContext(null);
export const TaskListContext = createContext(null);

export function createTaskListContextValue(contextValue) {
  const categoriesBranch = contextValue?.categories || {};
  const tasksBranch = categoriesBranch?.tasks || {};
  const subTasksBranch = tasksBranch?.subTasks || {};

  return {
    user: contextValue?.app?.user,
    isUser: contextValue?.app?.isUser,
    userTimeZone: contextValue?.app?.userTimeZone,
    toYMDInTZ: contextValue?.app?.toYMDInTZ,
    categories: categoriesBranch?.values?.items || [],
    setCategories: categoriesBranch?.values?.setItems,
    tasks: tasksBranch?.values?.items || [],
    setTasks: tasksBranch?.values?.setItems,
    openAddTaskDialog: tasksBranch?.handles?.openAddDialog,
    openEditTaskDialog: tasksBranch?.handles?.openEditDialog,
    openAddCategoryDialog: categoriesBranch?.handles?.openAddDialog,
    onEditCategory: categoriesBranch?.handles?.openEditDialog,
    handleDeleteCategory: categoriesBranch?.handles?.delete,
    deleteTask: tasksBranch?.handles?.delete,
    toggleComplete: tasksBranch?.handles?.toggleComplete,
    toggleSubComplete: subTasksBranch?.handles?.toggleComplete,
    handleAddSubTask: subTasksBranch?.handles?.add,
    handleEditSubTask: subTasksBranch?.handles?.edit,
    handleDeleteSubTask: subTasksBranch?.handles?.delete,
    handleAttachFileToTask: tasksBranch?.handles?.attachments?.attachFile,
    handleDeleteFileFromTask: tasksBranch?.handles?.attachments?.deleteFile,
    updateTaskStatus: tasksBranch?.handles?.updateStatus,
    refreshTasks: tasksBranch?.handles?.refresh,
    refreshCategories: categoriesBranch?.handles?.refresh,
    notify: contextValue?.app?.notify,
  };
}
