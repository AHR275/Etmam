import pool from "../../../shared/databases/db.js";
import sendEmail from "../../../shared/resend.js";
import { taskAssignedEmailTemplate } from "../../../templates/assignTask.temp.js";
import { hydrateTasks } from "../../helpers/tasks.helper.js";
import { getTaskById, getTaskByIdForUser } from "../task.service.js";
import { getUserProfile } from "../users.service.js";
import { getTeamById } from "./team.service.js";
import ENV from "../../../shared/config.js";
export async function getTasksByTeam(teamId, userId){

    console.log("userDI : " , userId)


    const result = await pool.query(

        `
        SELECT

            t.*,


            json_build_object(
                'id',
                c.id,

                'color',
                c.color

            ) AS category,



            json_build_object(

                'type',
                'team',

                'id',
                tm.id,

                'name',
                tm.name,

                'assignment',
                json_build_object(

                    'assignedTo',
                    json_build_object(
                        'id',
                        assigned_user.id,

                        'name',
                        assigned_user.name,

                        'avatar_url',
                        assigned_user.avatar_url
                    ),


                    'assignedBy',
                    json_build_object(
                        'id',
                        assigned_by_user.id,

                        'name',
                        assigned_by_user.name
                    ),


                    'status',
                    tt.status
                )

            ) AS scope



        FROM task_assignments tt



        JOIN tasks t

            ON t.id = tt.task_id



        LEFT JOIN categories c

            ON c.id = t.category_id



        LEFT JOIN teams tm

            ON tm.id = tt.team_id



        LEFT JOIN users assigned_user

            ON assigned_user.id = tt.assigned_to



  LEFT JOIN users assigned_by_user
    ON assigned_by_user.id = tt.assigned_by 



        WHERE tt.team_id = $1

        AND tt.is_active = true



        ORDER BY tt.assigned_at DESC

        `,

        [
            teamId
        ]

    );

    const items = await hydrateTasks( result.rows);

    console.log("items : " , items );
    return items;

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

    const  user  = (await getUserProfile(assignedTo));
    const contacts = user.contacts; 
    const eamilContact = contacts.find(c=> c.contact_type ==='email');
    const email = eamilContact.contact_value; 
    const task = await getTaskById({taskId});
    const team = await getTeamById(teamId);

    sendEmail({
        to: email, 
        subject: "A task Has been assigned to you" , 
        html: taskAssignedEmailTemplate({
            userName: user.username , 
            taskTitle : task.title , 
            taskDescription: task.description, 
            assignedBy, 
            teamName: team.name ,
            dueDate : task?.due_at , 
            taskUrl: ENV.VITE_API_URL

        })

    })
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

export async function changeTaskAssigneeService(
    
    {
        taskId,
        teamId,
        assignedTo,
        assignedBy
    }
){

    const result = await pool.query(
        `
        UPDATE task_assignments
        SET
            assigned_to = $1,
            assigned_by = $2,
            status = 'pending'
            

        WHERE task_id = $3
        AND team_id = $4
        AND is_active = true

        RETURNING *
        `,
        [
            assignedTo,
            assignedBy,
            taskId,
            teamId
        ]
    );

    const  user  = (await getUserProfile(assignedTo));
    console.log("user : ", user );
    const contacts = user.contacts; 
    console.log("contacts : ", contacts);
    const eamilContact = contacts.find(c=> c.type ==='email');
    const email = eamilContact.value; 
    const task = await getTaskById({taskId});
    const team = await getTeamById(teamId);

    sendEmail({
        to: email, 
        subject: "A task Has been assigned to you" , 
        html: taskAssignedEmailTemplate({
            userName: user.username , 
            taskTitle : task.title , 
            taskDescription: task.description, 
            assignedBy, 
            teamName: team.name ,
            dueDate : task?.due_at , 
            taskUrl: ENV.VITE_API_URL

        })

    })



    if(!result.rows.length){

        throw createServiceError(
            "Task assignment not found",
            404
        );

    }


    return result.rows[0];

}


