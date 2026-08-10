
import { sendTeamInvitation, acceptInvitation,getUserInvitations, 
    getTeamById
 } from "../../services/teams/team_index.js";
import { getUserByEmail, getInvitationByToken } from "../../helpers/teams.helper.js";

export async function inviteMember(req,res){

    try{

        const {teamId} = req.params;
        const { email} = req.body;
        const user = req.user;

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


