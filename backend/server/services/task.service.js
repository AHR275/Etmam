import pool from "../../shared/databases/db.js";
import { createTaskTeamRelation, createTaskPlanRelation , 
  hydrateSingleTask, hydrateTasks, 

    DEFAULT_TASK_STATUS,
  getCompletedDatesFromStatusHistory,
  getLatestTaskStatusRecord,
  isValidTaskStatus,
  normalizeTaskStatusHistory,
  parsePositiveInteger, 
  

} from "../helpers/tasks.helper.js";



export function createServiceError(message, statusCode = 500, code = null) {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.code = code;
  return error;
}


export async function createTaskForUser(userId, data) {
  if (!userId) {
    throw createServiceError("Unauthorized", 401);
  }

  const {
    title,
    description,
    difficulty,
    importance,
    category_id,
    type,
    due_at,
    time_of_day,
    recurrence_frequency,
    recurrence_interval,
    recurrence_by_weekday,
    recurrence_by_monthday,
    recurrence_start_date,
    recurrence_end_date,
    recurrence_anchor_date,
    reminder,
    initial_status,
    scope
  } = data;

  if (!title || !String(title).trim()) {
    throw createServiceError("Task title is required", 400);
  }

  if (initial_status && !isValidTaskStatus(initial_status)) {
    console.log("inital not found : ",initial_status);
    throw createServiceError("Invalid initial task status", 400);
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `
      INSERT INTO tasks (
        user_id,
        category_id,
        title,
        description,
        difficulty,
        importance,
        type,
        due_at,
        time_of_day,
        recurrence_frequency,
        recurrence_interval,
        recurrence_by_weekday,
        recurrence_by_monthday,
        recurrence_start_date,
        recurrence_end_date,
        recurrence_anchor_date,
        reminder_enabled,
        reminder_before_minutes,
        scope
      )
      VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,
        $10,$11,$12,$13,$14,$15,$16,$17,$18,$19
      )
      RETURNING id
      `,
      [
        userId,
        category_id ?? null,
        String(title).trim(),
        description ?? null,
        difficulty,
        importance,
        type,
        due_at ?? null,
        time_of_day ?? null,
        recurrence_frequency ?? null,
        recurrence_interval ?? 0,
        recurrence_by_weekday ?? null,
        recurrence_by_monthday ?? null,
        recurrence_start_date ?? null,
        recurrence_end_date ?? null,
        recurrence_anchor_date ?? null,
        reminder?.enabled ?? false,
        reminder?.enabled ? Number(reminder.before_minutes) : null,
        scope?.type || 'personal', 
      ]
    );

    const createdTaskId = result.rows[0].id;

    if (scope?.type === "plan") {
  await createTaskPlanRelation(
    client,
    createdTaskId,
    scope.id
  );
}


if (scope?.type === "team") {

  // await createTaskTeamRelation(
  //   client,
  //   createdTaskId,
  //   scope.id,
  //   userId, 
  //   scope.assignTo
  // );
  await assignTask({taskId:createdTaskId,teamId:scope.id,assignedBy:userId,assignedTo:scope.assignTo});

}

    await client.query(
      `
      INSERT INTO task_status_history (task_id, status, date)
      VALUES ($1, $2::task_status, CURRENT_DATE)
      ON CONFLICT (task_id, date)
      DO UPDATE SET
        status = EXCLUDED.status
      `,
      [createdTaskId, initial_status || DEFAULT_TASK_STATUS]
    );

    await client.query("COMMIT");

    return await hydrateSingleTask(userId, createdTaskId);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function getTasksForUser({
  userId,
  statusFilter = "",
  ownerFilter = "",
  page,
  perPage,
  planId, 
  teamId, 
}) {
  if (!userId) {
    throw createServiceError("Unauthorized", 401);
  }

  const cleanStatusFilter = statusFilter ? String(statusFilter).trim() : "";
  const cleanOwnerFilter = ownerFilter ? String(ownerFilter).trim() : "";

  const shouldPaginate =
    page !== undefined ||
    perPage !== undefined ||
    cleanStatusFilter !== "" ||
    cleanOwnerFilter !== "";

  const currentPage = parsePositiveInteger(page, 1);
  const currentPerPage = Math.min(parsePositiveInteger(perPage, 12), 100);

  if (cleanStatusFilter && !isValidTaskStatus(cleanStatusFilter)) {
    throw createServiceError("Invalid task status filter", 400);
  }

  const params = [userId];
  const conditions = [
    `
    (
        t.user_id = $1
        OR tt.assigned_to = $1
    )
    `
    ];

  if(teamId){
    params.push(teamId);
    conditions.push(`tm.id = $${params.length} `);

    
    conditions.push(`tt.assigned_to = $1`)
  }

  if (cleanOwnerFilter) {
    params.push(cleanOwnerFilter);
    conditions.push(`t.user_id = $${params.length}`);
  }

  if (cleanStatusFilter) {
    params.push(cleanStatusFilter);

    conditions.push(`
      EXISTS (
        SELECT 1
        FROM LATERAL (
          SELECT tsh.status
          FROM task_status_history tsh
          WHERE tsh.task_id = t.id
          ORDER BY tsh.date DESC
          LIMIT 1
        ) latest_status
        WHERE latest_status.status = $${params.length}::task_status
      )
    `);
  }

  const whereClause = conditions.join(" AND ");

  let total = null;

  if (shouldPaginate) {
    const countResult = await pool.query(
      `
      SELECT COUNT(*)::int AS total
      FROM tasks t
      LEFT JOIN task_assignments tt
    ON tt.task_id = t.id
    AND t.scope = 'team'
LEFT JOIN teams tm
    ON tm.id = tt.team_id
WHERE ${whereClause}

      `,
      params
    );

    total = countResult.rows[0]?.total ?? 0;
  }

  const rowsParams = [...params];
  let paginationClause = "";

  if (shouldPaginate) {
    rowsParams.push(currentPerPage, (currentPage - 1) * currentPerPage);

    paginationClause = `
      LIMIT $${rowsParams.length - 1}
      OFFSET $${rowsParams.length}
    `;
  }

  const tasksResult = await pool.query(
  `
  SELECT
    t.id,
    t.user_id,
    t.title,
    t.description,
    t.difficulty,
    t.importance,
    t.type,
    t.scope,
    t.due_at,
    t.time_of_day,
    t.recurrence_frequency,
    t.recurrence_interval,
    t.recurrence_by_weekday,
    t.recurrence_by_monthday,
    t.recurrence_start_date,
    t.recurrence_end_date,
    t.recurrence_anchor_date,
    t.reminder_enabled,
    t.reminder_before_minutes,
    t.created_at,
    t.updated_at,
    json_build_object(
      'id',
      t.category_id,
      'color', 
      c.color, 
      'name', 
      c.name


    ) AS category , 


   CASE

WHEN t.scope = 'team' THEN

json_build_object(

    'type','team',

    'id',tm.id,

    'name',tm.name,


    'assignment',
    json_build_object(

        'assignedTo',
        json_build_object(
            'id',
            assigned_user.id,

            'name',
            assigned_user.name,

            'avatar_url',
            assigned_user.avatar_url
        ),


        'assignedBy',
        json_build_object(
            'id',
            assigned_by_user.id,

            'name',
            assigned_by_user.name
        ),


        'status',
        tt.status
    )

)



WHEN t.scope = 'plan' THEN

json_build_object(

    'type','plan',

    'id',p.id,

    'name',p.title

)



ELSE

json_build_object(

    'type','personal'

)

END AS scope

  FROM tasks t

  LEFT JOIN categories c 
    ON  t.category_id = c.id 

  LEFT JOIN task_assignments tt
    ON tt.task_id = t.id
    AND t.scope = 'team'

  LEFT JOIN teams tm
    ON tm.id = tt.team_id

  LEFT JOIN plan_tasks pt
    ON pt.task_id = t.id
    AND t.scope = 'plan'

  LEFT JOIN plans p
    ON p.id = pt.plan_id

  LEFT JOIN users assigned_user
    ON assigned_user.id = tt.assigned_to


LEFT JOIN users assigned_by_user
    ON assigned_by_user.id = tt.assigned_by 


  WHERE ${whereClause}

  ORDER BY t.time_of_day NULLS LAST, t.created_at ASC

  ${paginationClause}
  `,
  rowsParams
);

  const items = await hydrateTasks( tasksResult.rows);

  if (!shouldPaginate) {
    return items;
  }

  return {
    items,
    pagination: {
      page: currentPage,
      perPage: currentPerPage,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / currentPerPage),
    },
  };
}

export async function getTaskByIdForUser({ userId, taskId }) {
  

  if (!taskId) {
    throw createServiceError("Task id is required", 400);
  }

  return await hydrateSingleTask(userId, taskId);
}

export async function getTaskById({taskId}) {
    const result = await pool.query(
      `
      SELECT * FROM tasks 
      WHERE id = $1 ; 
      `
      ,[taskId]
    );

    return result.rows[0];
}

export async function updateTaskForUser({ userId, taskId, data }) {
  if (!userId) {
    throw createServiceError("Unauthorized", 401);
  }

  if (!taskId) {
    throw createServiceError("Task id is required", 400);
  }

  const {
    title,
    description,
    difficulty,
    importance,
    category_id,
    type,
    due_at,
    time_of_day,
    recurrence_frequency,
    recurrence_interval,
    recurrence_by_weekday,
    recurrence_by_monthday,
    recurrence_start_date,
    recurrence_end_date,
    recurrence_anchor_date,
    reminder,
  } = data;

  if (!title || !String(title).trim()) {
    throw createServiceError("Task title is required", 400);
  }

  const result = await pool.query(
    `
    UPDATE tasks SET
      title = $1,
      description = $2,
      difficulty = $3,
      importance = $4,
      type = $5,
      due_at = $6,
      time_of_day = $7,
      recurrence_frequency = $8,
      recurrence_interval = $9,
      recurrence_by_weekday = $10,
      recurrence_by_monthday = $11,
      recurrence_start_date = $12,
      recurrence_anchor_date = $13,
      reminder_enabled = $14,
      reminder_before_minutes = $15::int,
      category_id = $16,
      recurrence_end_date = $17,
      updated_at = NOW()
    WHERE id = $18
      
    RETURNING id
    `,
    [
      String(title).trim(),
      description ?? null,
      difficulty,
      importance,
      type,
      due_at ?? null,
      time_of_day ?? null,
      recurrence_frequency ?? null,
      recurrence_interval ?? 0,
      recurrence_by_weekday ?? null,
      recurrence_by_monthday ?? null,
      recurrence_start_date ?? null,
      recurrence_anchor_date ?? null,
      reminder?.enabled ?? false,
      reminder?.enabled ? Number(reminder.before_minutes) : null,
      category_id ?? null,
      recurrence_end_date ?? null,
      taskId,
      
    ]
  );

  if (!result.rows.length) {
    return null;
  }

  return await hydrateSingleTask(userId, taskId);
}

export async function deleteTaskForUser({ userId, taskId }) {
  if (!userId) {
    throw createServiceError("Unauthorized", 401);
  }

  if (!taskId) {
    throw createServiceError("Task id is required", 400);
  }

  const result = await pool.query(
    `
    DELETE FROM tasks
    WHERE id = $1
      AND user_id = $2
    RETURNING id, title
    `,
    [taskId, userId]
  );

  return result.rows[0] ?? null;
}