import pool from "../../shared/databases/db.js";
import sendEmail from "../../shared/resend.js"; 
import ENV from "../../shared/config.js";
import { createInvitation , getInvitationByToken} from "../helpers/teams.helper.js";



// =====================================
// CREATE TEAM
// =====================================

export async function createTeam({
  userId,
  name,
  description
}) {

  const client = await pool.connect();

  try {

    await client.query("BEGIN");


    const teamResult = await client.query(
      `
      INSERT INTO teams
      (
        name,
        description,
        created_by
      )

      VALUES
      ($1,$2,$3)

      RETURNING
        id,
        name,
        description,
        created_by,
        created_at
      `,
      [
        name,
        description,
        userId
      ]
    );


    const team = teamResult.rows[0];


    await client.query(
      `
      INSERT INTO team_members
      (
        team_id,
        user_id,
        role
      )

      VALUES
      ($1,$2,'leader')
      `,
      [
        team.id,
        userId
      ]
    );


    await client.query("COMMIT");


    return team;


  } catch(error) {

    await client.query("ROLLBACK");

    throw error;


  } finally {

    client.release();

  }
}



// =====================================
// GET USER TEAMS
// =====================================

export async function getTeamsByUser(userId) {


  const result = await pool.query(
    `
    SELECT

      t.id,
      t.name,
      t.description,

      tm.role,
      tm.label


    FROM team_members tm


    JOIN teams t

    ON t.id = tm.team_id


    WHERE tm.user_id = $1

    AND t.deleted_at IS NULL


    ORDER BY t.created_at ASC

    `,
    [
      userId
    ]
  );


  return result.rows;

}



// =====================================
// GET TEAM DETAILS
// =====================================

export async function getTeamById(teamId) {
    console.log("team id : " , teamId);

  const teamResult = await pool.query(
    `
    SELECT

      id,
      name,
      description,
      created_by,
      created_at


    FROM teams


    WHERE id = $1

    AND deleted_at IS NULL

    `,
    [
      teamId
    ]
  );


  if(teamResult.rows.length === 0){

    return null;

  }


  const membersResult = await pool.query(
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


    WHERE tm.team_id = $1


    ORDER BY tm.joined_at ASC

    `,
    [
      teamId
    ]
  );



  return {

    ...teamResult.rows[0],

    members: membersResult.rows

  };

}



// =====================================
// UPDATE TEAM
// =====================================

export async function updateTeam({
  teamId,
  name,
  description
}) {


  const result = await pool.query(
    `
    UPDATE teams

    SET

      name = $1,

      description = $2,

      update_date = now()


    WHERE id = $3

    AND deleted_at IS NULL


    RETURNING

      id,
      name,
      description,
      update_date

    `,
    [
      name,
      description,
      teamId
    ]
  );


  return result.rows[0] ?? null;

}



// =====================================
// SOFT DELETE TEAM
// =====================================

export async function deleteTeam(teamId) {


  const result = await pool.query(
    `
    UPDATE teams


    SET

      deleted_at = now()


    WHERE id = $1

    AND deleted_at IS NULL


    RETURNING

      id,
      name

    `,
    [
      teamId
    ]
  );


  return result.rows[0] ?? null;

}



export async function getTasksByTeam(teamId){


    const result = await pool.query(

        `
        SELECT

            t.*,

            ta.assigned_by,
            ta.assigned_to,
            ta.status AS assignment_status,

            u.name AS assigned_to_name


        FROM task_assignments ta


        JOIN tasks t

            ON t.id = ta.task_id


        LEFT JOIN users u

            ON u.id = ta.assigned_to


        WHERE ta.team_id = $1

        AND ta.is_active = true


        ORDER BY ta.assigned_at DESC

        `,

        [
            teamId
        ]

    );


    return result.rows;

}



 
    
// =======================
// send invitation 
// =======================





export async function sendTeamInvitation(

    teamId,
    teamName,
    inviterId,
    inviterName,
    email

){


    const invitation =
        await createInvitation({

            teamId,

            inviterId,

            email,

            expiresAt:
                new Date(
                    Date.now()
                    +
                    7 * 24 * 60 * 60 * 1000
                )

        });



    const inviteLink =
        `${ENV.VITE_API_URL}/dashboard/teams/invitations/${invitation.token}`;



    await sendEmail({

        to: email,

        subject:
            `Invitation to join ${teamName}`,

        html:

        `
        <h2>
            Team Invitation
        </h2>


        <p>
            ${inviterName}
            invited you to join
            <strong>${teamName}</strong>
        </p>


        <p>
            Click the link below to accept:
        </p>


        <a href="${inviteLink}">
            Accept Invitation
        </a>


        <p>
            This invitation expires in 7 days.
        </p>
        `

    });



    return invitation;

}




export async function acceptInvitation({

    token,

    userId

}){


    const invitation =
        await getInvitationByToken(token);




    if(!invitation){

        throw new Error(
            "Invitation not found"
        );

    }





    if(invitation.status !== "pending"){

        throw new Error(
            "Invitation is already processed"
        );

    }





    if(
        new Date(invitation.expires_at)
        <
        new Date()
    ){


        await pool.query(

            `
            UPDATE team_invitations

            SET status='expired'

            WHERE id=$1
            `,

            [
                invitation.id
            ]

        );



        throw new Error(
            "Invitation expired"
        );

    }




    console.log(" invi : ", invitation)
    console.log(userId)
    if(
        invitation.invitee_id !== userId
    ){

        throw new Error(
            "This invitation does not belong to this user"
        );

    }






    // Prevent duplicate membership

    const member =
        await pool.query(

        `
        SELECT 1

        FROM team_members

        WHERE team_id=$1

        AND user_id=$2

        LIMIT 1
        `,

        [
            invitation.team.id,
            userId
        ]

    );



    if(member.rows.length > 0){

        throw new Error(
            "User is already a team member"
        );

    }







    // Add member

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
            'member', 
            'member'
        )
        `,

        [
            invitation.team.id,
            userId
        ]

    );







    // Update invitation

    await pool.query(

        `
        UPDATE team_invitations

        SET status='accepted'

        WHERE id=$1

        `,

        [
            invitation.id
        ]

    );




    return true;

}


export async function getUserInvitations(userId){


    const result =
        await pool.query(

        `
        SELECT

            ti.id,

            ti.token,

            ti.status,

            ti.expires_at,

            ti.created_at,


            json_build_object(

                'id',
                t.id,

                'name',
                t.name,

                'description',
                t.description

            ) AS team,



            json_build_object(

                'id',
                u.id,

                'name',
                u.name

            ) AS inviter



        FROM team_invitations ti



        JOIN teams t

        ON ti.team_id = t.id



        JOIN users u

        ON ti.inviter_id = u.id



        WHERE

            ti.invitee_id = $1


        AND

            ti.status = 'pending'



        ORDER BY

            ti.created_at DESC

        `,

        [
            userId
        ]

    );



    return result.rows;

}







export async function getTeamsBootstrap(userId){


    const teams =
        await getTeamsByUser(userId);



    const invitations =
        await getUserInvitations(userId);



    return {

        teams,

        invitations

    };


}
