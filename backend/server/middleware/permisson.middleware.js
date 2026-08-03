import {
    checkTeamPermission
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