import ENV from "../../../shared/config.js";
import pool from "../../../shared/databases/db.js";
import { getUserInvitations } from "./team_invitations.service.js";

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

    // console.log("team id:", teamId);


    const result = await pool.query(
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


    if(result.rows.length === 0){

        return null;

    }



    return result.rows[0];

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


