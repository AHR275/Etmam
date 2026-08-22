import pool from "../../shared/databases/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import ENV from "../../shared/config.js";
import {syncFirebaseProfileIfLinked ,syncFirebaseEmail} from "../helpers/users.helper.js"
import { updateContact } from "./contact.service.js";

export async function upsertEmailContact(
    userId,
    email,
    
    isVerified = false,
    isEnabled = true
    
){

    if(!email){
        return null;
    }


    const result = await pool.query(
        `
        INSERT INTO contacts
        (
            user_id,
            contact_type,
            contact_value,
            is_verified,
            is_enabled
        )

        VALUES
        (
            $1,
            'email',
            $2,
            $3,
            $4
        )


        ON CONFLICT
        (
            user_id,
            contact_type
        )

        DO UPDATE SET

            contact_value = EXCLUDED.contact_value,
            is_verified = EXCLUDED.is_verified,
            is_enabled = EXCLUDED.is_enabled


        RETURNING *

        `,
        [
            userId,
            email,
            isVerified,
            isEnabled
        ]
    );


    return result.rows[0];

}



export async function getUserProfile(userId){


    const userRes =
        await pool.query(
        `
        SELECT
            id,
            name,
            username,
            avatar_url,
            timezone,
            streak_current,
            streak_best,
            avatar_public_id
        FROM users
        WHERE id = $1
        `,
        [
            userId
        ]);



    if(userRes.rowCount === 0){

        return null;

    }



    const contactsRes =
        await pool.query(
        `
        SELECT
            contact_type,
            contact_value,
            is_verified,
            is_enabled
        FROM contacts
        WHERE user_id = $1
        `,
        [
            userId
        ]);



    const contacts =
        contactsRes.rows.map(contact=>({

            type: contact.contact_type,

            value: contact.contact_value,

            verified: contact.is_verified,

            enabled: contact.is_enabled

        }));



    const user =
        userRes.rows[0];



    return {
        ...user,
        contacts
    };

    // console.log("contacts : " , contacts);

}






export async function updateUserProfile(
    userId,
    {
        name,
        avatar_url,
        avatar_public_id
    }
){


    const client =
        await pool.connect();



    try{


        await client.query("BEGIN");



        const currentUser =
            await client.query(
                `
                SELECT
                    avatar_url,
                    avatar_public_id
                FROM users
                WHERE id = $1
                LIMIT 1
                `,
                [userId]
            );



        if(currentUser.rowCount === 0){

            const error =
                new Error("User not found");

            error.status = 404;

            throw error;

        }




        const nextAvatarUrl =
            avatar_url === undefined
            ? currentUser.rows[0].avatar_url
            : avatar_url ?? null;



        const nextAvatarPublicId =
            avatar_public_id === undefined
            ? currentUser.rows[0].avatar_public_id
            : avatar_public_id ?? null;





        const updated =
            await client.query(
                `
                UPDATE users
                SET
                    name = $1,
                    avatar_url = $2,
                    avatar_public_id = $4
                WHERE id = $3
                RETURNING
                    id,
                    name,
                    username,
                    avatar_url,
                    timezone,
                    streak_current,
                    streak_best,
                    avatar_public_id
                `,
                [
                    name.trim(),
                    nextAvatarUrl,
                    userId,
                    nextAvatarPublicId
                ]
            );





        if(updated.rowCount === 0){

            const error =
                new Error("User not found");

            error.status = 404;

            throw error;

        }





        await syncFirebaseProfileIfLinked(
            client,
            userId,
            {
                displayName:
                    updated.rows[0].name,

                photoURL:
                    updated.rows[0].avatar_url
            }
        );




        await client.query("COMMIT");



        return updated.rows[0];



    }catch(error){

        await client.query("ROLLBACK");
        throw error;

    }finally{

        client.release();

    }

}



export async function updateUserPassword({
    userId,
    currentPassword,
    newPassword
}) {

    const found = await pool.query(
        `
        SELECT password
        FROM users
        WHERE id = $1
        `,
        [userId]
    );


    if(found.rowCount === 0){
        throw new Error("USER_NOT_FOUND");
    }


    const valid =
        await bcrypt.compare(
            currentPassword,
            found.rows[0].password
        );


    if(!valid){
        throw new Error("INVALID_PASSWORD");
    }



    const hashed =
        await bcrypt.hash(newPassword,10);



    await pool.query(
        `
        UPDATE users
        SET password = $1
        WHERE id = $2
        `,
        [
            hashed,
            userId
        ]
    );


    return true;
}






export async function deleteUserByUsername({
    username,
    authUserId
}){


    const found = await pool.query(
        `
        SELECT id
        FROM users
        WHERE username = $1
        `,
        [
            username
        ]
    );


    if(found.rowCount === 0){
        throw new Error("USER_NOT_FOUND");
    }


    const userId =
        found.rows[0].id;



    if(userId !== authUserId){
        throw new Error("UNAUTHORIZED");
    }



    await pool.query(
        `
        DELETE FROM users
        WHERE id = $1
        `,
        [
            authUserId
        ]
    );


    return true;
}








export async function updateUserActivity({
    userId,
    timezone
}){


    const activeDate =
        new Date();



    const result =
        await pool.query(
            `
            UPDATE users
            SET
                timezone = $1,
                active_date = $2
            WHERE id = $3

            RETURNING
                username,
                timezone,
                active_date
            `,
            [
                timezone,
                activeDate,
                userId
            ]
        );



    if(result.rowCount === 0){
        throw new Error("USER_NOT_FOUND");
    }



    return result.rows[0];

}





export async function updateUserSettings({

    userId,

    email,
    email_enabled,

    whatsapp_number,
    whatsapp_enabled

}){


    const client =
        await pool.connect();



    try{


        await client.query(
            "BEGIN"
        );



        if(email !== undefined){


            const result =
                await updateContact(
                    client,
                    {
                        userId,
                        type:"email",
                        value:email,
                        enabled:email_enabled
                    }
                );



            if(result.changed){


                await syncFirebaseEmail(
                    client,
                    userId,
                    email
                );


            }


        }



        if(whatsapp_number !== undefined){


            await updateContact(
                client,
                {
                    userId,
                    type:"whatsapp",
                    value:whatsapp_number,
                    enabled:whatsapp_enabled
                }
            );


        }





        const user =
            await getUserProfile(
                client,
                userId
            );




        await client.query(
            "COMMIT"
        );



        return user;



    }catch(err){


        await client.query(
            "ROLLBACK"
        );


        throw err;



    }finally{


        client.release();

    }


}