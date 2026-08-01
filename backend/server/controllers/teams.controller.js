import { getInvitationByToken, getUserByEmail } from "../helpers/teams.helper.js";
import {
  createTeam,
  getTeamsByUser,
  getTeamById,
  updateTeam,
  deleteTeam, 
  getTasksByTeam, 
  sendTeamInvitation,
  acceptInvitation, 
  getUserInvitations,
  getTeamsBootstrap

} from "../services/teams.service.js";
import { getProfile } from "./users.controller.js";




// =====================================
// CREATE
// =====================================

export async function createTeamController(req,res){

  try {


    const userId = req.user?.userId;


    const {
      name,
      description
    } = req.body;



    if(!userId){

      return res.status(401).json({
        ok:false,
        error:"Unauthorized"
      });

    }



    const team = await createTeam({

      userId,

      name,

      description

    });



    return res.status(201).json(team);



  }catch(error){


    console.error(
      "CREATE TEAM ERROR:",
      error
    );


    return res.status(500).json({

      ok:false,

      error:"Server error"

    });


  }

}






// =====================================
// GET USER TEAMS
// =====================================

export async function getTeams(req,res){


  try{


    const userId = req.user?.userId;



    if(!userId){

      return res.status(401).json({

        ok:false,

        error:"Unauthorized"

      });

    }



    const teams =
      await getTeamsByUser(userId);



    return res.json(teams);



  }catch(error){


    console.error(
      "GET TEAMS ERROR:",
      error
    );


    return res.status(500).json({

      ok:false,

      error:"Server error"

    });


  }

}






// =====================================
// GET TEAM
// =====================================
// =====================================
// GET TEAM
// =====================================

export async function getTeam(req,res){

  try{


    const { id } = req.params;



    const team =
      await getTeamById(id);



    if(!team){

      return res.status(404).json({

        ok:false,

        error:"Team not found"

      });

    }




    const tasks =
      await getTasksByTeam(id);





    return res.json({

        team: {

            ...team,

            tasks

        }

    });



  }catch(error){


    console.error(
      "GET TEAM ERROR:",
      error
    );


    return res.status(500).json({

      ok:false,

      error:"Server error"

    });


  }

}


// =====================================
// UPDATE
// =====================================

export async function updateTeamController(req,res){


  try{


    const { id } = req.params;


    const {
      name,
      description
    } = req.body;



    const team =
      await updateTeam({

        teamId:id,

        name,

        description

      });



    if(!team){

      return res.status(404).json({

        ok:false,

        error:"Team not found"

      });

    }



    return res.json(team);



  }catch(error){


    console.error(
      "UPDATE TEAM ERROR:",
      error
    );


    return res.status(500).json({

      ok:false,

      error:"Server error"

    });


  }

}






// =====================================
// DELETE
// =====================================

export async function deleteTeamController(req,res){


  try{


    const { id } = req.params;



    const team =
      await deleteTeam(id);



    if(!team){

      return res.status(404).json({

        ok:false,

        error:"Team not found"

      });

    }



    return res.json({

      ok:true,

      team

    });



  }catch(error){


    console.error(
      "DELETE TEAM ERROR:",
      error
    );


    return res.status(500).json({

      ok:false,

      error:"Server error"

    });


  }

}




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


// ====================
//  INVITATIONS 
// ====================




export async function inviteMember(req,res){


    try{


        const {
            teamId
        } = req.params;



        const {
            email
        } = req.body;



        const user =
            req.user;



        const invitation = await sendTeamInvitation(
          teamId,
          (await getTeamById(teamId)).name, 
          user.userId,
          user?.name,
          email
        );




        return res.status(201).json({

            ok:true,

            message:
                "Invitation sent successfully",

            invitationId:
                invitation.id

        });



    }catch(error){


        console.error(
            "INVITATION ERROR:",
            error.message
        );



        switch(error.message){


            case "User is not a team member":

                return res.status(403).json({

                    ok:false,

                    error:
                        error.message

                });




            case "Insufficient permissions":

                return res.status(403).json({

                    ok:false,

                    error:
                        error.message

                });





            case "User with this email does not exist":

                return res.status(404).json({

                    ok:false,

                    error:
                        error.message

                });





            case "User is already a team member":

                return res.status(409).json({

                    ok:false,

                    error:
                        error.message

                });





            case "Invitation already exists":

                return res.status(409).json({

                    ok:false,

                    error:
                        error.message

                });





            default:

                return res.status(500).json({

                    ok:false,

                    error:
                        "Internal server error"

                });


        }


    }

}


export async function acceptInvitationController(req,res){


    try{


        const {
            token
        } = req.params;



        const userId =
            req.user?.userId;



        if(!userId){

            return res.status(401).json({

                ok:false,

                error:"Unauthorized"

            });

        }




        await acceptInvitation({

            token,

            userId

        });





        return res.json({

            ok:true,

            message:
                "Invitation accepted"

        });



    }catch(error){


        console.error(
            "ACCEPT INVITATION ERROR:",
            error
        );



        return res.status(400).json({

            ok:false,

            error:
                error.message

        });

    }

}


export async function getUserInvitationsController(req,res){


    try{


        const userId =
            req.user.userId;



        const invitations =
            await getUserInvitations(userId);



        return res.json(
            invitations
        );



    }catch(error){


        console.error(
            "GET INVITATIONS ERROR:",
            error
        );



        return res.status(500).json({

            error:
                "Server error"

        });

    }

}




export async function getInvitationByTokenCrtl(req,res){


    try{


        const userId =
            req.user.userId;
        const {token} = req.params; 



        const invitation =
            await getInvitationByToken(token);



        return res.json(
            invitation
        );



    }catch(error){


        console.error(
            "GET INVITATIONS ERROR:",
            error
        );



        return res.status(500).json({

            error:
                "Server error"

        });

    }

}






export async function getTeamsBootstrapCrtl(req,res){


    try{


        const userId =
            req.user?.userId;



        if(!userId){

            return res.status(401).json({

                ok:false,

                error:"Unauthorized"

            });

        }



        const data =
            await getTeamsBootstrap(userId);

        console.log("data : ",  data);



        return res.json(data);



    }catch(error){


        console.error(
            "TEAMS BOOTSTRAP ERROR:",
            error
        );



        return res.status(500).json({

            ok:false,

            error:"Server error"

        });

    }

}