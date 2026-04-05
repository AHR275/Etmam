
export function isUuid(v) {
  return typeof v === "string" && /^[0-9a-fA-F-]{36}$/.test(v);
}

export function asText(v, fallback = "") {
  if (v === undefined || v === null) return fallback;
  return String(v).trim();
}

 export  async function touchPlan(client, planId) {
  await client.query(
    `
    UPDATE plans
    SET updated_at = now()
    WHERE id = $1
    `,
    [planId]
  );
}

 export  async function getOwnedPlan(client, planId, userId) {
  const result = await client.query(
    `
    SELECT *
    FROM plans
    WHERE id = $1 AND user_id = $2
    LIMIT 1
    `,
    [planId, userId]
  );
  return result.rows[0] || null;
}

 export  async function getOwnedPlanTask(client, { planId, taskId, id, userId }) {
  const resolvedTaskId = taskId ?? id;
  const result = await client.query(
    `
    SELECT pt.*
    FROM plan_tasks pt
    JOIN plans p ON p.id = pt.plan_id
    WHERE pt.id = $1
      AND pt.plan_id = $2
      AND p.user_id = $3
    LIMIT 1
    `,
    [resolvedTaskId, planId, userId]
  );
  return result.rows[0] || null;
}

 export  async function getOwnedPlanNote(client, { planId, noteId, userId }) {
  const result = await client.query(
    `
    SELECT pn.*
    FROM plan_notes pn
    JOIN plans p ON p.id = pn.plan_id
    WHERE pn.id = $1
      AND pn.plan_id = $2
      AND p.user_id = $3
    LIMIT 1
    `,
    [noteId, planId, userId]
  );
  return result.rows[0] || null;
}

 export  async function getOwnedPlanSubTask(client, { planId, taskId, subTaskId, userId }) {
  const result = await client.query(
    `
    SELECT pst.*
    FROM plan_sub_tasks pst
    JOIN plan_tasks pt ON pt.id = pst.plan_task_id
    JOIN plans p ON p.id = pt.plan_id
    WHERE pst.id = $1
      AND pst.plan_task_id = $2
      AND pt.plan_id = $3
      AND p.user_id = $4
    LIMIT 1
    `,
    [subTaskId, taskId, planId, userId]
  );
  return result.rows[0] || null;
}

export function getPatchAssignments(body, allowedFields, startIndex = 1) {
  const sets = [];
  const values = [];
  let i = startIndex;

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      sets.push(`${field} = $${i}`);
      values.push(body[field]);
      i += 1;
    }
  }

  sets.push(`updated_at = now()`);
  return { sets, values, nextIndex: i };
}
