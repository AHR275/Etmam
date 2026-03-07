import crypto from "crypto";
import pool from "../../shared/databases/db.js";
import ENV from "../../shared/config.js";

import { sendVerificationEmail } from "../middleware/sendVerificationEmail.js";
import { makeVerificationToken } from "../services/emailVerification.service.js";

/**
 * POST /users/send-verification
 * Call after signup, or for resend.
 */
export async function sendVerification(req, res) {
  const client = await pool.connect();

  try {
    const { userId, email, username, name } = req.body;

    if (!userId || !email) {
      return res.status(400).json({
        ok: false,
        message: "userId and email are required",
      });
    }

    const existingEmail = await client.query(
  `
  SELECT user_id
  FROM contacts
  WHERE contact_type = 'email'
    AND contact_value = $1
    AND user_id <> $2
  LIMIT 1
  `,
  [email, userId]
);

if (existingEmail.rowCount > 0) {
  return res.status(409).json({
    ok: false,
    errors: {
      email: "Email is already used by another account",
    },
  });
}

    

    const { token, tokenHash } = makeVerificationToken();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await client.query("BEGIN");

    await client.query(
      `
        DELETE FROM email_verification_tokens
        WHERE user_id = $1
          AND used_at IS NULL
      `,
      [userId]
    );

    await client.query(
      `
        INSERT INTO email_verification_tokens (user_id, token_hash, expires_at)
        VALUES ($1, $2, $3)
      `,
      [userId, tokenHash, expiresAt]
    );
    await client.query(
      `
      INSERT INTO contacts (user_id, contact_type, contact_value)
      VALUES ($1, 'email', $2)
      ON CONFLICT (user_id, contact_type)
      DO UPDATE SET
        contact_value = EXCLUDED.contact_value
      `,
      [userId, email]
    );

    await client.query("COMMIT");

    const verifyUrl = `${ENV.VITE_API_URL}/verifications/email/verify?token=${token}`;

    await sendVerificationEmail({
      to: email,
      name,
      verifyUrl,
      username,
    });

    return res.json({
      ok: true,
      message: "If that email exists, we sent a verification link.",
    });
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch {}

    console.error("SEND VERIFICATION ERROR:", error);
    return res.status(500).json({
      ok: false,
      message: "Failed to send verification email",
    });
  } finally {
    client.release();
  }
}

/**
 * GET /users/verify-email?token=...
 */
export async function verifyEmail(req, res) {
  const client = await pool.connect();

  try {
    const { token } = req.query;

    if (!token || typeof token !== "string") {
      return res.status(400).send("Missing token");
    }

    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const tokenResult = await client.query(
      `
        SELECT id, user_id, expires_at, used_at
        FROM email_verification_tokens
        WHERE token_hash = $1
        LIMIT 1
      `,
      [tokenHash]
    );

    if (tokenResult.rowCount === 0) {
      return res.status(400).send("Invalid link");
    }

    const record = tokenResult.rows[0];

    if (record.used_at) {
      return res.status(400).send("Link already used");
    }

    if (new Date(record.expires_at) < new Date()) {
      return res.status(400).send("Link expired");
    }

    await client.query("BEGIN");

    const markTokenUsed = await client.query(
      `
        UPDATE email_verification_tokens
        SET used_at = NOW()
        WHERE id = $1
          AND used_at IS NULL
        RETURNING id
      `,
      [record.id]
    );

    if (markTokenUsed.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(400).send("Link already used");
    }

    await client.query(
      `
        UPDATE users
        SET email_verified = TRUE,
            email_verified_at = NOW()
        WHERE id = $1
      `,
      [record.user_id]
    );

    await client.query(
      `
        UPDATE contacts
        SET is_verified = TRUE
        WHERE user_id = $1
          AND contact_type = 'email'
      `,
      [record.user_id]
    );

    await client.query("COMMIT");

    return res.redirect(`/verifications/email/verified`);
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch {}

    console.error("VERIFY EMAIL ERROR:", error);
    return res.status(500).send("Server error");
  } finally {
    client.release();
  }
}