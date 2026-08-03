import pool from "../../../shared/databases/db.js";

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


export async function assignTask({

    taskId,

    teamId,

    assignedBy,

    assignedTo

}){


    const result =
        await pool.query(
        `
        INSERT INTO task_assignments
        (
            task_id,
            team_id,
            assigned_by,
            assigned_to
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
            taskId,
            teamId,
            assignedBy,
            assignedTo
        ]
    );


    return result.rows[0];

}


export async function removeTaskAssignment(id){

    const result =
        await pool.query(
        `
        UPDATE task_assignments

        SET
            is_active=false,
            status='cancelled'

        WHERE id=$1

        RETURNING *

        `,
        [
            id
        ]
    );


    return result.rows[0];

}



export async function updateAssignmentStatus({

    assignmentId,

    status

}){


    const result =
        await pool.query(
        `
        UPDATE task_assignments

        SET status=$1

        WHERE id=$2

        RETURNING *

        `,
        [
            status,
            assignmentId
        ]
    );


    return result.rows[0];

}


