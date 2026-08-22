import pool from "../../shared/databases/db.js";
import ENV from "../../shared/config.js";
import jwt from "jsonwebtoken"
import { verifyFirebaseToken, getOrCreateFirebaseUser ,linkFirebaseProvider,
        signupUser, signinUser
 } from "../services/auth.service.js";


import {
    getCookieOptions
} from "../utils/cookies.util.js";
import { toUser } from "../models/users.model.js";






export async function signUp(req,res){

    try{

        const {
            name,
            username,
            email,
            password
        } = req.validatedUser;


        const {
            timezone
        } = req.body;



        const user =
            await signupUser({
                name,
                username,
                email,
                password,
                timezone
            });



        const token =
            jwt.sign(
                {
                    userId:user.id
                },
                ENV.JWT_SECRET,
                {
                    expiresIn:"7d"
                }
            );



        res.cookie(
            "token",
            token,
            getCookieOptions()
        );



        return res
        .status(201)
        .json(user);



    }catch(error){


        console.error(
            "SIGNUP ERROR:",
            error
        );


        return res.status(
            error.status || 500
        )
        .json({

            ok:false,

            message:error.message

        });

    }

}





export async function signIn(req,res){

    try{


        const {
            username,
            password
        } = req.validatedUser;



        if(!username || !password){

            return res.status(400)
            .json({

                ok:false,

                message:
                "Email and password are required"

            });

        }



        const user =
            await signinUser({
                username,
                password
            });



        const token =
            jwt.sign(
                {
                    userId:user.id
                },
                ENV.JWT_SECRET,
                {
                    expiresIn:"7d"
                }
            );



        res.cookie(
            "token",
            token,
            getCookieOptions()
        );



        return res.json({

            message:
            "Login successful"

        });



    }catch(error){


        console.error(
            "SIGNIN ERROR:",
            error
        );


        return res.status(
            error.status || 500
        )
        .json({

            ok:false,

            message:error.message

        });

    }

}





export async function logout(req,res){

    try{


        res.clearCookie(
            "token",
            getCookieOptions()
        );


        return res.json({

            message:"Logged out"

        });


    }catch(error){

        return res.status(500)
        .json({

            message:error.message

        });

    }

}

export async function signInWithFirebase(req,res){

    const client = await pool.connect();

    try{

        const {token} = req.body;

        if(!token){
            return res.status(400).json({
                ok:false,
                message:"Firebase token is required"
            });
        }


        await client.query("BEGIN");


        const firebaseUser =
            await verifyFirebaseToken(token);


        const userId =
            await getOrCreateFirebaseUser(
                client,
                firebaseUser
            );


        await linkFirebaseProvider(
            client,
            userId,
            firebaseUser.uid
        );


        await client.query("COMMIT");



        const appToken =
            createAppToken(userId);


        res.cookie(
            "token",
            appToken,
            getCookieOptions()
        );


        return res.json({
            ok:true,
            message:"Firebase sign in successful",
            userId
        });


    }catch(err){

        await client.query("ROLLBACK");

        console.error(err);

        return res.status(500).json({
            ok:false,
            message:err.message
        });

    }finally{

        client.release();

    }

}