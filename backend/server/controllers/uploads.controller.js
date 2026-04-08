import path from "node:path";
import crypto from "node:crypto";
import { PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";

import { r2 } from "../../shared/databases/r2.js";
import pool from "../../shared/databases/db.js";
import ENV from "../../shared/config.js";
import { getOwnedPlan, getOwnedPlanTask, touchPlan } from "../helpers/plans.helper.js";
import {
  isAllowedAvatarType,
  uploadAvatarBufferToR2,
} from "../helpers/avatar-storage.helper.js";

const ALLOWED = new Set([
  "image/png",
  "image/jpeg",
  "application/pdf",
  "text/plain",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
]);

export async function getTaskFiles(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user.userId;
    const { taskId } = req.query;

    if (!taskId) {
      return res.status(400).json({
        ok: false,
        error: "taskId is required",
      });
    }

    const taskCheck = await client.query(
      `
      SELECT id
      FROM tasks
      WHERE id = $1
        AND user_id = $2
      LIMIT 1
      `,
      [taskId, userId]
    );

    if (!taskCheck.rows.length) {
      return res.status(404).json({
        ok: false,
        error: "Task not found",
      });
    }

    const filesResult = await client.query(
      `
      SELECT
        id,
        task_id,
        object_key,
        file_name,
        mime_type,
        file_size,
        public_url,
        created_at
      FROM tasks_files
      WHERE task_id = $1
      ORDER BY created_at ASC
      `,
      [taskId]
    );

    return res.json(filesResult.rows);
  } catch (error) {
    console.error("getTaskFiles error:", error);
    return res.status(500).json({
      ok: false,
      error: "Failed to get task files",
    });
  } finally {
    client.release();
  }
}

export async function uploadTaskAttachment(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user.userId;
    const { taskId } = req.query;
    const file = req.file;
const originalFileName = Buffer.from(file.originalname, "latin1").toString("utf8");
    

    if (!taskId) {
      return res.status(400).json({
        ok: false,
        error: "taskId is required",
      });
    }

    if (!file) {
      return res.status(400).json({
        ok: false,
        error: "file is required",
      });
    }

    if (!ALLOWED.has(file.mimetype)) {
      return res.status(400).json({
        ok: false,
        error: "Unsupported file type",
      });
    }

    const taskCheck = await client.query(
      `
      SELECT id
      FROM tasks
      WHERE id = $1
        AND user_id = $2
      LIMIT 1
      `,
      [taskId, userId]
    );

    if (!taskCheck.rows.length) {
      return res.status(404).json({
        ok: false,
        error: "Task not found",
      });
    }

const ext = path.extname(originalFileName || "");
const objectKey = `tasks/${userId}/${taskId}/${Date.now()}-${crypto.randomUUID()}${ext}`;
    await r2.send(
      new PutObjectCommand({
        Bucket: ENV.R2_BUCKET_TASK_ATTACHMENTS,
        Key: objectKey,
        Body: file.buffer,
        ContentType: file.mimetype,
      })
    );

    const publicUrl = `${ENV.R2_PUBLIC_URL}/${objectKey}`;

    const inserted = await client.query(
      `
      INSERT INTO tasks_files (
        task_id,
        object_key,
        file_name,
        mime_type,
        file_size,
        public_url
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING
        id,
        task_id,
        object_key,
        file_name,
        mime_type,
        file_size,
        public_url,
        created_at
      `,
      [taskId, objectKey, originalFileName, file.mimetype, file.size, publicUrl]
    );

    return res.json({
      ok: true,
      file: inserted.rows[0],
    });
  } catch (error) {
    console.error("uploadTaskAttachment error:", error);
    return res.status(500).json({
      ok: false,
      error: "Upload failed",
    });
  } finally {
    client.release();
  }
}

export async function uploadAvatar(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user?.userId;
    const file = req.file;

    if (!userId) {
      return res.status(401).json({
        ok: false,
        error: "Unauthorized",
      });
    }

    if (!file) {
      return res.status(400).json({
        ok: false,
        error: "Image file is required",
      });
    }

    if (!isAllowedAvatarType(file.mimetype)) {
      return res.status(400).json({
        ok: false,
        error: "Unsupported image type",
      });
    }
    const { objectKey, publicUrl, bucketName } = await uploadAvatarBufferToR2({
      userId,
      buffer: file.buffer,
      contentType: file.mimetype,
      ext: path.extname(file.originalname ), 
    });

    await client.query(
      `
      UPDATE users
      SET avatar_url = $1
          
      WHERE id = $2
      `,
      [publicUrl,  userId]
    );
  
    
    
    return res.json({
      ok: true,
      secure_url: publicUrl,
      public_url: publicUrl,
      public_id: objectKey,
      object_key: objectKey,
      bucket: bucketName,
    });
    
  } catch (error) {
    console.error("uploadAvatar error:", error);
    return res.status(500).json({
      ok: false,
      error: error.message || "Avatar upload failed",
    });
  }finally {
    client.release();
  }
}

export async function deleteTaskAttachment(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user.userId;
    const { id } = req.query;

    const fileResult = await client.query(
      `
      SELECT tf.id, tf.object_key
      FROM tasks_files tf
      JOIN tasks t ON t.id = tf.task_id
      WHERE tf.id = $1
        AND t.user_id = $2
      LIMIT 1
      `,
      [id, userId]
    );

    if (!fileResult.rows.length) {
      return res.status(404).json({
        ok: false,
        error: "File not found",
      });
    }

    const { object_key } = fileResult.rows[0];

    await r2.send(
      new DeleteObjectCommand({
        Bucket: ENV.R2_BUCKET_TASK_ATTACHMENTS,
        Key: object_key,
      })
    );

    await client.query(
      `
      DELETE FROM tasks_files
      WHERE id = $1
      `,
      [id]
    );

    return res.json({ ok: true });
  } catch (error) {
    console.error("deleteTaskAttachment error:", error);
    return res.status(500).json({
      ok: false,
      error: "Delete failed",
    });
  } finally {
    client.release();
  }
}

export async function getPlanTaskFiles(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user.userId;
    const { planId, taskId } = req.query;

    if (!planId || !taskId) {
      return res.status(400).json({
        ok: false,
        error: "planId and taskId are required",
      });
    }

    const plan = await getOwnedPlan(client, planId, userId);
    if (!plan) {
      return res.status(404).json({
        ok: false,
        error: "Plan not found",
      });
    }

    const task = await getOwnedPlanTask(client, { planId, taskId, userId });
    if (!task) {
      return res.status(404).json({
        ok: false,
        error: "Plan task not found",
      });
    }

    const filesResult = await client.query(
      `
      SELECT
        id,
        plan_task_id,
        object_key,
        file_name,
        mime_type,
        file_size,
        public_url,
        created_at
      FROM plan_tasks_files
      WHERE plan_task_id = $1
      ORDER BY created_at ASC
      `,
      [taskId]
    );

    return res.json(filesResult.rows);
  } catch (error) {
    console.error("getPlanTaskFiles error:", error);
    return res.status(500).json({
      ok: false,
      error: "Failed to get plan task files",
    });
  } finally {
    client.release();
  }
}

export async function uploadPlanTaskAttachment(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user.userId;
    const { planId, taskId } = req.query;
    const file = req.file;
    const originalFileName = file
      ? Buffer.from(file.originalname, "latin1").toString("utf8")
      : "";

    if (!planId || !taskId) {
      return res.status(400).json({
        ok: false,
        error: "planId and taskId are required",
      });
    }

    if (!file) {
      return res.status(400).json({
        ok: false,
        error: "file is required",
      });
    }

    if (!ALLOWED.has(file.mimetype)) {
      return res.status(400).json({
        ok: false,
        error: "Unsupported file type",
      });
    }

    const plan = await getOwnedPlan(client, planId, userId);
    if (!plan) {
      return res.status(404).json({
        ok: false,
        error: "Plan not found",
      });
    }

    const task = await getOwnedPlanTask(client, { planId, taskId, userId });
    if (!task) {
      return res.status(404).json({
        ok: false,
        error: "Plan task not found",
      });
    }

    const ext = path.extname(originalFileName || "");
    const objectKey = `plan-tasks/${userId}/${planId}/${taskId}/${Date.now()}-${crypto.randomUUID()}${ext}`;

    await r2.send(
      new PutObjectCommand({
        Bucket: ENV.R2_BUCKET_TASK_ATTACHMENTS,
        Key: objectKey,
        Body: file.buffer,
        ContentType: file.mimetype,
      })
    );

    const publicUrl = `${ENV.R2_PUBLIC_URL}/${objectKey}`;

    const inserted = await client.query(
      `
      INSERT INTO plan_tasks_files (
        plan_task_id,
        object_key,
        file_name,
        mime_type,
        file_size,
        public_url
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING
        id,
        plan_task_id,
        object_key,
        file_name,
        mime_type,
        file_size,
        public_url,
        created_at
      `,
      [taskId, objectKey, originalFileName, file.mimetype, file.size, publicUrl]
    );

    await touchPlan(client, planId);

    return res.json({
      ok: true,
      file: inserted.rows[0],
    });
  } catch (error) {
    console.error("uploadPlanTaskAttachment error:", error);
    return res.status(500).json({
      ok: false,
      error: "Upload failed",
    });
  } finally {
    client.release();
  }
}

export async function deletePlanTaskAttachment(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user.userId;
    const { planId, id } = req.query;

    if (!planId || !id) {
      return res.status(400).json({
        ok: false,
        error: "planId and id are required",
      });
    }

    const fileResult = await client.query(
      `
      SELECT ptf.id, ptf.object_key
      FROM plan_tasks_files ptf
      JOIN plan_tasks pt ON pt.id = ptf.plan_task_id
      JOIN plans p ON p.id = pt.plan_id
      WHERE ptf.id = $1
        AND p.id = $2
        AND p.user_id = $3
      LIMIT 1
      `,
      [id, planId, userId]
    );

    if (!fileResult.rows.length) {
      return res.status(404).json({
        ok: false,
        error: "File not found",
      });
    }

    const { object_key } = fileResult.rows[0];

    await r2.send(
      new DeleteObjectCommand({
        Bucket: ENV.R2_BUCKET_TASK_ATTACHMENTS,
        Key: object_key,
      })
    );

    await client.query(
      `
      DELETE FROM plan_tasks_files
      WHERE id = $1
      `,
      [id]
    );

    await touchPlan(client, planId);

    return res.json({ ok: true });
  } catch (error) {
    console.error("deletePlanTaskAttachment error:", error);
    return res.status(500).json({
      ok: false,
      error: "Delete failed",
    });
  } finally {
    client.release();
  }
}
