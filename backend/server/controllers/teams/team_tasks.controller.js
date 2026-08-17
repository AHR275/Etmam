import sendEmail from "../../../shared/resend.js";
import { getTasksByTeam ,
     assignTask,
    removeTaskAssignment,
    updateAssignmentStatus, 
    changeTaskAssigneeService
} from "../../services/teams/team_index.js";
import { getProfile } from "../users.controller.js";

export async function getTeamTasks(req,res){


    try{


        const {
            teamId
        } = req.params;

        const {
            userId
        }= req.user



        const tasks =
            await getTasksByTeam(teamId,userId);



        return res.json(tasks);



    }catch(error){


        console.error(
            error
        );


        return res.status(500).json({

            error:"Server error"

        });


    }


}









// =====================================
// ASSIGN TASK
// =====================================

export async function assignTaskController(req,res){


    try{


        const {
            teamId
        } = req.params;



        const {
            taskId,
            assignedTo
        } = req.body;



        const userId =
            req.user.userId;




        if(
            !taskId ||
            !assignedTo
        ){

            return res.status(400).json({

                ok:false,

                error:
                "taskId and assignedTo are required"

            });

        }





        const assignment =
            await assignTask({

                taskId,

                teamId,

                assignedBy:userId,

                assignedTo

            });





        return res.status(201).json({

            ok:true,

            assignment

        });



    }catch(error){


        console.error(
            "ASSIGN TASK ERROR:",
            error
        );


        return res.status(500).json({

            ok:false,

            error:error.message

        });


    }

}







// =====================================
// REMOVE TASK ASSIGNMENT
// =====================================

export async function removeTaskAssignmentController(
    req,
    res
){


    try{


        const {
            assignmentId
        } = req.params;




        if(!assignmentId){

            return res.status(400).json({

                ok:false,

                error:"Assignment id required"

            });

        }





        const assignment =
            await removeTaskAssignment(
                assignmentId
            );




        if(!assignment){

            return res.status(404).json({

                ok:false,

                error:"Assignment not found"

            });

        }




        return res.json({

            ok:true,

            assignment

        });



    }catch(error){


        console.error(
            "REMOVE ASSIGNMENT ERROR:",
            error
        );


        return res.status(500).json({

            ok:false,

            error:error.message

        });


    }

}








// =====================================
// UPDATE ASSIGNMENT STATUS
// =====================================

export async function updateAssignmentStatusController(
    req,
    res
){


    try{


        const {
            assignmentId
        } = req.params;



        const {
            status
        } = req.body;




        if(!status){

            return res.status(400).json({

                ok:false,

                error:"Status is required"

            });

        }





        const assignment =
            await updateAssignmentStatus({

                assignmentId,

                status

            });





        if(!assignment){

            return res.status(404).json({

                ok:false,

                error:"Assignment not found"

            });

        }





        return res.json({

            ok:true,

            assignment

        });



    }catch(error){


        console.error(
            "UPDATE ASSIGNMENT STATUS ERROR:",
            error
        );


        return res.status(500).json({

            ok:false,

            error:error.message

        });


    }

}



export async function changeTaskAssignee(req, res) {
    console.log("changing asignee");
    try {

        const userId = req.user?.userId;

        const {
            teamId,
            taskId
        } = req.params;


        const {
            assignedTo
        } = req.body;

        console.log("body : " , req.body)


        console.log( "checking valid data : " , teamId, taskId,userId , assignedTo)
        if(!userId){

            return res.status(401).json({
                ok:false,
                error:"Unauthorized"
            });

        }



        if(!teamId || !taskId){

            return res.status(400).json({
                ok:false,
                error:"Missing taskId or teamId"
            });

        }



        if(!assignedTo){

            return res.status(400).json({
                ok:false,
                error:"assignedTo is required"
            });

        }




        const assignment =
            await changeTaskAssigneeService({

                taskId,

                teamId,

                assignedTo,

                assignedBy:userId

            });

        
        const userData = await getProfile()



        return res.json({

            ok:true,

            assignment

        });



    }catch(error){


        console.error(
            "CHANGE TASK ASSIGNEE ERROR:",
            error
        );


        return res.status(
            error.status || 500
        ).json({

            ok:false,

            error:
                error.message ||
                "Failed to change task assignee"

        });

    }

}
