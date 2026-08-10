import { useContext, useState } from "react";
import { TaskCard } from "./task-card";
import { TaskListContext, TasksContext } from "../../contexts/dashboardContexts";
import { ConfirmActionDialog } from "../baseComps/confirm-actions-dialog";

export function TaskList({ tasks = [], selectedDate }) {
  const ctx = useContext(TasksContext);
  const taskHandles = ctx?.categories?.tasks?.handles; 
  const {  openAddDialog , openEditDialog} = taskHandles; 
  const deleteTask = taskHandles?.delete; 





  return (
    <>
      {/* Dialog */}
      

      {/* Content */}
      {tasks.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground bg-card border border-border rounded-lg">
          <p>No tasks in this section yet.</p>
          <button
            onClick={openAddDialog}
            className="mt-4 text-primary hover:underline"
          >
            Add your first task
          </button>
        </div>
      ) : (
        tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            selectedDate={selectedDate}
            onDelete={() =>
              deleteTask(task)
            }
            openEditTaskDialog={openEditDialog}
          />
        ))
      )}
    </>
  );
}
