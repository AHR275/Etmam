import { useContext, useMemo, useState } from "react";
import { Plus } from "lucide-react";
// import { useLocation } from "react-router-dom";

// import { TasksContext } from "../dashboard";
import { TaskListContext, TasksContext, createTaskListContextValue } from "../../../contexts/dashboardContexts";


import { TaskList } from "../../components/taskComps/task-list";
// import { AddActions } from "../../components/addActions";
import { AddActions } from "../../components/baseComps/addActions";




function toDateOnlyISO(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function MonthlyTasks() {
//   const location = useLocation();
  const [selectedDate, setSelectedDate] = useState(toDateOnlyISO(new Date()));

  const ctx = useContext(TasksContext);

  const tasks = ctx?.categories?.tasks?.values?.items || [];
  const taskListCtx = useMemo(() => createTaskListContextValue(ctx), [ctx]);



  const isMonthlyTask = (task) => task.type === "recurring" && task.recurrence_frequency === "monthly";
  

    const filteredTasks = tasks.filter((task) => {return isMonthlyTask(task)})

    // console.log("filt:=>  " ,filteredTasks);





  return (
    <div className="px-6">
      <div className="max-w-4xl mx-auto">
   
        {/* <DateNavigation selectedDate={selectedDate} onSelectDate={setSelectedDate} /> */}
        
        <div className="space-y-4 mt-4">
          <div className="flex justify-end">
          <AddActions/>
          </div>

          <TaskListContext.Provider value={taskListCtx}>
            <TaskList tasks={filteredTasks} selectedDate={selectedDate} />
          </TaskListContext.Provider>
        </div>
      </div>
    </div>
  );
}
