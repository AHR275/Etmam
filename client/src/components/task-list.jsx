import { Plus } from "lucide-react";
import { TaskCard } from "./task-card";
import { DateNavigation } from "./date-navigation";
// import ev from "./evaluationTracker";
import EvaluationTracker from "../pages/pages/evaluationTrackerPage";
import { useContext, useMemo } from "react";
import { TasksContext } from "../pages/dashboard";
import { SidebarContext } from "../pages/dashboard";


/**
 * IMPORTANT RULES:
 * - recurrence_start_date / recurrence_end_date are DATE strings: "YYYY-MM-DD" (no timezone)
 * - selectedDate is also "YYYY-MM-DD"
 * - For due_at (TIMESTAMPTZ), convert to a DATE in user's tz only when needed.
 */




export function TaskList({tasks,selectedDate}) {
  const {    openAddTaskDialog } = useContext(TasksContext) ; 


  return (
    
        
          <>

              {tasks.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground bg-card border border-border rounded-lg">
                  <p>No tasks in this section yet.</p>
                  <button onClick={openAddTaskDialog} className="mt-4 text-primary hover:underline">
                    Add your first task
                  </button>
                </div>
              ) : (
              tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                selectedDate={selectedDate}
          
              />)
              ))}
          
          </>
        
   
  );
}
