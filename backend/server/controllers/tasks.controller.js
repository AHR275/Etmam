import {
  createTaskForUser,
  getTasksForUser,
  getTaskByIdForUser,
  updateTaskForUser,
  deleteTaskForUser,
  createServiceError,
} from "../services/task.service.js";

function handleControllerError(res, error, fallbackMessage) {
  const statusCode = error.statusCode || 500;

  if (statusCode >= 500) {
    console.error(fallbackMessage, error);
  }

  return res.status(statusCode).json({
    error: error.message || fallbackMessage,
    detail: statusCode >= 500 ? error.message : undefined,
    code: error.code,
  });
}

export async function createTask(req, res) {
  try {
    const userId = req.user?.userId;
    console.log("body of task ", req.body);
    console.log("trying crateing task : ", req.body)

    const task = await createTaskForUser(userId, req.body);

    return res.status(201).json({
      task,
    });
  } catch (error) {
    return handleControllerError(res, error, "Failed to create task");
  }
}

export async function getTasks(req, res) {
  try {
    const userId = req.user?.userId;

    const result = await getTasksForUser({
      userId,
      statusFilter: req.query?.status,
      ownerFilter: req.query?.owner,
      page: req.query?.page,
      perPage: req.query?.perPage,
    });

    return res.json(result);
  } catch (error) {
    return handleControllerError(res, error, "Failed to get tasks");
  }
}

export async function getTaskById(req, res) {
  try {
    const userId = req.user?.userId;
    const taskId = req.params.id;
    if (!userId) {
    throw createServiceError("Unauthorized", 401);
    }

    

    const task = await getTaskByIdForUser({
      userId,
      taskId,
    });

    if (!task) {
      return res.status(404).json({
        error: "Task not found",
      });
    }

    return res.json({
      task,
    });
  } catch (error) {
    return handleControllerError(res, error, "Failed to get task");
  }
}

export async function updateTask(req, res) {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;

    const task = await updateTaskForUser({
      userId,
      taskId: id,
      data: req.body,
    });

    if (!task) {
      return res.status(404).json({
        error: "Task not found",
      });
    }

    return res.status(200).json({
      task,
    });
  } catch (error) {
    return handleControllerError(res, error, "Failed to update task");
  }
}

export async function deleteTask(req, res) {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;

    const task = await deleteTaskForUser({
      userId,
      taskId: id,
    });

    if (!task) {
      return res.status(404).json({
        error: "Task not found",
      });
    }

    return res.status(200).json({
      task,
    });
  } catch (error) {
    return handleControllerError(res, error, "Failed to delete task");
  }
}