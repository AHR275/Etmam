import { useContext, useMemo, useState } from "react";
import { Plus } from "lucide-react";
// import { useLocation } from "react-router-dom";

import { TasksContext } from "../dashboard";

import { TaskList } from "../../components/task-list";



function toDateOnlyISO(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function MonthlyTasks() {
//   const location = useLocation();
  const [selectedDate, setSelectedDate] = useState(toDateOnlyISO(new Date()));

  const ctx = useContext(TasksContext);

  const {
    tasks = [],
    openAddTaskDialog,

  } = ctx || {};



  const isMonthlyTask = (task) => task.type === "recurring" && task.recurrence_frequency === "monthly";
  

    const filteredTasks = tasks.filter((task) => {return isMonthlyTask(task)})

    // console.log("filt:=>  " ,filteredTasks);





  return (
    <div className="px-6">
      <div className="max-w-4xl mx-auto">
   
        {/* <DateNavigation selectedDate={selectedDate} onSelectDate={setSelectedDate} /> */}
        
        <div className="space-y-4 mt-4">
          <div className="flex justify-end">
            <button
              onClick={openAddTaskDialog}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-2 hover:opacity-90 transition-opacity"
            >
              <Plus className="w-5 h-5" />
              Add Task
            </button>
          </div>

          <TaskList tasks={filteredTasks} selectedDate={selectedDate}/>
        </div>
      </div>
    </div>
  );
}