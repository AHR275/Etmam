import { useContext, useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useLocation ,useNavigate } from "react-router-dom";
import { useSearchParams ,useParams } from "react-router-dom";
// import { TasksContext } from "../dashboard";
import { TaskListContext, TasksContext, createTaskListContextValue } from "../../../contexts/dashboardContexts";


import { TaskList } from "../../components/taskComps/task-list";
import { AddActions } from "../../components/baseComps/addActions";



function toDateOnlyISO(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function CategoryTasks() {
  const location = useLocation();
  const navigate = useNavigate();
  // const [searchParams, setSearchParams] = useSearchParams();
  const [selectedDate, setSelectedDate] = useState(toDateOnlyISO(new Date()));
  
  const ctx = useContext(TasksContext);
 
  const tasks = ctx?.categories?.tasks?.values?.items || [];
  const categories = ctx?.categories?.values?.items || [];
  const isUser = ctx?.app?.isUser;
  const taskListCtx = useMemo(() => createTaskListContextValue(ctx), [ctx]);




    const isInCategory = (task, categoryId) => task.category_id === categoryId;
      const [searchParams] = useSearchParams();
  const categoryId = searchParams.get("id");
    
    console.log("id : " , categoryId)
  

    const filteredTasks = tasks.filter((task) => {return isInCategory(task,categoryId)})
    console.log(
      "tasks : ", tasks , 
      "\nfilterd tasks: ", filteredTasks ,
      "\n categories : " , categories
    )
   const category = categories.find((c) => c.id === categoryId);
   console.log(category);
  const categoryName = category?.name ?? "Not Found";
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
