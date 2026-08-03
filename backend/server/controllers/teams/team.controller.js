import { createTeam , updateTeam, deleteTeam, 
     getTeamsByUser, getTeamById,getTasksByTeam} from "../../services/teams/team_index.js";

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

