import { getTeamsBootstrap , getTeamDashboard} from "../../services/teams/team_index.js";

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

        console.log(
    "data:",
    JSON.stringify(data, null, 2)
);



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






// =====================================
// GET TEAM DASHBOARD
// =====================================

export async function getTeamDashboardController(req,res){


    try{


        const {
            id
        } = req.params;



        const team =
            await getTeamDashboard(id);



        if(!team){


            return res.status(404).json({

                ok:false,

                error:"Team not found"

            });

        }




        return res.json({

            team

        });



    }catch(error){


        console.error(
            "GET TEAM DASHBOARD ERROR:",
            error
        );


        return res.status(500).json({

            ok:false,

            error:"Server error"

        });


    }

}