import pool from "../../shared/databases/db.js";


// =====================================
// CHECK TEAM ROLE
// =====================================

export async function checkTeamPermission({

    userId,

    teamId,

    

}){

    const allowedRoles = [

    "leader",

    "co-leader",



];
    const result =
        await pool.query(

        `
        SELECT role

        FROM team_members

        WHERE user_id=$1

        AND team_id=$2

        `,

        [
            userId,
            teamId
        ]

    );



    if(result.rows.length === 0){

        throw new Error(
            "User is not a team member"
        );

    }



    const role =
        result.rows[0].role;



    if(
        !allowedRoles.includes(role)
    ){

        throw new Error(
            "Insufficient permissions"
        );

    }



    return true;

}



export async function  checkMemberTeam({

    userId,

    teamId,

    

}){


    const result =
        await pool.query(

        `
        SELECT id

        FROM team_members

        WHERE user_id=$1

        AND team_id=$2

        `,

        [
            userId,
            teamId
        ]

    );



    if(result.rows.length === 0){

        throw new Error(
            "User is not a team member"
        );

    }



    



    return true;

}


