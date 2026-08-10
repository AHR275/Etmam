import pool from "../../../shared/databases/db.js";


// =====================================
// GET TEAM MEMBERS
// =====================================

export async function getTeamMembers(teamId){


    const result =
        await pool.query(

        `
        SELECT

            u.id,

            u.username,

            u.name,

            u.avatar_url,


            tm.role,

            tm.label


        FROM team_members tm


        JOIN users u

        ON u.id = tm.user_id


        WHERE

            tm.team_id = $1


        ORDER BY

            tm.joined_at ASC

        `,

        [
            teamId
        ]

    );


    return result.rows;

}


// =====================================
// ADD MEMBER
// =====================================

export async function  addTeamMember({

    teamId,

    userId,

    role = "member",

    label = "member"

}){


    const result =
        await pool.query(

        `
        INSERT INTO team_members
        (
            team_id,
            user_id,
            role,
            label
        )

        VALUES
        (
            $1,
            $2,
            $3,
            $4
        )

        RETURNING *

        `,

        [
            teamId,
            userId,
            role,
            label
        ]

    );


    return result.rows[0];

}


// =====================================
// REMOVE MEMBER
// =====================================

export async function removeTeamMember({

    teamId,

    userId

}){


    const result =
        await pool.query(

        `
        DELETE FROM team_members


        WHERE team_id=$1

        AND user_id=$2


        RETURNING *

        `,

        [
            teamId,
            userId
        ]

    );


    return result.rows[0] ?? null;

}

// =====================================
// UPDATE MEMBER ROLE
// =====================================

export async function updateMemberRole({

    teamId,

    userId,

    role

}){

    if(role === "co-leader")
        role="co_leader";
    const result =
        await pool.query(

        `
        UPDATE team_members


        SET role=$1


        WHERE team_id=$2

        AND user_id=$3


        RETURNING *

        `,

        [
            role,
            teamId,
            userId
        ]

    );
    console.log("all done : " , result.rows[0]);

    return result.rows[0] ?? null;

}

// =====================================
// UPDATE MEMBER LABEL
// =====================================

export async function updateMemberLabel({

    teamId,

    userId,

    label

}){


    const result =
        await pool.query(

        `
        UPDATE team_members


        SET label=$1


        WHERE team_id=$2

        AND user_id=$3


        RETURNING *

        `,

        [
            label,
            teamId,
            userId
        ]

    );


    return result.rows[0] ?? null;

}


// =====================================
// LEAVE TEAM
// =====================================

export async function leaveTeam({

    teamId,

    userId

}){


    const result =
        await pool.query(

        `
        DELETE FROM team_members


        WHERE team_id=$1

        AND user_id=$2


        RETURNING *

        `,

        [
            teamId,
            userId
        ]

    );


    return result.rows[0] ?? null;

}