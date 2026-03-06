import { useContext, useState } from "react";
import { TasksContext } from "../contexts/dashboardContexts";
import { Circle, CheckCircle2, Edit,Plus ,Trash2, Edit2 ,XCircle  } from "lucide-react";




export default function SubTasks({subTasks,selectedDate,task_id}){
    const {toggleSubComplete ,handleAddSubTask,
      handleDeleteSubTask ,handleEditSubTask }=useContext(TasksContext)

    const [title,setTitle]=useState('');
    const [description,setDescription]=useState('');
    const [editingSubTask, setEditingSubTask] = useState(false);
    const [id,setId]=useState(null);

    const onEditSubTask=(subTask)=>{
      setTitle(subTask.title);
      setDescription(subTask.description);
      setId(subTask.id)
      setEditingSubTask(true)


    }

    const cancelEditSubTask=()=>{
      setTitle('');
      setDescription('');
      setId(null)
      setEditingSubTask(false)
    }

    
    return (  <div className="mb-4 border-y-1 border-border py-2">

        { subTasks.length>0 ?


<ul className="list-group list-group-flush mb-1">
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
                            <p className="pl-2 inline my-auto text-muted-foreground">{subTask.description} </p>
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
                null
        }

<form 
  onSubmit={(e)=>{
    e.preventDefault();
    editingSubTask===false
      ? handleAddSubTask({title,description,task_id})
      : handleEditSubTask({id,title,description});
    cancelEditSubTask();
  }}
>
  <div className="form-group flex flex-col md:flex-row  gap-2 md:gap-4 ">
    {/* inputs stack on mobile, row on md+ */}
    <div className="flex flex-col md:flex-row gap-2">
      <input
        required
        type="text"
        className="w-full text-muted-foreground md:w-[30%] px-2 py-1  border-b-2  dark:border-primary  focus:outline-none focus:border-b-3 focus:border-primary"
        placeholder="Title ... "
        value={title}
        onChange={(event)=>setTitle(event.target.value)}
      />
      <input
        required
        type="text"
        className="w-full text-muted-foreground md:w-[70%] px-2 py-1  border-b-2  dark:border-primary  focus:outline-none focus:border-b-3 focus:border-primary"
        placeholder="Description ..."
        value={description}
        onChange={(event)=>setDescription(event.target.value)}
      />
    </div>

    {editingSubTask===true ? (
      <div className="flex flex-row md:flex-row gap-2">
        <button
          type="submit"
          className="flex flex-row justify-center w-[104px] items-center gap-1 text-xs px-2 py-2 bg-[var(--primary0)] text-[var(--primary0-foreground)] rounded-2 hover:opacity-90 transition-opacity"
        >
          <Edit className="w-4 h-4" />
          <p className="py-auto text-sm my-auto">Edit Task</p>
        </button>

        <button
          type="button"
          onClick={cancelEditSubTask}
          className="flex flex-row justify-center w-[104px] items-center gap-1 text-xs px-2 py-2 bg-[var(--primary0)] text-[var(--primary0-foreground)] rounded-2 hover:opacity-90 transition-opacity"
        >
          <XCircle className="w-4 h-4" />
          <p className="py-auto text-sm my-auto">Cancel</p>
        </button>
      </div>
    ) : (
      <button
        type="submit"
        className="flex flex-row justify-center w-[104px]  items-center gap-1 text-xs px-2 py-2 bg-[var(--primary0)] text-[var(--primary0-foreground)] rounded-2 hover:opacity-90 transition-opacity"
      >
        <Plus className="w-4 h-4" />
        <p className="py-auto text-sm my-auto">Add Task</p>
      </button>
    )}
  </div>
</form>



        </div>)
}