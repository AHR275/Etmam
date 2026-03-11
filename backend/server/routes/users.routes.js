import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../../shared/databases/db.js";
import firebase from "../middleware/firebase.js";

import cloudinary, { upload } from "../../shared/databases/cloudinary.js";
import { toUser } from "../models/users.model.js";
import { validateSignup } from "../middleware/validateSignup.js";
import { validateSignin } from "../middleware/validateSignin.js";
import { requireAuth } from "../middleware/checkAuth.js";
import { sendVerification, verifyEmail } from "../controllers/email.controller.js";
import EmailVerified from "../../templates/emailVerified.js";
import ENV from "../../shared/config.js";

const UsersRoutes = express.Router();

const isProd = ENV.NODE_ENV === "production";

const cookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

async function upsertEmailContact(client, userId, email, isVerified = false, isEnabled = true) {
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

/* ----------------------------- SIGN UP ----------------------------- */

UsersRoutes.post("/signup", validateSignup, async (req, res) => {
  const client = await pool.connect();

  try {
    const { name, username, email, password } = req.validatedUser;
    const { timezone } = req.body;

    await client.query("BEGIN");

    const checkUsername = await client.query(
      `SELECT 1 FROM users WHERE username = $1`,
      [username]
    );

    if (checkUsername.rowCount > 0) {
      await client.query("ROLLBACK");
      return res.status(409).json({
        ok: false,
        message: "User already exists",
        errors: { username: "Username is already taken" },
      });
    }

    const checkEmail = await client.query(
      `SELECT 1 FROM contacts WHERE contact_type='email' and contact_value  = $1`,
      [email]
    );

    if (checkEmail.rowCount > 0) {
      await client.query("ROLLBACK");
      return res.status(409).json({
        ok: false,
        message: "User already exists",
        errors: { email: "Email is already taken" },
      });
    }

    const passwordHashed = await bcrypt.hash(password, 10);

    const created = await client.query(
      `
        INSERT INTO users (username, password, name, timezone)
        VALUES ($1, $2, $3, $4)
        RETURNING id, name, username, signup_date, timezone
      `,
      [username, passwordHashed, name, timezone || "UTC"]
    );

    const newUser = created.rows[0];

    await upsertEmailContact(
      client,
      newUser.id,
      email,
      false,
      true
    );

    await client.query("COMMIT");

    const token = jwt.sign({ userId: newUser.id }, ENV.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie("token", token, cookieOptions);

    return res.status(201).json(toUser(newUser));
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("SIGNUP ERROR:", error);
    return res.status(500).json({ ok: false, message: error.message });
  } finally {
    client.release();
  }
});

/* ----------------------------- SIGN IN ----------------------------- */

UsersRoutes.post("/signin", validateSignin, async (req, res) => {
  const { username, password } = req.validatedUser;
  const client = await pool.connect();

 if (!username || !password) {
      return res.status(400).json({
        ok: false,
        message: "Email and password are required",
      });
    }

    try{

    await client.query("BEGIN");

    // 1) Find user by email from contacts table
    const userResult = await client.query(
      `
      SELECT 
        u.id,
        u.name,
        u.avatar_url,
        u.password,
        
        c.contact_value AS email,
        c.is_verified 
      FROM users u
      JOIN contacts c
      ON c.user_id = u.id
      AND c.contact_type = 'email'
      WHERE LOWER(c.contact_value) = LOWER($1) OR u.username= $1
      LIMIT 1
      `,
      [username]
    );

    if (userResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(401).json({
        ok: false,
        message: `Invalid email or password =>username : ${username} / `,
      });
    }

    const user = userResult.rows[0];



    // 2) Verify local password
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      await client.query("ROLLBACK");
      return res.status(401).json({
        ok: false,
        message: "Invalid email or password",
      });
    }

    // 3) Check if Firebase provider is already linked
    const firebaseProviderResult = await client.query(
      `
      SELECT provider_user_id
      FROM user_auth_providers
      WHERE user_id = $1 AND provider = 'firebase'
      LIMIT 1
      `,
      [user.id]
    );

    let firebaseUid = null;

    if (firebaseProviderResult.rowCount > 0) {
      firebaseUid = firebaseProviderResult.rows[0].provider_user_id;
    } else {
      // 4) Create Firebase user if needed

      // First try to find existing Firebase user by email
      let firebaseUser;

      try {
        firebaseUser = await firebase.auth().getUserByEmail(user.email);
      } catch (err) {
        if (err.code === "auth/user-not-found") {
          firebaseUser = await firebase.auth().createUser({
            email: user.email,
            password:password, 
            emailVerified: user.is_verified,
            displayName: user.name || undefined,
            photoURL: user.avatar_url || undefined,
          });
        } else {
          throw err;
        }
      }

      firebaseUid = firebaseUser.uid;

      // 5) Store Firebase link in DB
      await client.query(
        `
        INSERT INTO user_auth_providers (user_id, provider, provider_user_id)
        VALUES ($1, 'firebase', $2)
        ON CONFLICT (provider, provider_user_id) DO NOTHING
        `,
        [user.id, firebaseUid]
      );
    }

    await client.query("COMMIT");
    const token = jwt.sign({ userId: user.id }, ENV.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie("token", token, cookieOptions);
    return res.json({ message: "Login successful" });
  } catch (err) {
    console.error("SIGNIN ERROR:", err);
    return res.status(500).json({ message: "Server error" });
  }
});



UsersRoutes.post("/signin/firebase", async (req, res) => {
  const client = await pool.connect();

  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        ok: false,
        message: "Firebase token is required",
      });
    }

    const decoded = await firebase.auth().verifyIdToken(token);

    const firebaseUid = decoded.uid;
    const email = decoded.email || null;
    const name = decoded.name || null;
    const avatar = decoded.picture || null;
   let username = email ? email.split("@")[0] : "user";

    username = username + "_" + firebaseUid.slice(0,6); 

    await client.query("BEGIN");

    let userId;

    const authResult = await client.query(
      `
      SELECT user_id
      FROM user_auth_providers
      WHERE provider = 'firebase' AND provider_user_id = $1
      LIMIT 1
      `,
      [firebaseUid]
    );

    if (authResult.rowCount > 0) {
      userId = authResult.rows[0].user_id;
    } else {
      let existingUser = { rowCount: 0, rows: [] };

      if (email) {
        existingUser = await client.query(
          `
          SELECT user_id
          FROM contacts
          WHERE contact_type = 'email' AND LOWER(contact_value) = LOWER($1)
          LIMIT 1
          `,
          [email]
        );
      }

      if (existingUser.rowCount > 0) {
        userId = existingUser.rows[0].user_id;
      } else {
        const newUser = await client.query(
          `
          INSERT INTO users (name,  avatar_url,username,password)
          VALUES ($1, $2,$3,'new_password_firebase')
          RETURNING id
          `,
          [name, avatar,username]
        );

        userId = newUser.rows[0].id;

        if (email) {
          await client.query(
            `
            INSERT INTO contacts (user_id, contact_type, contact_value, is_verified)
            VALUES ($1, 'email', $2, true)
            `,
            [userId, email]
          );
        }
      }

      await client.query(
        `
        INSERT INTO user_auth_providers (user_id, provider, provider_user_id)
        VALUES ($1, 'firebase', $2)
        ON CONFLICT (provider, provider_user_id) DO NOTHING
        `,
        [userId, firebaseUid]
      );
    }

    await client.query("COMMIT");

    const appToken = jwt.sign(
      { userId },
      ENV.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.cookie("token", appToken, cookieOptions);

    return res.json({
      ok: true,
      message: "Firebase sign in successful",
      userId,
    });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("firebase signin error:", err );

    return res.status(401).json({
      ok: false,
      message: "Firebase sign in failed",
    });
  } finally {
    client.release();
  }
});


/* ---------------------------- GET PROFILE --------------------------- */
UsersRoutes.get("/profile", requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;

    const userRes = await pool.query(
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
      [userId]
    );

    if (userRes.rowCount === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const contactsRes = await pool.query(
      `
      SELECT
        contact_type,
        contact_value,
        is_verified,
        is_enabled
      FROM contacts
      WHERE user_id = $1
      `,
      [userId]
    );

    const contacts = contactsRes.rows.map((c) => ({
      type: c.contact_type,
      value: c.contact_value,
      verified: c.is_verified,
      enabled: c.is_enabled,
    }));

    const user = userRes.rows[0];

    user.contacts = contacts;

    return res.json({ user });

  } catch (error) {
    console.error("PROFILE ERROR:", error.message);
    return res.status(500).json({ message: error.message });
  }
});
/* --------------------------- UPDATE PROFILE ------------------------- */

UsersRoutes.patch("/profile", requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { name, avatar_url, avatar_public_id } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({
        ok: false,
        errors: { name: "Name is too short" },
      });
    }

    const updated = await pool.query(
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
          email,
          avatar_url,
          timezone,
          email_verified,
          streak_current,
          streak_best,
          avatar_public_id
      `,
      [name.trim(), avatar_url ?? null, userId, avatar_public_id ?? null]
    );

    if (updated.rowCount === 0) {
      return res.status(404).json({ ok: false, message: "User not found" });
    }

    return res.json(updated.rows[0]);
  } catch (err) {
    console.error("PROFILE UPDATE ERROR:", err);
    return res.status(500).json({ ok: false, message: err.message });
  }
});

/* ---------------------------- UPDATE AVATAR ------------------------- */

UsersRoutes.put(
  "/profile/avatar",
  requireAuth,
  upload.single("image"),
  async (req, res) => {
    try {
      const userId = req.user?.userId;

      if (!req.file) {
        return res.status(400).json({ error: "Image file is required" });
      }

      const result = await cloudinary.uploader.upload(req.file.path, {
        public_id: `avatars/${userId}`,
        overwrite: true,
        invalidate: true,
      });

      return res.json(result);
    } catch (error) {
      console.error("UPLOAD ERROR:", error);
      return res.status(500).json({ error: error.message });
    }
  }
);

/* --------------------------- UPDATE PASSWORD ------------------------ */

UsersRoutes.patch("/password", requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword) {
      return res.status(400).json({
        ok: false,
        errors: { currentPassword: "Required" },
      });
    }

    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({
        ok: false,
        errors: { newPassword: "Min 8 characters" },
      });
    }

    const found = await pool.query(
      `SELECT password FROM users WHERE id = $1`,
      [userId]
    );

    if (found.rowCount === 0) {
      return res.status(404).json({ ok: false, message: "User not found" });
    }

    const ok = await bcrypt.compare(currentPassword, found.rows[0].password);

    if (!ok) {
      return res.status(401).json({
        ok: false,
        errors: { currentPassword: "Incorrect password" },
      });
    }

    const hashed = await bcrypt.hash(newPassword, 10);

    await pool.query(`UPDATE users SET password = $1 WHERE id = $2`, [
      hashed,
      userId,
    ]);

    return res.json({ ok: true, message: "Password updated" });
  } catch (err) {
    console.error("PASSWORD UPDATE ERROR:", err);
    return res.status(500).json({ ok: false, message: err.message });
  }
});

/* ------------------------------- LOGOUT ----------------------------- */

UsersRoutes.post("/logout", async (req, res) => {
  try {
    res.clearCookie("token", cookieOptions);
    return res.json({ message: "Logged out" });
  } catch (error) {
    console.error("LOGOUT ERROR:", error.message);
    return res.status(500).json({ message: error.message });
  }
});

/* ----------------------------- DELETE USER -------------------------- */

UsersRoutes.delete("/:username", requireAuth, async (req, res) => {
  try {
    const { username } = req.params;
    const authUserId = req.user?.userId;

    const found = await pool.query(
      `SELECT id FROM users WHERE username = $1`,
      [username]
    );

    if (found.rowCount === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    if (found.rows[0].id !== authUserId) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    await pool.query(`DELETE FROM users WHERE id = $1`, [authUserId]);

    return res.json({ ok: true, message: "User deleted" });
  } catch (err) {
    console.error("DELETE USER ERROR:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
});

/* --------------------------- UPDATE USER DATA ----------------------- */

UsersRoutes.put("/data", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.userId;
    const { timezone } = req.body;

    if (!timezone) {
      return res.status(400).json({ error: "timezone is required" });
    }

    const activeDate = new Date();

    const result = await pool.query(
      `
        UPDATE users
        SET
          timezone = $1,
          active_date = $2
        WHERE id = $3
        RETURNING username, timezone, active_date
      `,
      [timezone, activeDate, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.json(result.rows[0]);
  } catch (err) {
    console.error("UPDATE USER DATA ERROR:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

/* ----------------------------- UPDATE EMAIL ------------------------- */

UsersRoutes.patch("/email", requireAuth, async (req, res) => {
  const client = await pool.connect();

  try {
    const userId = req.user.userId;
    const { email } = req.body;

    if (!email || typeof email !== "string") {
      return res.status(400).json({
        ok: false,
        errors: { email: "Valid email is required" },
      });
    }

    await client.query("BEGIN");

    const duplicate = await client.query(
      `SELECT id FROM users WHERE email = $1 AND id <> $2`,
      [email, userId]
    );

    if (duplicate.rowCount > 0) {
      await client.query("ROLLBACK");
      return res.status(409).json({
        ok: false,
        errors: { email: "Email already used" },
      });
    }

    const result = await client.query(
      `
        UPDATE users
        SET
          email = $1,
          email_verified = FALSE,
          email_verified_at = NULL
        WHERE id = $2
        RETURNING id, email, email_verified
      `,
      [email, userId]
    );

    if (result.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ ok: false, message: "User not found" });
    }

    await upsertEmailContact(
      client,
      userId,
      result.rows[0].email,
      false,
      true
    );

    await client.query("COMMIT");

    return res.json({
      email: result.rows[0].email,
      email_verified: result.rows[0].email_verified,
    });
  } catch (err) {
    await client.query("ROLLBACK");

    if (err.code === "23505") {
      return res.status(409).json({
        ok: false,
        errors: { email: "Email already used" },
      });
    }

    console.error("UPDATE EMAIL ERROR:", err);
    return res.status(500).json({ message: "Server error" });
  } finally {
    client.release();
  }
});

/* -------------------------- Settings  ---------------------- */
UsersRoutes.patch("/settings", requireAuth, async (req, res) => {
  const client = await pool.connect();

  try {
    const userId = req.user.userId;
    const {
      email,
      email_enabled,
      whatsapp_number,
      whatsapp_enabled,
    } = req.body;

    await client.query("BEGIN");

  if (email !== undefined) {
  const normalizedEmail = String(email).trim().toLowerCase();

  if (!normalizedEmail) {
    await client.query("ROLLBACK");
    return res.status(400).json({
      ok: false,
      errors: { email: "Email is required" },
    });
  }

  const emailExists = await client.query(
    `
    SELECT user_id
    FROM contacts
    WHERE contact_type = 'email'
      AND contact_value = $1
      AND user_id <> $2
    LIMIT 1
    `,
    [normalizedEmail, userId]
  );

  if (emailExists.rowCount > 0) {
    await client.query("ROLLBACK");
    return res.status(409).json({
      ok: false,
      errors: { email: "Email is already used" },
    });
  }

  const currentEmail = await client.query(
    `
    SELECT contact_value, is_verified
    FROM contacts
    WHERE user_id = $1
      AND contact_type = 'email'
    LIMIT 1
    `,
    [userId]
  );

  const emailChanged =
    currentEmail.rowCount === 0 ||
    currentEmail.rows[0].contact_value !== normalizedEmail;

  // get firebase uid if user is linked to firebase auth
  const firebaseAuthRes = await client.query(
    `
    SELECT provider_user_id
    FROM user_auth_providers
    WHERE user_id = $1
      AND provider = 'firebase'
    LIMIT 1
    `,
    [userId]
  );

  // update firebase first
  if (emailChanged && firebaseAuthRes.rowCount > 0) {
    const firebaseUid = firebaseAuthRes.rows[0].provider_user_id;

    await firebase.auth().updateUser(firebaseUid, {
      email: normalizedEmail,
      emailVerified: false,
    });
  }

  await client.query(
    `
    INSERT INTO contacts (
      user_id,
      contact_type,
      contact_value,
      is_verified,
      is_enabled
    )
    VALUES ($1, 'email', $2, $3, TRUE)
    ON CONFLICT (user_id, contact_type)
    DO UPDATE SET
      contact_value = EXCLUDED.contact_value,
      is_verified = CASE
        WHEN contacts.contact_value <> EXCLUDED.contact_value
        THEN FALSE
        ELSE contacts.is_verified
      END
    `,
    [userId, normalizedEmail, emailChanged ? false : true]
  );
}

  if (whatsapp_number !== undefined) {
      const normalizedWhatsapp = String(whatsapp_number).trim();

      if (!normalizedWhatsapp) {
        await client.query(
          `
          DELETE FROM contacts
          WHERE user_id = $1
            AND contact_type = 'whatsapp'
          `,
          [userId]
        );
      } else {
        const currentWhatsapp = await client.query(
          `
          SELECT contact_value
          FROM contacts
          WHERE user_id = $1 AND contact_type = 'whatsapp'
          LIMIT 1
          `,
          [userId]
        );

        const whatsappChanged =
          currentWhatsapp.rowCount === 0 ||
          currentWhatsapp.rows[0].contact_value !== normalizedWhatsapp;

        await client.query(
          `
          INSERT INTO contacts (
            user_id,
            contact_type,
            contact_value,
            is_verified,
            is_enabled
          )
          VALUES (
            $1,
            'whatsapp',
            $2,
            $3,
            COALESCE($4, FALSE)
          )
          ON CONFLICT (user_id, contact_type)
          DO UPDATE SET
            contact_value = EXCLUDED.contact_value,
            is_verified = $3,
            is_enabled = COALESCE($4, contacts.is_enabled)
          `,
          [
            userId,
            normalizedWhatsapp,
            whatsappChanged ? false : true,
            whatsapp_enabled,
          ]
        );
      }
    } else if (whatsapp_enabled !== undefined) {
      await client.query(
        `
        UPDATE contacts
        SET is_enabled = $1
        WHERE user_id = $2
          AND contact_type = 'whatsapp'
        `,
        [!!whatsapp_enabled, userId]
      );
    }

    const userRes = await client.query(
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
      [userId]
    );

    const contactsRes = await client.query(
      `
      SELECT
        contact_type,
        contact_value,
        is_verified,
        is_enabled
      FROM contacts
      WHERE user_id = $1
      ORDER BY contact_type
      `,
      [userId]
    );

    await client.query("COMMIT");

    const user = userRes.rows[0];
    user.contacts = contactsRes.rows.map((c) => ({
      type: c.contact_type,
      value: c.contact_value,
      verified: c.is_verified,
      enabled: c.is_enabled,
    }));

    return res.json({ ok: true, user });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("SETTINGS UPDATE ERROR:", err);
    return res.status(500).json({
      ok: false,
      message: "Failed to update settings",
    });
  } finally {
    client.release();
  }
});


export default UsersRoutes;