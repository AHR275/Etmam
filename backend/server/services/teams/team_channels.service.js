import pool from "../../../shared/databases/db.js";

import {
    checkTeamMembership
} from "../../helpers/teams.helper.js";



export async function createChannelService({
    teamId,
    userId,
    name,
    description
}){





    const result =
        await pool.query(
        `
        INSERT INTO team_channels
        (
            team_id,
            name,
            description,
            created_by
        )

        VALUES
        ($1,$2,$3,$4)

        RETURNING *
        `,
        [
            teamId,
            name,
            description || null,
            userId
        ]
    );


    return result.rows[0];

}




export async function getTeamChannelsService({
    teamId,
    userId
}){


    const client =
        await pool.connect();


    try{


        await checkTeamMembership(
            client,
            teamId,
            userId
        );



        const result =
        await client.query(
        `
        SELECT

            c.id,
            c.name,
            c.description,
            c.created_by,
            c.created_at,


            json_build_object(
                'id',
                u.id,

                'name',
                u.name,

                'username',
                u.username
            )
            AS creator


        FROM channels c


        JOIN users u
        ON u.id = c.created_by


        WHERE c.team_id=$1


        ORDER BY c.created_at ASC

        `,
        [
            teamId
        ]
        );



        return result.rows;


    }finally{

        client.release();

    }

}







export async function createMessageService({
    channelId,
    userId,
    content
}){


    if(!content || !content.trim()){

        const error =
            new Error(
                "Message content is required"
            );

        error.status=400;

        throw error;
    }



    const client =
        await pool.connect();



    try{


        await checkChannelAccess(
            client,
            channelId,
            userId
        );



        const result =
        await client.query(
        `
        INSERT INTO messages
        (
            channel_id,
            sender_id,
            content
        )

        VALUES
        ($1,$2,$3)

        RETURNING
            id,
            channel_id,
            sender_id,
            content,
            created_at
        `,
        [
            channelId,
            userId,
            content.trim()
        ]
        );



        return result.rows[0];


    }finally{

        client.release();

    }


}



export async function getMessagesService({
    channelId,
    userId,
    limit=50,
    before
}){

    const client =
        await pool.connect();


    try{




        const params=[
            channelId
        ];


        let condition="";



        if(before){

            params.push(before);

            condition =
            `
            AND m.created_at < $2
            `;

        }



        params.push(
            Math.min(
                Number(limit),
                100
            )
        );



        const result =
        await client.query(
        `
        SELECT

            m.id,
            m.content,
            m.created_at,
            m.sender_id


          


        FROM messages m





        WHERE
            m.channel_id=$1

        ${condition}


        ORDER BY
            m.created_at DESC


        LIMIT $${params.length}

        `,
        params
        );



        return result.rows.reverse();



    }finally{

        client.release();

    }

}