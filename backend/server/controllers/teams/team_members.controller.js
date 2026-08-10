import {

    getTeamMembers,

    removeTeamMember,

    updateMemberRole,

    updateMemberLabel,

    leaveTeam

} from "../../services/teams/team_index.js";



// =====================================
// GET TEAM MEMBERS
// =====================================

export async function getTeamMembersController(req,res){


    try{


        const {
            teamId
        } = req.params;



        const members =
            await getTeamMembers(teamId);



        return res.json(members);



    }catch(error){


        console.error(
            "GET MEMBERS ERROR:",
            error
        );


        return res.status(500).json({

            error:"Server error"

        });


    }

}






// =====================================
// REMOVE MEMBER
// =====================================

export async function removeTeamMemberController(req,res){


    try{


        const {
            teamId,
            userId
        } = req.params;



        const member =
            await removeTeamMember({

                teamId,

                userId

            });



        if(!member){


            return res.status(404).json({

                error:"Member not found"

            });

        }



        return res.json({

            ok:true,

            member

        });



    }catch(error){


        console.error(
            "REMOVE MEMBER ERROR:",
            error
        );


        return res.status(500).json({

            error:"Server error"

        });

    }

}






// =====================================
// UPDATE ROLE
// =====================================

export async function updateMemberRoleController(req,res){


    try{


        const {
            teamId,
            userId
        } = req.params;



        const {
            role
        } = req.body;



        console.log(teamId,userId)
        if(!role){


            return res.status(400).json({

                error:"Role is required"

            });

        }





        const member =
            await updateMemberRole({

                teamId,

                userId,

                role

            });




        if(!member){


            return res.status(404).json({

                error:"Member not found"

            });

        }





        return res.json(member);



    }catch(error){


        console.error(
            "UPDATE ROLE ERROR:",
            error
        );


        return res.status(500).json({

            error:"Server error"

        });


    }

}







// =====================================
// UPDATE LABEL
// =====================================

export async function updateMemberLabelController(req,res){


    try{


        const {
            teamId,
            userId
        } = req.params;



        const {
            label
        } = req.body;




        const member =
            await updateMemberLabel({

                teamId,

                userId,

                label

            });




        if(!member){


            return res.status(404).json({

                error:"Member not found"

            });

        }




        return res.json(member);



    }catch(error){


        console.error(
            "UPDATE LABEL ERROR:",
            error
        );


        return res.status(500).json({

            error:"Server error"

        });

    }

}








// =====================================
// LEAVE TEAM
// =====================================

export async function leaveTeamController(req,res){


    try{


        const {
            teamId
        } = req.params;



        const userId =
            req.user.userId;




        const member =
            await leaveTeam({

                teamId,

                userId

            });





        if(!member){


            return res.status(404).json({

                error:"Membership not found"

            });

        }




        return res.json({

            ok:true,

            message:"Left team successfully"

        });



    }catch(error){


        console.error(
            "LEAVE TEAM ERROR:",
            error
        );


        return res.status(500).json({

            error:"Server error"

        });

    }

}