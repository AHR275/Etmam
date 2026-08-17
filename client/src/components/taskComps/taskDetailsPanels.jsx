import { useState, useContext } from "react";
import { ListTodo, Paperclip, Users, FileClock } from "lucide-react";

import { TaskListContext } from "../../contexts/dashboardContexts";
import { StatusHistoryPanel } from "./taskStatus/status-history-panel";
import TaskAttachments from "./taskAttachments";
import TaskAssignments from "./taskAssignments";
import SubTasks from "./subTasks";


function TabButton({
  active,
  onClick,
  icon: Icon
}) {

  return (

    <button
      type="button"
      onClick={onClick}

      className={`
        flex-1
        min-w-0
        flex
        items-center
        justify-center

        rounded-2

        px-2
        sm:px-3
        py-2

        text-sm
        font-medium

        transition-colors

        ${
          active
          ?
          "bg-[var(--primary0)] text-[var(--primary0-foreground)]"
          :
          "text-muted-foreground hover:text-foreground"
        }
      `}
    >

      <Icon
        className="
          h-4
          w-4
        "
      />

    </button>

  );

}





export default function TaskDetailsPanels({
  task,
  normalizedSelectedDate,
}) {


  const hasAssignment =
    task?.scope?.type === "team";


  const [mobileTab,setMobileTab] =
    useState("subtasks");



  const taskListContext =
    useContext(TaskListContext);


  const handleAttachFileToTask =
    taskListContext?.handleAttachFileToTask;


  const handleDeleteFileFromTask =
    taskListContext?.handleDeleteFileFromTask;



  const tabs = [

    {
      id:"subtasks",
      icon:ListTodo
    },


    {
      id:"attachments",
      icon:Paperclip
    },


    {
      id:"status",
      icon:FileClock
    }

  ];



  if(hasAssignment){

    tabs.push({
      id:"assignments",
      icon:Users
    });

  }





  return (

    <div
      className="
        flex
        flex-col
        md:gap-3
      "
    >


      <div
        className="
          mb-3
          w-full
          max-w-sm
          mx-auto

          flex
          gap-1

          rounded-2
          bg-secondary
          p-1
        "
      >

        {
          tabs.map(tab=>(

            <TabButton

              key={tab.id}

              active={
                mobileTab === tab.id
              }

              onClick={()=>
                setMobileTab(tab.id)
              }

              icon={tab.icon}

            />

          ))
        }


      </div>





      <div
        className={`
          ${mobileTab==="subtasks"
            ?"block"
            :"hidden"
          }
        `}
      >

        <SubTasks
          subTasks={task.subTasks}
          selectedDate={normalizedSelectedDate}
          task_id={task.id}
        />

      </div>





      <div
        className={`
          ${mobileTab==="attachments"
            ?"block"
            :"hidden"
          }
        `}
      >

        <TaskAttachments
          attachments={task.attachments || []}
          handleAttachFileToTask={handleAttachFileToTask}
          onRemoveFile={handleDeleteFileFromTask}
          taskId={task.id}
        />

      </div>





      <div
        className={`
          ${mobileTab==="status"
            ?"block"
            :"hidden"
          }
        `}
      >

        <StatusHistoryPanel
          history={task?.statusHistory}
        />

      </div>





      {
        hasAssignment &&

        <div
          className={`
            ${mobileTab==="assignments"
              ?"block"
              :"hidden"
            }
          `}
        >

          <TaskAssignments
            scope={task.scope}
            taskId={task.id}
          />

        </div>

      }


    </div>

  );

}