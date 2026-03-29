import { useContext, useMemo, useState } from "react";
import { Plus } from "lucide-react";
// import { useLocation } from "react-router-dom";

// import { TasksContext } from "../dashboard";
import { TasksContext } from "../../contexts/dashboardContexts";


import { TaskList } from "../../components/taskComps/task-list";
// import { AddActions } from "../../components/addActions";
import { AddActions } from "../../components/baseComps/addActions";




function toDateOnlyISO(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function WeeklyTasks() {
//   const location = useLocation();
  const [selectedDate, setSelectedDate] = useState(toDateOnlyISO(new Date()));

  const ctx = useContext(TasksContext);

  const {
    tasks = [],
    openAddTaskDialog,
    deleteTask

  } = ctx || {};



  const isWeeklyTask = (task) => task.type === "recurring" && task.recurrence_frequency === "weekly";
  

    const filteredTasks = tasks.filter((task) => {return isWeeklyTask(task)})

    console.log("filt:=>  " ,filteredTasks);





  return (
    <div className="px-6">
      <div className="max-w-4xl mx-auto">
   
        {/* <DateNavigation selectedDate={selectedDate} onSelectDate={setSelectedDate} /> */}
        
        <div className="space-y-4 mt-4">
          <AddActions/>

          <TaskList tasks={filteredTasks} selectedDate={selectedDate} deleteTask={deleteTask}/>
        </div>
      </div>
    </div>
  );
}