import {
    copyRemoteAvatarToR2
} from "./avatar-storage.helper.js";

import jwt from "jsonwebtoken";



export async function findUserByEmail(
    client,
    email
){

    if(!email){
        return null;
    }


    const result =
        await client.query(
        `
        SELECT user_id
        FROM contacts
        WHERE contact_type = 'email'
        AND LOWER(contact_value)=LOWER($1)
        LIMIT 1
        `,
        [
            email
        ]);


    if(result.rowCount===0){
        return null;
    }


    return result.rows[0].user_id;

}





export async function syncUserAvatar(
    client,
    userId,
    avatar
){

    if(!avatar){
        return;
    }



    const current =
        await client.query(
        `
        SELECT avatar_url
        FROM users
        WHERE id=$1
        LIMIT 1
        `,
        [
            userId
        ]);



    if(
        current.rowCount > 0 &&
        current.rows[0].avatar_url
    ){
        return;
    }



    try{


        const uploadedAvatar =
            await copyRemoteAvatarToR2({
                userId,
                url:avatar
            });



        await client.query(
        `
        UPDATE users
        SET avatar_url=$1,
            avatar_public_id=$2
        WHERE id=$3
        `,
        [
            uploadedAvatar?.publicUrl ?? null,
            uploadedAvatar?.objectKey ?? null,
            userId
        ]);



    }catch(error){

        console.error(
            "Firebase avatar sync error:",
            error
        );

        // keep original behavior:
        // avatar failure does not stop login

    }

}





export async function createFirebaseUser(
    client,
    {
        name,
        username,
        email,
        avatar,
        userId
    }
){


    const inserted =
        await client.query(
        `
        INSERT INTO users
        (
            name,
            username,
            password
        )
        VALUES
        ($1,$2,'new_password_firebase')

        RETURNING id
        `,
        [
            name,
            username
        ]);



    const newUserId =
        inserted.rows[0].id;



    let avatarUrl = null;
    let avatarPublicId = null;



    if(avatar){

        try{

            const uploadedAvatar =
                await copyRemoteAvatarToR2({
                    userId:newUserId,
                    url:avatar
                });


            avatarUrl =
                uploadedAvatar?.publicUrl ?? null;


            avatarPublicId =
                uploadedAvatar?.objectKey ?? null;


        }catch(error){

            console.error(
                "Firebase avatar import error:",
                error
            );

        }

    }




    await client.query(
    `
    UPDATE users
    SET avatar_url=$1,
        avatar_public_id=$2
    WHERE id=$3
    `,
    [
        avatarUrl,
        avatarPublicId,
        newUserId
    ]);




    if(email){

        await client.query(
        `
        INSERT INTO contacts
        (
            user_id,
            contact_type,
            contact_value,
            is_verified
        )
        VALUES
        ($1,'email',$2,true)
        `,
        [
            newUserId,
            email
        ]);

    }



    return newUserId;

}


export async function findUserByFirebaseProvider(
    client,
    firebaseUid
){

    const result =
        await client.query(
        `
        SELECT user_id
        FROM user_auth_providers
        WHERE provider = 'firebase'
        AND provider_user_id = $1
        LIMIT 1
        `,
        [
            firebaseUid
        ]);


    if(result.rowCount === 0){
        return null;
    }


    return result.rows[0].user_id;

}

export function createAppToken(userId){

    return jwt.sign(
        {
            userId
        },
        ENV.JWT_SECRET,
        {
            expiresIn:"7d"
        }
    );

}

export async function upsertEmailContact(client, userId, email, isVerified = false, isEnabled = true) {
  if (!email) return;

  await client.query(
    `
      INSERT INTO contacts (
        user_id,
        contact_type,
        contact_value,
        is_verified,
        is_enabled
      )
      VALUES ($1, 'email', $2, $3, $4)
      ON CONFLICT (user_id, contact_type)
      DO UPDATE SET
        contact_value = EXCLUDED.contact_value,
        is_verified = EXCLUDED.is_verified,
        is_enabled = EXCLUDED.is_enabled
    `,
    [userId, email, isVerified, isEnabled]
  );
}