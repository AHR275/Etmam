import bcrypt from "bcrypt";
import pool from "../../shared/databases/db.js";
import {   findUserByEmail , syncUserAvatar , createFirebaseUser} from "../helpers/auth.helper.js";

import firebase from "../middleware/firebase.js";


// import { pool } from "../../database/pool.js";

import {
    upsertEmailContact
} from "../helpers/auth.helper.js";








export async function signupUser(data){


    const client =
        await pool.connect();


    try{


        await client.query(
            "BEGIN"
        );



        const {
            name,
            username,
            email,
            password,
            timezone
        } = data;



        const usernameCheck =
            await client.query(
                `
                SELECT 1
                FROM users
                WHERE username=$1
                `,
                [
                    username
                ]
            );



        if(usernameCheck.rowCount){

            throw {
                status:409,
                message:
                "Username already taken"
            };

        }



        const emailCheck =
            await client.query(
                `
                SELECT 1
                FROM contacts
                WHERE contact_type='email'
                AND contact_value=$1
                `,
                [
                    email
                ]
            );



        if(emailCheck.rowCount){

            throw {
                status:409,
                message:
                "Email already used"
            };

        }



        const hashed =
            await bcrypt.hash(
                password,
                10
            );



        const created =
            await client.query(
                `
                INSERT INTO users
                (
                    username,
                    password,
                    name,
                    timezone
                )

                VALUES($1,$2,$3,$4)

                RETURNING
                    id,
                    name,
                    username,
                    signup_date,
                    timezone

                `,
                [
                    username,
                    hashed,
                    name,
                    timezone || "UTC"
                ]
            );



        const user =
            created.rows[0];



        await upsertEmailContact(
            client,
            user.id,
            email,
            false,
            true
        );



        await client.query(
            "COMMIT"
        );


        return user;



    }catch(error){

        await client.query(
            "ROLLBACK"
        );

        throw error;


    }finally{

        client.release();

    }

}








export async function signinUser(data){


    const client =
        await pool.connect();


    try{


        await client.query(
            "BEGIN"
        );



        const {
            username,
            password
        }=data;




        const result =
            await client.query(
                `
                SELECT
                    u.id,
                    u.name,
                    u.avatar_url,
                    u.password,
                    c.contact_value email,
                    c.is_verified

                FROM users u

                JOIN contacts c

                ON c.user_id=u.id

                AND c.contact_type='email'

                WHERE
                LOWER(c.contact_value)=LOWER($1)
                OR u.username=$1

                LIMIT 1

                `,
                [
                    username
                ]
            );



        if(!result.rowCount){

            throw {

                status:401,

                message:
                "Invalid email or password"

            };

        }



        const user =
            result.rows[0];



        const valid =
            await bcrypt.compare(
                password,
                user.password
            );



        if(!valid){

            throw {

                status:401,

                message:
                "Invalid email or password"

            };

        }




        // await linkFirebaseProvider(
        //     client,
        //     user
        // );




        await client.query(
            "COMMIT"
        );



        return user;



    }catch(error){


        await client.query(
            "ROLLBACK"
        );

        throw error;


    }finally{

        client.release();

    }


}

export async function verifyFirebaseToken(token){

    try{

        const decoded =
            await firebase.auth()
            .verifyIdToken(token);


        return {
            uid: decoded.uid,
            email: decoded.email,
            name: decoded.name,
            avatar: decoded.picture
        };


    }catch(err){

        throw new Error(
            "Invalid Firebase token"
        );

    }

}




export async function linkFirebaseProvider(
    client,
    userId,
    firebaseUid
){

    await client.query(
        `
        INSERT INTO user_auth_providers
        (
            user_id,
            provider,
            provider_user_id
        )
        VALUES
        ($1,'firebase',$2)

        ON CONFLICT
        (provider,provider_user_id)
        DO NOTHING
        `,
        [
            userId,
            firebaseUid
        ]
    );

}

export async function getOrCreateFirebaseUser(
    client,
    firebaseUser
){

    const providerUser =
        await findUserByFirebaseProvider(
            client,
            firebaseUser.uid
        );


    if(providerUser){
        return providerUser.user_id;
    }



    const existingUser =
        await findUserByEmail(
            client,
            firebaseUser.email
        );


    if(existingUser){

        await syncUserAvatar(
            client,
            existingUser.user_id,
            firebaseUser.avatar
        );


        return existingUser.user_id;

    }



    return await createFirebaseUser(
        client,
        firebaseUser
    );

}


