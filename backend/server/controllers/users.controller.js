import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../../shared/databases/db.js";
import firebase from "../middleware/firebase.js";
import ENV from "../../shared/config.js";
import { copyRemoteAvatarToR2 } from "../helpers/avatar-storage.helper.js";

import { updateUserProfile, getUserProfile , 
      updateUserPassword,updateUserActivity, 
     deleteUserByUsername,updateUserSettings
    
} from "../services/users.service.js";

const isProd = ENV.NODE_ENV === "production";
const isHttpsApi = ENV.VITE_API_URL?.startsWith("https://");





// async function getFirebaseProviderUid(client, userId) {
//   const result = await client.query(
//     `
//     SELECT provider_user_id
//     FROM user_auth_providers
//     WHERE user_id = $1
//       AND provider = 'firebase'
//     LIMIT 1
//     `,
//     [userId]
//   );

//   return result.rowCount > 0 ? result.rows[0].provider_user_id : null;
// }

// async function syncFirebaseProfileIfLinked(client, userId, profile) {
//   const firebaseUid = await getFirebaseProviderUid(client, userId);

//   if (!firebaseUid) {
//     return;
//   }

//   const payload = {};

//   if (profile.displayName !== undefined) {
//     payload.displayName = profile.displayName || undefined;
//   }

//   if (profile.photoURL !== undefined) {
//     payload.photoURL = profile.photoURL || undefined;
//   }

//   if (Object.keys(payload).length === 0) {
//     return;
//   }

//   await firebase.auth().updateUser(firebaseUid, payload);
// }

// export async function signUp(req, res) {
//   const client = await pool.connect();

//   try {
//     const { name, username, email, password } = req.validatedUser;
//     const { timezone } = req.body;

//     await client.query("BEGIN");

//     const checkUsername = await client.query(
//       `SELECT 1 FROM users WHERE username = $1`,
//       [username]
//     );

//     if (checkUsername.rowCount > 0) {
//       await client.query("ROLLBACK");
//       return res.status(409).json({
//         ok: false,
//         message: "User already exists",
//         errors: { username: "Username is already taken" },
//       });
//     }

//     const checkEmail = await client.query(
//       `SELECT 1 FROM contacts WHERE contact_type='email' and contact_value  = $1`,
//       [email]
//     );

//     if (checkEmail.rowCount > 0) {
//       await client.query("ROLLBACK");
//       return res.status(409).json({
//         ok: false,
//         message: "User already exists",
//         errors: { email: "Email is already taken" },
//       });
//     }

//     const passwordHashed = await bcrypt.hash(password, 10);

//     const created = await client.query(
//       `
//         INSERT INTO users (username, password, name, timezone)
//         VALUES ($1, $2, $3, $4)
//         RETURNING id, name, username, signup_date, timezone
//       `,
//       [username, passwordHashed, name, timezone || "UTC"]
//     );

//     const newUser = created.rows[0];

//     await upsertEmailContact( newUser.id, email, false, true);

//     await client.query("COMMIT");

//     const token = jwt.sign({ userId: newUser.id }, ENV.JWT_SECRET, {
//       expiresIn: "7d",
//     });

//     res.cookie("token", token, getCookieOptions());

//     return res.status(201).json(toUser(newUser));
//   } catch (error) {
//     await client.query("ROLLBACK");
//     console.error("SIGNUP ERROR:", error);
//     return res.status(500).json({ ok: false, message: error.message });
//   } finally {
//     client.release();
//   }
// }

// export async function signIn(req, res) {
//   const { username, password } = req.validatedUser;
//   const client = await pool.connect();

//   if (!username || !password) {
//     return res.status(400).json({
//       ok: false,
//       message: "Email and password are required",
//     });
//   }

//   try {
//     await client.query("BEGIN");

//     const userResult = await client.query(
//       `
//       SELECT
//         u.id,
//         u.name,
//         u.avatar_url,
//         u.password,
//         c.contact_value AS email,
//         c.is_verified
//       FROM users u
//       JOIN contacts c
//       ON c.user_id = u.id
//       AND c.contact_type = 'email'
//       WHERE LOWER(c.contact_value) = LOWER($1) OR u.username= $1
//       LIMIT 1
//       `,
//       [username]
//     );

//     if (userResult.rowCount === 0) {
//       await client.query("ROLLBACK");
//       return res.status(401).json({
//         ok: false,
//         message: `Invalid email or password =>username : ${username} / `,
//       });
//     }

//     const user = userResult.rows[0];
//     const isValidPassword = await bcrypt.compare(password, user.password);

//     if (!isValidPassword) {
//       await client.query("ROLLBACK");
//       return res.status(401).json({
//         ok: false,
//         message: "Invalid email or password",
//       });
//     }

//     const firebaseProviderResult = await client.query(
//       `
//       SELECT provider_user_id
//       FROM user_auth_providers
//       WHERE user_id = $1 AND provider = 'firebase'
//       LIMIT 1
//       `,
//       [user.id]
//     );

//     let firebaseUid = null;

//     if (firebaseProviderResult.rowCount > 0) {
//       firebaseUid = firebaseProviderResult.rows[0].provider_user_id;
//     } else {
//       let firebaseUser;

//       try {
//         firebaseUser = await firebase.auth().getUserByEmail(user.email);
//       } catch (err) {
//         if (err.code === "auth/user-not-found") {
//           firebaseUser = await firebase.auth().createUser({
//             email: user.email,
//             password,
//             emailVerified: user.is_verified,
//             displayName: user.name || undefined,
//             photoURL: user.avatar_url || undefined,
//           });
//         } else {
//           throw err;
//         }
//       }

//       firebaseUid = firebaseUser.uid;

//       await client.query(
//         `
//         INSERT INTO user_auth_providers (user_id, provider, provider_user_id)
//         VALUES ($1, 'firebase', $2)
//         ON CONFLICT (provider, provider_user_id) DO NOTHING
//         `,
//         [user.id, firebaseUid]
//       );
//     }

//     await client.query("COMMIT");
//     const token = jwt.sign({ userId: user.id }, ENV.JWT_SECRET, {
//       expiresIn: "7d",
//     });

//     res.cookie("token", token, getCookieOptions());
//     return res.json({ message: "Login successful" });
//   } catch (err) {
//     console.error("SIGNIN ERROR:", err);
//     return res.status(500).json({ message: "Server error" });
//   } finally {
//     client.release();
//   }
// }


// export async function logout(req, res) {
//   try {
//     res.clearCookie("token", getCookieOptions());
//     return res.json({ message: "Logged out" });
//   } catch (error) {
//     console.error("LOGOUT ERROR:", error.message);
//     return res.status(500).json({ message: error.message });
//   }
// }


// export async function signInWithFirebase(req, res) {
//   const client = await pool.connect();

//   try {
//     const { token } = req.body;

//     if (!token) {
//       return res.status(400).json({
//         ok: false,
//         message: "Firebase token is required",
//       });
//     }

//     let decoded;

//     try {
//       decoded = await firebase.auth().verifyIdToken(token);
//     } catch (verifyError) {
//       console.error("firebase token verification error:", verifyError);
//       return res.status(401).json({
//         ok: false,
//         message: verifyError?.errorInfo?.message || verifyError?.message || "Invalid Firebase token",
//       });
//     }

//     const firebaseUid = decoded.uid;
//     const email = decoded.email || null;
//     const name = decoded.name || null;
//     const avatar = decoded.picture || null;
//     let username = email ? email.split("@")[0] : "user";

//     username = username + "_" + firebaseUid.slice(0, 6);

//     await client.query("BEGIN");

//     let userId;

//     const authResult = await client.query(
//       `
//       SELECT user_id
//       FROM user_auth_providers
//       WHERE provider = 'firebase' AND provider_user_id = $1
//       LIMIT 1
//       `,
//       [firebaseUid]
//     );

//     if (authResult.rowCount > 0) {
//       userId = authResult.rows[0].user_id;
//     } else {
//       let existingUser = { rowCount: 0, rows: [] };

//       if (email) {
//         existingUser = await client.query(
//           `
//           SELECT user_id
//           FROM contacts
//           WHERE contact_type = 'email' AND LOWER(contact_value) = LOWER($1)
//           LIMIT 1
//           `,
//           [email]
//         );
//       }

//       if (existingUser.rowCount > 0) {
//         userId = existingUser.rows[0].user_id;

//         if (avatar) {
//           const currentProfile = await client.query(
//             `
//             SELECT avatar_url
//             FROM users
//             WHERE id = $1
//             LIMIT 1
//             `,
//             [userId]
//           );

//           if (currentProfile.rowCount > 0 && !currentProfile.rows[0].avatar_url) {
//             try {
//               const uploadedAvatar = await copyRemoteAvatarToR2({
//                 userId,
//                 url: avatar,
//               });

//               await client.query(
//                 `
//                 UPDATE users
//                 SET avatar_url = $1,
//                     avatar_public_id = $2
//                 WHERE id = $3
//                 `,
//                 [uploadedAvatar?.publicUrl ?? null, uploadedAvatar?.objectKey ?? null, userId]
//               );
//             } catch (avatarError) {
//               console.error("firebase avatar sync error:", avatarError);
//             }
//           }
//         }
//       } else {
//         const insertedUser = await client.query(
//           `
//           INSERT INTO users (name, username, password)
//           VALUES ($1, $2, 'new_password_firebase')
//           RETURNING id
//           `,
//           [name, username]
//         );

//         userId = insertedUser.rows[0].id;

//         let storedAvatarUrl = null;
//         let storedAvatarPublicId = null;

//         if (avatar) {
//           try {
//             const uploadedAvatar = await copyRemoteAvatarToR2({
//               userId,
//               url: avatar,
//             });

//             storedAvatarUrl = uploadedAvatar?.publicUrl ?? null;
//             storedAvatarPublicId = uploadedAvatar?.objectKey ?? null;
//           } catch (avatarError) {
//             console.error("firebase avatar import error:", avatarError);
//           }
//         }

//         await client.query(
//           `
//           UPDATE users
//           SET avatar_url = $1,
//               avatar_public_id = $2
//           WHERE id = $3
//           RETURNING id
//           `,
//           [storedAvatarUrl, storedAvatarPublicId, userId]
//         );

//         if (email) {
//           await client.query(
//             `
//             INSERT INTO contacts (user_id, contact_type, contact_value, is_verified)
//             VALUES ($1, 'email', $2, true)
//             `,
//             [userId, email]
//           );
//         }
//       }

//       await client.query(
//         `
//         INSERT INTO user_auth_providers (user_id, provider, provider_user_id)
//         VALUES ($1, 'firebase', $2)
//         ON CONFLICT (provider, provider_user_id) DO NOTHING
//         `,
//         [userId, firebaseUid]
//       );
//     }

//     await client.query("COMMIT");

//     const appToken = jwt.sign(
//       { userId },
//       ENV.JWT_SECRET,
//       { expiresIn: "7d" }
//     );

//     res.cookie("token", appToken, getCookieOptions());

//     return res.json({
//       ok: true,
//       message: "Firebase sign in successful",
//       userId,
//     });
//   } catch (err) {
//     await client.query("ROLLBACK");
//     console.error("firebase signin error:", err);

//     return res.status(401).json({
//       ok: false,
//       message: err?.message || "Firebase sign in failed",
//     });
//   } finally {
//     client.release();
//   }
// }

// export async function getProfile(req, res) {
//   try {
//     const userId = req.user.userId;

//     const userRes = await pool.query(
//       `
//       SELECT
//         id,
//         name,
//         username,
//         avatar_url,
//         timezone,
//         streak_current,
//         streak_best,
//         avatar_public_id
//       FROM users
//       WHERE id = $1
//       `,
//       [userId]
//     );

//     if (userRes.rowCount === 0) {
//       return res.status(404).json({ message: "User not found" });
//     }

//     const contactsRes = await pool.query(
//       `
//       SELECT
//         contact_type,
//         contact_value,
//         is_verified,
//         is_enabled
//       FROM contacts
//       WHERE user_id = $1
//       `,
//       [userId]
//     );

//     const contacts = contactsRes.rows.map((c) => ({
//       type: c.contact_type,
//       value: c.contact_value,
//       verified: c.is_verified,
//       enabled: c.is_enabled,
//     }));

//     const user = userRes.rows[0];
//     user.contacts = contacts;

//     return res.json( user );
//   } catch (error) {
//     console.error("PROFILE ERROR:", error.message);
//     return res.status(500).json({ message: error.message });
//   }
// }



export async function getProfile(req,res){

    try{


        const userId =
            req.user.userId;



        const user =
            await getUserProfile(userId);



        if(!user){

            return res.status(404).json({
                message:"User not found"
            });

        }



        return res.json(user);



    }catch(error){


        console.error(
            "PROFILE ERROR:",
            error.message
        );


        return res.status(500).json({
            message:error.message
        });

    }

}


// export async function updateProfile(req, res) {
//   const client = await pool.connect();

//   try {
//     const userId = req.user.userId;
//     const { name, avatar_url, avatar_public_id } = req.body;

//     if (!name || name.trim().length < 2) {
//       return res.status(400).json({
//         ok: false,
//         errors: { name: "Name is too short" },
//       });
//     }

//     await client.query("BEGIN");

//     const currentUser = await client.query(
//       `
//       SELECT avatar_url, avatar_public_id
//       FROM users
//       WHERE id = $1
//       LIMIT 1
//       `,
//       [userId]
//     );

//     if (currentUser.rowCount === 0) {
//       await client.query("ROLLBACK");
//       return res.status(404).json({ ok: false, message: "User not found" });
//     }

//     const nextAvatarUrl =
//       avatar_url === undefined ? currentUser.rows[0].avatar_url : avatar_url ?? null;
//     const nextAvatarPublicId =
//       avatar_public_id === undefined
//         ? currentUser.rows[0].avatar_public_id
//         : avatar_public_id ?? null;

//     const updated = await client.query(
//       `
//         UPDATE users
//         SET
//           name = $1,
//           avatar_url = $2,
//           avatar_public_id = $4
//         WHERE id = $3
//         RETURNING
//           id,
//           name,
//           username,
//           avatar_url,
//           timezone,
//           streak_current,
//           streak_best,
//           avatar_public_id
//       `,
//       [name.trim(), nextAvatarUrl, userId, nextAvatarPublicId]
//     );

//     if (updated.rowCount === 0) {
//       await client.query("ROLLBACK");
//       return res.status(404).json({ ok: false, message: "User not found" });
//     }

//     await syncFirebaseProfileIfLinked(client, userId, {
//       displayName: updated.rows[0].name,
//       photoURL: updated.rows[0].avatar_url,
//     });

//     await client.query("COMMIT");

//     return res.json(updated.rows[0]);
//   } catch (err) {
//     await client.query("ROLLBACK");
//     console.error("PROFILE UPDATE ERROR:", err);
//     return res.status(500).json({ ok: false, message: err.message });
//   } finally {
//     client.release();
//   }
// }


export async function updateProfile(req,res){

    try{


        const {
            name,
            avatar_url,
            avatar_public_id

        } = req.body;




        if(!name || name.trim().length < 2){

            return res.status(400)
            .json({

                ok:false,

                errors:{
                    name:"Name is too short"
                }

            });

        }





        const updated =
            await updateUserProfile(
                req.user.userId,
                {
                    name,
                    avatar_url,
                    avatar_public_id
                }
            );




        return res.json(updated);



    }catch(error){


        console.error(
            "PROFILE UPDATE ERROR:",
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


// export async function updatePassword(req, res) {
//   try {
//     const userId = req.user.userId;
//     const { currentPassword, newPassword } = req.body;

//     if (!currentPassword) {
//       return res.status(400).json({
//         ok: false,
//         errors: { currentPassword: "Required" },
//       });
//     }

//     if (!newPassword || newPassword.length < 8) {
//       return res.status(400).json({
//         ok: false,
//         errors: { newPassword: "Min 8 characters" },
//       });
//     }

//     const found = await pool.query(
//       `SELECT password FROM users WHERE id = $1`,
//       [userId]
//     );

//     if (found.rowCount === 0) {
//       return res.status(404).json({ ok: false, message: "User not found" });
//     }

//     const ok = await bcrypt.compare(currentPassword, found.rows[0].password);

//     if (!ok) {
//       return res.status(401).json({
//         ok: false,
//         errors: { currentPassword: "Incorrect password" },
//       });
//     }

//     const hashed = await bcrypt.hash(newPassword, 10);

//     await pool.query(`UPDATE users SET password = $1 WHERE id = $2`, [
//       hashed,
//       userId,
//     ]);

//     return res.json({ ok: true, message: "Password updated" });
//   } catch (err) {
//     console.error("PASSWORD UPDATE ERROR:", err);
//     return res.status(500).json({ ok: false, message: err.message });
//   }
// }


// export async function deleteUser(req, res) {
//   try {
//     const { username } = req.params;
//     const authUserId = req.user?.userId;

//     const found = await pool.query(
//       `SELECT id FROM users WHERE username = $1`,
//       [username]
//     );

//     if (found.rowCount === 0) {
//       return res.status(404).json({ message: "User not found" });
//     }

//     if (found.rows[0].id !== authUserId) {
//       return res.status(403).json({ message: "Unauthorized" });
//     }

//     await pool.query(`DELETE FROM users WHERE id = $1`, [authUserId]);

//     return res.json({ ok: true, message: "User deleted" });
//   } catch (err) {
//     console.error("DELETE USER ERROR:", err.message);
//     return res.status(500).json({ message: "Server error" });
//   }
// }

// export async function updateUserData(req, res) {
//   try {
//     const userId = req.user?.userId;
//     const { timezone } = req.body;

//     if (!timezone) {
//       return res.status(400).json({ error: "timezone is required" });
//     }

//     const activeDate = new Date();

//     const result = await pool.query(
//       `
//         UPDATE users
//         SET
//           timezone = $1,
//           active_date = $2
//         WHERE id = $3
//         RETURNING username, timezone, active_date
//       `,
//       [timezone, activeDate, userId]
//     );

//     if (result.rowCount === 0) {
//       return res.status(404).json({ error: "User not found" });
//     }

//     return res.json(result.rows[0]);
//   } catch (err) {
//     console.error("UPDATE USER DATA ERROR:", err);
//     return res.status(500).json({ error: "Server error" });
//   }
// }








export async function updatePassword(req,res){

    try{

        const userId =
            req.user.userId;


        const {
            currentPassword,
            newPassword
        } = req.body;



        if(!currentPassword){

            return res.status(400).json({
                ok:false,
                errors:{
                    currentPassword:"Required"
                }
            });

        }



        if(!newPassword || newPassword.length < 8){

            return res.status(400).json({
                ok:false,
                errors:{
                    newPassword:"Min 8 characters"
                }
            });

        }



        await updateUserPassword({
            userId,
            currentPassword,
            newPassword
        });



        return res.json({
            ok:true,
            message:"Password updated"
        });



    }catch(err){


        if(err.message==="USER_NOT_FOUND"){

            return res.status(404).json({
                ok:false,
                message:"User not found"
            });

        }



        if(err.message==="INVALID_PASSWORD"){

            return res.status(401).json({
                ok:false,
                errors:{
                    currentPassword:"Incorrect password"
                }
            });

        }



        console.error(
            "PASSWORD UPDATE ERROR:",
            err
        );


        return res.status(500).json({
            ok:false,
            message:err.message
        });

    }

}




export async function deleteUser(req,res){

    try{

        const {
            username
        } = req.params;


        const authUserId =
            req.user?.userId;



        await deleteUserByUsername({
            username,
            authUserId
        });



        return res.json({
            ok:true,
            message:"User deleted"
        });



    }catch(err){


        if(err.message==="USER_NOT_FOUND"){

            return res.status(404).json({
                message:"User not found"
            });

        }



        if(err.message==="UNAUTHORIZED"){

            return res.status(403).json({
                message:"Unauthorized"
            });

        }



        console.error(
            "DELETE USER ERROR:",
            err
        );


        return res.status(500).json({
            message:"Server error"
        });

    }

}





export async function updateUserData(req,res){

    try{

        const userId =
            req.user?.userId;


        const {
            timezone
        } = req.body;



        if(!timezone){

            return res.status(400).json({
                error:"timezone is required"
            });

        }




        const updated =
            await updateUserActivity({
                userId,
                timezone
            });




        return res.json(updated);



    }catch(err){


        if(err.message==="USER_NOT_FOUND"){

            return res.status(404).json({
                error:"User not found"
            });

        }



        console.error(
            "UPDATE USER DATA ERROR:",
            err
        );


        return res.status(500).json({
            error:"Server error"
        });

    }

}


// export async function updateSettings(req, res) {
//   const client = await pool.connect();

//   try {
//     const userId = req.user.userId;
//     const {
//       email,
//       email_enabled,
//       whatsapp_number,
//       whatsapp_enabled,
//     } = req.body;

//     await client.query("BEGIN");

//     if (email !== undefined) {
//       const normalizedEmail = String(email).trim().toLowerCase();

//       if (!normalizedEmail) {
//         await client.query("ROLLBACK");
//         return res.status(400).json({
//           ok: false,
//           errors: { email: "Email is required" },
//         });
//       }

//       const emailExists = await client.query(
//         `
//         SELECT user_id
//         FROM contacts
//         WHERE contact_type = 'email'
//           AND contact_value = $1
//           AND user_id <> $2
//         LIMIT 1
//         `,
//         [normalizedEmail, userId]
//       );

//       if (emailExists.rowCount > 0) {
//         await client.query("ROLLBACK");
//         return res.status(409).json({
//           ok: false,
//           errors: { email: "Email is already used" },
//         });
//       }

//       const currentEmail = await client.query(
//         `
//         SELECT contact_value, is_verified
//         FROM contacts
//         WHERE user_id = $1
//           AND contact_type = 'email'
//         LIMIT 1
//         `,
//         [userId]
//       );

//       const emailChanged =
//         currentEmail.rowCount === 0 ||
//         currentEmail.rows[0].contact_value !== normalizedEmail;

//       const firebaseAuthRes = await client.query(
//         `
//         SELECT provider_user_id
//         FROM user_auth_providers
//         WHERE user_id = $1
//           AND provider = 'firebase'
//         LIMIT 1
//         `,
//         [userId]
//       );

//       if (emailChanged && firebaseAuthRes.rowCount > 0) {
//         const firebaseUid = firebaseAuthRes.rows[0].provider_user_id;

//         await firebase.auth().updateUser(firebaseUid, {
//           email: normalizedEmail,
//           emailVerified: false,
//         });
//       }

//       await client.query(
//         `
//         INSERT INTO contacts (
//           user_id,
//           contact_type,
//           contact_value,
//           is_verified,
//           is_enabled
//         )
//         VALUES ($1, 'email', $2, $3, TRUE)
//         ON CONFLICT (user_id, contact_type)
//         DO UPDATE SET
//           contact_value = EXCLUDED.contact_value,
//           is_verified = CASE
//             WHEN contacts.contact_value <> EXCLUDED.contact_value
//             THEN FALSE
//             ELSE contacts.is_verified
//           END
//         `,
//         [userId, normalizedEmail, emailChanged ? false : true]
//       );
//     } else if (email_enabled !== undefined) {
//       await client.query(
//         `
//         UPDATE contacts
//         SET is_enabled = $1
//         WHERE user_id = $2
//           AND contact_type = 'email'
//         `,
//         [!!email_enabled, userId]
//       );
//     }

//     if (whatsapp_number !== undefined) {
//       const normalizedWhatsapp = String(whatsapp_number).trim();

//       if (!normalizedWhatsapp) {
//         await client.query(
//           `
//           DELETE FROM contacts
//           WHERE user_id = $1
//             AND contact_type = 'whatsapp'
//           `,
//           [userId]
//         );
//       } else {
//         const currentWhatsapp = await client.query(
//           `
//           SELECT contact_value
//           FROM contacts
//           WHERE user_id = $1 AND contact_type = 'whatsapp'
//           LIMIT 1
//           `,
//           [userId]
//         );

//         const whatsappChanged =
//           currentWhatsapp.rowCount === 0 ||
//           currentWhatsapp.rows[0].contact_value !== normalizedWhatsapp;

//         await client.query(
//           `
//           INSERT INTO contacts (
//             user_id,
//             contact_type,
//             contact_value,
//             is_verified,
//             is_enabled
//           )
//           VALUES (
//             $1,
//             'whatsapp',
//             $2,
//             $3,
//             COALESCE($4, FALSE)
//           )
//           ON CONFLICT (user_id, contact_type)
//           DO UPDATE SET
//             contact_value = EXCLUDED.contact_value,
//             is_verified = $3,
//             is_enabled = COALESCE($4, contacts.is_enabled)
//           `,
//           [
//             userId,
//             normalizedWhatsapp,
//             whatsappChanged ? false : true,
//             whatsapp_enabled,
//           ]
//         );
//       }
//     } else if (whatsapp_enabled !== undefined) {
//       await client.query(
//         `
//         UPDATE contacts
//         SET is_enabled = $1
//         WHERE user_id = $2
//           AND contact_type = 'whatsapp'
//         `,
//         [!!whatsapp_enabled, userId]
//       );
//     }

//     const userRes = await client.query(
//       `
//       SELECT
//         id,
//         name,
//         username,
//         avatar_url,
//         timezone,
//         streak_current,
//         streak_best,
//         avatar_public_id
//       FROM users
//       WHERE id = $1
//       `,
//       [userId]
//     );

//     const contactsRes = await client.query(
//       `
//       SELECT
//         contact_type,
//         contact_value,
//         is_verified,
//         is_enabled
//       FROM contacts
//       WHERE user_id = $1
//       ORDER BY contact_type
//       `,
//       [userId]
//     );

//     await client.query("COMMIT");

//     const user = userRes.rows[0];
//     user.contacts = contactsRes.rows.map((c) => ({
//       type: c.contact_type,
//       value: c.contact_value,
//       verified: c.is_verified,
//       enabled: c.is_enabled,
//     }));

//     return res.json({ ok: true, user });
//   } catch (err) {
//     await client.query("ROLLBACK");
//     console.error("SETTINGS UPDATE ERROR:", err);
//     return res.status(500).json({
//       ok: false,
//       message: "Failed to update settings",
//     });
//   } finally {
//     client.release();
//   }
// }


export async function updateSettings(req, res){

    try{

        const userId =
            req.user.userId;


        const user =
            await updateUserSettings(
                {
                    userId,
                    ...req.body
                }
            );


        return res.json({
            ok:true,
            user
        });


    }catch(err){


        console.error(
            "UPDATE SETTINGS ERROR",
            err
        );


        return res.status(400)
        .json({
            ok:false,
            message:err.message
        });

    }

}