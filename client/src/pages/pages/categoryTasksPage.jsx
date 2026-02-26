import { useContext, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useLocation } from "react-router-dom";

import { TasksContext } from "../dashboard";

import { TaskList } from "../../components/task-list";



function toDateOnlyISO(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function CategoryTasks() {
  const location = useLocation();
  const [selectedDate, setSelectedDate] = useState(toDateOnlyISO(new Date()));

  const ctx = useContext(TasksContext);

  const {
    tasks = [],
    openAddTaskDialog,
    categories 

  } = ctx || {};


    const isInCategory = (task, categoryId) => task.category_id === categoryId;
    const pathname = location.pathname; 
    const categoryId = pathname.split("/").filter(Boolean).pop();
  

    const filteredTasks = tasks.filter((task) => {return isInCategory(task,categoryId)})
    const categoryName = (categories.filter((category)=>{return category.id===categoryId}))[0].name; 
    // console.log("filt:=>  " ,filteredTasks);





  return (
    <div className="px-6">
      <div className="max-w-4xl mx-auto">
   
        {/* <DateNavigation selectedDate={selectedDate} onSelectDate={setSelectedDate} /> */}
        
        <div className="space-y-4 mt-4">
          <div className="flex justify-between">
            <h3>
              {categoryName}
            </h3>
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