import pool from "../../shared/databases/db.js";
export async function getUserByEmail(email){

    const result =
        await pool.query(

        `
            select u.id ,  u.name , c.contact_value 
            from users u 
            LEFT  JOIN contacts c  
            ON u.id = c.user_id  
            WHERE c.contact_type='email' 
            AND c.contact_value=$1
            LIMIT 1 
        ; 
        `,

        [
            email
        ]

    );


    return result.rows[0] || null;

}

export async function isTeamMemberByEmail(

    teamId,

    email

){


    const result =
        await pool.query(

        `
        SELECT 1

        FROM team_members tm

        JOIN users u
        ON tm.user_id = u.id
        JOIN contacts c 
        ON u.id = c.user_id

        WHERE 
            tm.team_id = $1
        
        AND 
            c.contact_type='email'
        AND
            c.contact_value = $2

        LIMIT 1
        `,

        [
            teamId,
            email
        ]

    );



    return result.rows.length > 0;

}

export async function hasPendingInvitation(

    teamId,

    email

){


    const result =
        await pool.query(

        `
        SELECT 1

        FROM team_invitations

        WHERE
            team_id = $1

        AND
            email = $2

        AND
            status = 'pending'

        LIMIT 1
        `,

        [
            teamId,
            email
        ]

    );



    return result.rows.length > 0;

}

export async function checkTeamPermission(

    userId,

    teamId,

    allowedRoles = []

){

    console.log("user id : ",userId);
    const result =
        await pool.query(

        `
        SELECT 
            role

        FROM team_members

        WHERE 
            user_id = $1

        AND
            team_id = $2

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





    const userRole =
        result.rows[0].role;





    if(!allowedRoles.includes(userRole)){


        throw new Error(
            "Insufficient permissions"
        );


    }





    return true;

}


// =======================
// Team invitation 
// =======================

export async function createInvitation({

    teamId,
    inviterId,
    email,
    expiresAt

}){


    // 1. Check inviter permission

    const allowedRoles = [
        "leader",
        "co-leader"
    ];


    await checkTeamPermission(

        inviterId,

        teamId,

        allowedRoles

    );





    // 2. Check invited user exists

    const user =
        await getUserByEmail(email);



    if(!user){

        throw new Error(
            "User with this email does not exist"
        );

    }





    // 3. Check if already a team member

    const alreadyMember =
        await isTeamMemberByEmail(

            teamId,

            email

        );



    if(alreadyMember){

        throw new Error(
            "User is already a team member"
        );

    }





    // 4. Check existing invitation

    const pendingInvitation =
        await hasPendingInvitation(

            teamId,

            email

        );



    if(pendingInvitation){

        throw new Error(
            "Invitation already exists"
        );

    }






    // 5. Create invitation

    const result =
        await pool.query(

        `
        INSERT INTO team_invitations
        (
            team_id,
            inviter_id,
            email,
            expires_at
        )

        VALUES
        ($1,$2,$3,$4)

        RETURNING *
        `,

        [
            teamId,
            inviterId,
            email,
            expiresAt
        ]

    );



    return result.rows[0];

}



export async function getInvitationByToken(token){


    const result =
        await pool.query(

        `
        SELECT
            id,
            team_id,
            inviter_id,
            invitee_id,
            email,
            status,
            expires_at

        FROM team_invitations

        WHERE token = $1

        LIMIT 1
        `,

        [
            token
        ]

    );



    return result.rows[0] || null;

}