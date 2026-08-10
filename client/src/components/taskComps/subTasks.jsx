import { useContext, useState } from "react";
import {  TaskListContext, TasksContext } from "../../contexts/dashboardContexts";
import { Circle, CheckCircle2, Edit,Plus ,Trash2, Edit2 ,XCircle  } from "lucide-react";
import Dashboard from "../../pages/dashboard";




export default function SubTasks({subTasks,selectedDate,task_id}){
  const subTaskHandles = useContext(TasksContext).categories?.tasks?.subTasks?.handles; 
    // const {toggleSubComplete:toggleComplete ,handleAddSubTask: add ,
    //    }=subTaskHandles;
      const toggleSubComplete = subTaskHandles.toggleComplete;
      const handleAddSubTask = subTaskHandles.add ; 
      const handleDeleteSubTask= subTaskHandles.delete; 
      const handleEditSubTask = subTaskHandles.edit; 

    const [title,setTitle]=useState('');
    // const [description,setDescription]=useState('');
    const [editingSubTask, setEditingSubTask] = useState(false);
    const [id,setId]=useState(null);

    const onEditSubTask=(subTask)=>{
      setTitle(subTask.title);
      // setDescription(subTask.description);
      setId(subTask.id)
      setEditingSubTask(true)


    }

    const cancelEditSubTask=()=>{
      setTitle('');
      // setDescription('');
      setId(null)
      setEditingSubTask(false)
    }

    
    return (  <div className="mb-4 border-y-1 border-border py-3">

        { subTasks?.length>0 ?


<ul className="list-group list-group-flush mb-2 h-[155px] overflow-y-auto">
                { subTasks.map((subTask)=>{
                    const isCompleted = subTask.completedDates.some((c) => {
                        const day = new Date(c.completed_on).toISOString().split("T")[0];
                        return day === selectedDate;
                    });
                    return (<li className="  flex flex-row justify-between bg-transparent" key={subTask.id}>
                        <div      className={`  flex flex-row gap-2 ${isCompleted ? "opacity-60" : ""} `} 
                        >
                          <div className=" ">

                            <button
                                onClick={() => toggleSubComplete(subTask.id,subTask.completedDates,selectedDate)}
                                className="my-auto h-fit text-muted-foreground hover:text-primary transition-colors "
                                aria-label={isCompleted ? "Mark as incomplete" : "Mark as complete"}
                                >
                                {isCompleted ? (
                                    <CheckCircle2 className="w-4 h-4 my-auto  text-primary" />
                                ) : (
                                    <Circle className="w-4 h-4 my-auto text-forground" />
                                )}
                            </button>
                          </div>
                            <div className="">

                            <p className={`  inline my-auto text-foreground ${isCompleted ? "opacity-60 line-through" : "" }`}>{subTask.title}</p>
                            {/* <p className="pl-2 inline my-auto text-muted-foreground">{subTask.description} </p> */}
                            </div>
                        </div>
                        <div className="flex flex-row ">
                            <button
                              // onClick={() => {console.log(" task id : ", subTask ," : ", subTask.id);openEditTaskDialog(task)}}
                              onClick={()=>{onEditSubTask(subTask)}}
                              className="p-2 text-muted-foreground hover:text-primary hover:bg-secondary rounded-2 transition-colors"
                              aria-label="Edit task"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={()=>handleDeleteSubTask(subTask)}
                              className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-2 transition-colors" 
                            >
                              <Trash2 className="h-4 w-4"/>
                            </button>
                        </div>
                    </li>)
                })} 

            </ul>
            
            :
            <p className="text-muted-foreground py-3 h-[155px] ">

              No sub tasks yet
            </p>
        }

<form 
  onSubmit={(e)=>{
    e.preventDefault();
    editingSubTask===false
      ? handleAddSubTask({title,task_id})
      : handleEditSubTask({id,title,task_id});
    cancelEditSubTask();
  }}
>
  <div className="form-group flex flex-col  gap-2 md:gap-4 ">
    {/* inputs stack on mobile, row on md+ */}
    <div className="flex flex-col md:flex-row gap-2">
      <input
        required
        type="text"
        className="w-full text-muted-foreground  px-2 py-1  border-b-2  dark:border-primary  focus:outline-none focus:border-b-3 focus:border-primary"
        placeholder="Title ... "
        value={title}
        onChange={(event)=>setTitle(event.target.value)}
      />

    </div>

    {editingSubTask===true ? (
      <div className="flex flex-row md:flex-row gap-2 w-full">
        <button
          type="submit"
          className="flex flex-row justify-center w-full  items-center gap-1 text-xs px-2 py-2 bg-[var(--primary0)] text-[var(--primary0-foreground)] rounded-2 hover:opacity-90 transition-opacity"
        >
          <Edit className="w-4 h-4" />
          <p className="py-auto text-sm my-auto">Edit Task</p>
        </button>

        <button
          type="button"
          onClick={cancelEditSubTask}
          className="flex flex-row justify-center w-full items-center gap-1 text-xs px-2 py-2 bg-[var(--primary0)] text-[var(--primary0-foreground)] rounded-2 hover:opacity-90 transition-opacity"
        >
          <XCircle className="w-4 h-4" />
          <p className="py-auto text-sm my-auto">Cancel</p>
        </button>
      </div>
    ) : (
      <button
        type="submit"
        className="flex flex-row justify-center w-[80%] mx-auto   items-center gap-1 text-xs px-2 py-2 bg-[var(--primary0)] text-[var(--primary0-foreground)] rounded-2 hover:opacity-90 transition-opacity"
      >
        <Plus className="w-4 h-4" />
        <p className="py-auto text-sm my-auto">Add Task</p>
      </button>
    )}
  </div>
</form>



        </div>)
}
