import { getTasksByTeam ,
     assignTask,
    removeTaskAssignment,
    updateAssignmentStatus
} from "../../services/teams/team_index.js";

export async function getTeamTasks(req,res){


    try{


        const {
            teamId
        } = req.params;



        const tasks =
            await getTasksByTeam(teamId);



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

