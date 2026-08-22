import {
    checkTeamPermission, 
    checkMemberTeam, 
} from "../validations/permissions.validation.js";



export function requireTeamRole(roles=[]){


    return async function(req,res,next){


        try{


            await checkTeamPermission({

                userId:
                    req.user.userId,

                teamId:
                    req.params.teamId,

                allowedRoles:
                    roles

            });



            next();


        }catch(error){


            return res.status(403).json({

                error:error.message

            });

        }


    }


}

export function requireMemeberPass(roles=[]){


    return async function(req,res,next){


        try{


            await checkMemberTeam({

                userId:
                    req.user.userId,

                teamId:
                    req.params.teamId,

                

            });



            next();


        }catch(error){


            return res.status(403).json({

                error:error.message

            });

        }


    }


}