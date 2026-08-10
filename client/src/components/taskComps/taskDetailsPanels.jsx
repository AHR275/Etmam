import { useState, useContext } from "react";
import { ListTodo, Paperclip, Users } from "lucide-react";
import { TaskListContext } from "../../contexts/dashboardContexts";
import TaskAttachments from "./taskAttachments";
import TaskAssignments from "./taskAssignments";
import SubTasks from "./subTasks";

export default function TaskDetailsPanels({
  task,
  normalizedSelectedDate,
}) {
  console.log("scope : " , task)
  const hasAssignment =
    task?.scope?.type === "team";


  const [mobileTab, setMobileTab] =
    useState("subtasks");


  const taskListContext =
    useContext(TaskListContext);


  const handleAttachFileToTask =
    taskListContext?.handleAttachFileToTask;


  const handleDeleteFileFromTask =
    taskListContext?.handleDeleteFileFromTask;



  return (
    <div className="flex flex-col md:gap-3">


      <div className="
        mb-3
        w-fit
        mx-auto
        flex
        rounded-2
        bg-secondary
        p-1
      ">


        <button
          type="button"
          onClick={() => setMobileTab("subtasks")}
          className={`rounded-2 px-6 py-2 text-sm font-medium transition-colors ${
            mobileTab === "subtasks"
              ? "bg-[var(--primary0)] text-[var(--primary0-foreground)]"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <ListTodo className="h-4 w-4" />
        </button>




        <button
          type="button"
          onClick={() => setMobileTab("attachments")}
          className={`rounded-2 px-6 py-2 text-sm font-medium transition-colors ${
            mobileTab === "attachments"
              ? "bg-[var(--primary0)] text-[var(--primary0-foreground)]"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Paperclip className="h-4 w-4" />
        </button>





        {
          hasAssignment && (

            <button
              type="button"
              onClick={() => setMobileTab("assignments")}
              className={`rounded-2 px-6 py-2 text-sm font-medium transition-colors ${
                mobileTab === "assignments"
                  ? "bg-[var(--primary0)] text-[var(--primary0-foreground)]"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Users className="h-4 w-4" />
            </button>

          )
        }


      </div>





      <div
        className={`min-w-0 flex-1 ${
          mobileTab === "subtasks"
            ? "block"
            : "hidden"
        }`}
      >

        <SubTasks
          subTasks={task.subTasks}
          selectedDate={normalizedSelectedDate}
          task_id={task.id}
        />

      </div>






      <div
        className={`min-w-0 flex-1 ${
          mobileTab === "attachments"
            ? "block"
            : "hidden"
        }`}
      >

        <TaskAttachments
          attachments={task.attachments || []}
          handleAttachFileToTask={handleAttachFileToTask}
          onRemoveFile={handleDeleteFileFromTask}
          taskId={task.id}
        />

      </div>







      {
        hasAssignment && (

          <div
            className={`min-w-0 flex-1 ${
              mobileTab === "assignments"
                ? "block"
                : "hidden"
            }`}
          >

            <TaskAssignments
              scope={task.scope}
            />

          </div>

        )
      }


    </div>
  );
}