import pool from "../../../shared/databases/db.js";
import ENV from "../../../shared/config.js";
import sendEmail from "../../../shared/resend.js"; 
import { createInvitation , getInvitationByToken} from "../../helpers/teams.helper.js";
import { addTeamMember } from "./team_members.service.js";


 
    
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
    await addTeamMember({teamId:invitation.team.id,userId: userId});
    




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




    return invitation.team;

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


