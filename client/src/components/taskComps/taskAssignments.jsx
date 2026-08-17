import { 
    UserCheck, 
    Clock, 
    Users,
    UserCog
} from "lucide-react";

import {
    useContext
} from "react";

import {
    useLocation
} from "react-router-dom";

import {
    TeamContext
} from "../../contexts/TeamContext";
import { TasksContext } from "../../contexts/dashboardContexts";


export default function TaskAssignments({ 
    scope,
    taskId
    
}) {


    const location = useLocation();

    const isTeamPage =
        location.pathname.includes("/teams/");
    
    const {user} =useContext(TasksContext).app;



    if (!scope || scope.type !== "team") {
        return null;
    }
    
    

    function findingOut(x,i){
        if(x?.assignDialog){
            findingOut(x.assignDialog, i+1);
        }
        console.log("the number is>>>  : " , i)
    }


    let canChangeAssignment = false;

    let team , setAssignDialog, assignDialog;

    if(isTeamPage ){

        
         
        const ctx = useContext(TeamContext);
        team = ctx?.team; 
        setAssignDialog = ctx?.setAssignDialog
        assignDialog = ctx?.assignDialog;
        
        findingOut(ctx,1);

        

      console.log("ctx:", ctx);
console.log("ctx.assignDialog:", ctx.assignDialog);
console.log("same object?", ctx === ctx.assignDialog);
        const currntMember = team.members.find((m)=>m.id===user.id );
        console.log("checking leader.....");
        console.log(currntMember);
        canChangeAssignment =
            ['co-leader','leader'].includes(currntMember.role);

        

    }



    const { 
        name: teamName 
    } = scope;


    const {
        assignedBy,
        assignedTo,
        status

    } = scope.assignment || {};



    return (

        <div className="
            mb-2
            border-y
            border-border
            py-2
        ">


            <div className="
                flex
                items-center
                gap-1.5
                text-xs
                mb-2
            ">

                <Users 
                    className="
                        w-3.5
                        h-3.5
                        text-muted-foreground
                    "
                />


                <span className="
                    text-muted-foreground
                ">
                    Team:
                </span>


                <span className="
                    font-semibold
                ">
                    {teamName}
                </span>


            </div>





            {assignedTo && (

                <div className="
                    flex
                    items-center
                    justify-between
                    gap-2
                    mb-2
                ">


                    <div className="
                        flex
                        items-center
                        gap-2
                    ">

                        {
                            assignedTo.avatar_url ?

                            <img
                                src={assignedTo.avatar_url}
                                className="
                                    w-6
                                    h-6
                                    rounded-full
                                "
                            />

                            :

                            <div className="
                                w-6
                                h-6
                                rounded-full
                                bg-secondary
                                flex
                                items-center
                                justify-center
                                text-xs
                                font-bold
                            ">
                                {assignedTo.name?.[0]}
                            </div>
                        }



                        <div>

                            <p className="
                                text-[11px]
                                text-muted-foreground
                            ">
                                Assigned to
                            </p>


                            <p className="
                                text-xs
                                font-semibold
                            ">
                                {assignedTo.name}
                            </p>

                        </div>


                    </div>





                    {
                        canChangeAssignment && (

                            <button

                                onClick={()=>{
                                    setAssignDialog({mode:'change',taskId, open:true })
                                    console.log(assignDialog)
                            }}

                                className="
                                    flex
                                    items-center
                                    gap-1
                                    text-xs
                                    px-2
                                    py-1
                                    rounded-lg
                                    bg-secondary
                                    hover:bg-primary
                                    hover:text-primary-foreground
                                    transition
                                "

                            >

                                <UserCog
                                    className="
                                        w-3
                                        h-3
                                    "
                                />

                                Change

                            </button>

                        )
                    }



                </div>

            )}






            <div className="
                flex
                justify-between
                text-[11px]
                text-muted-foreground
            ">


                {
                    assignedBy && (

                        <div className="
                            flex
                            items-center
                            gap-1
                        ">

                            <UserCheck
                                className="
                                    w-3
                                    h-3
                                "
                            />


                            <span>
                                {assignedBy.name}
                            </span>

                        </div>

                    )
                }




                {
                    status && (

                        <div className="
                            flex
                            items-center
                            gap-1
                        ">

                            <Clock
                                className="
                                    w-3
                                    h-3
                                "
                            />


                            <span className="
                                capitalize
                            ">
                                {status}
                            </span>


                        </div>

                    )
                }


            </div>



        </div>

    );

}