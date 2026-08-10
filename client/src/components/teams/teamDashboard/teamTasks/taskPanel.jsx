import { useContext, useEffect, useState } from "react";

import TeamTaskList from "../teamTaskList";
import { TaskDialog } from "../../../taskComps/task-dialog";
import AssignTaskDialog from "./assignTaskDialog";
import { TaskList } from "../../../taskComps/task-list";

import { TeamContext } from "../../../../contexts/TeamContext";
import { TasksContext } from "../../../../contexts/dashboardContexts";


export default function TaskPanel(){

    const {
        team,
        loadTeamTasks,
        assignTask

    } = useContext(TeamContext);
    const ctx = useContext(TasksContext); 
    const TaskHandles= ctx?.categories?.tasks?.handles;
    const categoriesCtx = ctx?.categories; 




    const [loading,setLoading] =
        useState(true);

    const [error,setError] =
        useState(null);



    const [showTaskDialog,setShowTaskDialog] =
        useState(false);


    /*
        Stores:

        {
            task: {...payload}
        }

    */
    const [assignDialog,setAssignDialog] =
        useState(null);



    let  tasks =
        team?.tasks || [];




    useEffect(()=>{

        async function load(){

            if(!team?.id ) return;
            
            if(team.tasks){

                setLoading(false)
                return 
            } 



            try{

                setLoading(true);

                await loadTeamTasks(team.id);


            }catch(err){

                console.error(err);

                setError(err.message);


            }finally{

                setLoading(false);

            }

        }


        load();


    },[team?.id]);






    /*
        TaskDialog only returns payload.
        No backend call here.
    */
    function handleCreateTask(taskPayload){


        setShowTaskDialog(false);


        setAssignDialog({

            task: taskPayload

        });

    }







    async function handleAssign(memberId){

        const task = assignDialog?.task ; 
        if(!task ){
            return;
        }

        task.scope={
            type:'team', 
            id:team.id, 
            assignTo: memberId
        }

        
        try{


            await TaskHandles.add({
                task
            });


            setAssignDialog(null);



        }catch(err){

            console.error(err);

            setError(err.message);

        }

    }






    return (

        <section
            className="
                h-full flex flex-col
                rounded-2xl p-4
                ring-2 ring-gray-700
            "
        >



            <div
                className="
                    mb-4 flex justify-between
                    items-center
                    border-b border-gray-700 pb-3
                "
            >


                <div>


                    <h2 className="text-lg font-black">
                        Team Tasks
                    </h2>



                    <p
                        className="
                            text-xs font-semibold
                            text-muted-foreground
                        "
                    >
                        {tasks.length} assigned tasks
                    </p>


                </div>





                <button

                    onClick={()=>
                        setShowTaskDialog(true)
                    }


                    className="
                        rounded-xl
                        px-4 py-2
                        text-sm font-bold
                        bg-[var(--primary0)]
                        text-[var(--primary0-foreground)]
                        hover:opacity-90
                    "

                >

                    + Add Task

                </button>


                    
                <button

                    onClick={async ()=>{

                        await  loadTeamTasks(team.id);
                        tasks = team?.tasks || [];

                    }
                    }


                    className="
                        rounded-xl
                        px-4 py-2
                        text-sm font-bold
                        bg-[var(--primary0)]
                        text-[var(--primary0-foreground)]
                        hover:opacity-90
                    "

                >

                    reload tasks 

                </button>





            </div>








            <div
                className="
                    flex-1 overflow-y-auto
                "
            >


                {
                    loading &&

                    <p
                        className="
                            text-sm text-muted-foreground
                        "
                    >
                        Loading tasks...
                    </p>
                }




                {
                    error &&

                    <p
                        className="
                            text-sm text-destructive
                        "
                    >
                        {error}
                    </p>
                }




                {
                    !loading &&
                    !error &&

                  <TaskList 
                    tasks={tasks}
                  />

                   

                }
                  
                        
                    

            </div>








            <TaskDialog

                isOpen={showTaskDialog}
                categories={categoriesCtx?.values?.items}
                openAddCategoryDialog={categoriesCtx?.handles?.openAddDialog}

                onClose={()=>
                    setShowTaskDialog(false)
                }


                onSubmit={
                    handleCreateTask
                }

            />








            <AssignTaskDialog

                isOpen={
                    !!assignDialog
                }


                task={
                    assignDialog?.task
                }


                onClose={()=>
                    setAssignDialog(null)
                }


                onSubmit={
                    handleAssign
                }

            />





        </section>

    );

}