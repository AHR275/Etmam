import { useState ,useContext} from "react";
// import {  } from "react";
import { ListTodo, Paperclip } from "lucide-react";
import {  TaskListContext } from "../../../contexts/dashboardContexts";
import TaskAttachments from "./taskAttachments";
import SubTasks from "./subTasks";

export default function TaskDetailsPanels({
  task,
  normalizedSelectedDate,

}) {
  const [mobileTab, setMobileTab] = useState("subtasks");
  const taskListContext = useContext(TaskListContext);
  const handleAttachFileToTask = taskListContext?.handleAttachFileToTask;
  const handleDeleteFileFromTask = taskListContext?.handleDeleteFileFromTask;
  

  return (
    <div className="flex flex-col  md:gap-3">
      {/* mobile top switcher */}
      <div className="mb-3 w-fit mx-auto  flex  rounded-2 bg-secondary p-1">
        <button
          type="button"
          onClick={() => setMobileTab("subtasks")}
          className={`flex-1 rounded-2 px-6 py-2 text-sm font-medium transition-colors ${
            mobileTab === "subtasks"
              ? "bg-[var(--primary0)] text-[var(--primary0-foreground)]"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <span className="flex items-center justify-center gap-2">
            <ListTodo className="h-4 w-4" />
          
          </span>
        </button>

        <button
          type="button"
          onClick={() => setMobileTab("attachments")}
          className={`flex-1 rounded-2 px-6 py-2 text-sm font-medium transition-colors ${
            mobileTab === "attachments"
              ? "bg-[var(--primary0)] text-[var(--primary0-foreground)]"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <span className="flex items-center justify-center gap-2">
            <Paperclip className="h-4 w-4" />
           
          </span>
        </button>
      </div>

      {/* subtasks card */}
      <div
        className={`min-w-0 flex-1 ${
          mobileTab === "subtasks" ? "block" : "hidden"
        } `}
      >
        
          <SubTasks
            subTasks={task.subTasks}
            selectedDate={normalizedSelectedDate}
            task_id={task.id}
          />
    
      </div>

      {/* attachments card */}
      <div
        className={`min-w-0 flex-1 ${
          mobileTab === "attachments" ? "block" : "hidden"
        } `}
      >
      
          <TaskAttachments
            attachments={task.attachments || []}
            handleAttachFileToTask={handleAttachFileToTask}
            onRemoveFile={handleDeleteFileFromTask}
            taskId={task.id}
          />
       
      </div>
    </div>
  );
}
