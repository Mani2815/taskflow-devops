const mongoose = require('mongoose');
const Task = require('../models/Task');

const { VALID_STATUSES } = Task;

/**
 * Compute total, completed, and pending task counts.
 * @param {Array<object>} tasks
 * @returns {{ total: number, completed: number, pending: number }}
 */
function buildTaskCounts(tasks) {
  let completed = 0;
  let pending = 0;

  for (const task of tasks) {
    if (task.status === 'completed') {
      completed += 1;
    } else {
      pending += 1;
    }
  }

  return {
    total: tasks.length,
    completed,
    pending
  };
}

/**
 * Validate fields for task creation or update.
 * @param {object} payload
 * @param {{ partial?: boolean }} [options]
 * @returns {{ error?: string, data?: object }}
 */
function validateTaskPayload(payload, options = {}) {
  const { partial = false } = options;

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { error: 'Request body must be a JSON object' };
  }

  const sanitized = {};

  if (!partial || Object.prototype.hasOwnProperty.call(payload, 'title')) {
    if (typeof payload.title !== 'string' || payload.title.trim().length === 0) {
      return { error: 'Task title is required and must be a non-empty string' };
    }
    const trimmedTitle = payload.title.trim();
    if (trimmedTitle.length > 120) {
      return { error: 'Task title cannot exceed 120 characters' };
    }
    sanitized.title = trimmedTitle;
  }

  if (Object.prototype.hasOwnProperty.call(payload, 'description')) {
    if (payload.description !== null && typeof payload.description !== 'string') {
      return { error: 'Task description must be a string' };
    }
    const trimmedDescription = (payload.description || '').trim();
    if (trimmedDescription.length > 500) {
      return { error: 'Task description cannot exceed 500 characters' };
    }
    sanitized.description = trimmedDescription;
  } else if (!partial) {
    sanitized.description = '';
  }

  if (Object.prototype.hasOwnProperty.call(payload, 'status')) {
    if (typeof payload.status !== 'string' || !VALID_STATUSES.includes(payload.status)) {
      return { error: 'Status must be either "pending" or "completed"' };
    }
    sanitized.status = payload.status;
  } else if (!partial) {
    sanitized.status = 'pending';
  }

  if (partial && Object.keys(sanitized).length === 0) {
    return { error: 'Provide at least one field to update (title, description, or status)' };
  }

  return { data: sanitized };
}

/**
 * GET /api/tasks - Retrieve all tasks.
 */
async function getAllTasks(req, res, next) {
  try {
    const statusFilter = req.query.status;

    if (statusFilter && statusFilter !== 'all' && !VALID_STATUSES.includes(statusFilter)) {
      return res.status(400).json({
        success: false,
        error: 'Filter status must be "all", "pending", or "completed"'
      });
    }

    const query = statusFilter && statusFilter !== 'all' ? { status: statusFilter } : {};
    const tasks = await Task.find(query).sort({ createdAt: -1 });
    const allTasks =
      statusFilter && statusFilter !== 'all'
        ? await Task.find({}).sort({ createdAt: -1 })
        : tasks;
    const counts = buildTaskCounts(allTasks);

    return res.status(200).json({
      success: true,
      filter: statusFilter || 'all',
      count: tasks.length,
      counts,
      data: tasks
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/tasks - Create a new task.
 */
async function createTask(req, res, next) {
  try {
    const { error, data } = validateTaskPayload(req.body, { partial: false });
    if (error) {
      return res.status(400).json({ success: false, error });
    }

    const task = await Task.create(data);
    return res.status(201).json({
      success: true,
      data: task
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/tasks/:id - Update an existing task.
 */
async function updateTask(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid task ID format'
      });
    }

    const { error, data } = validateTaskPayload(req.body, { partial: true });
    if (error) {
      return res.status(400).json({ success: false, error });
    }

    const updatedTask = await Task.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true
    });

    if (!updatedTask) {
      return res.status(404).json({
        success: false,
        error: 'Task not found'
      });
    }

    return res.status(200).json({
      success: true,
      data: updatedTask
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/tasks/:id - Delete a task.
 */
async function deleteTask(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid task ID format'
      });
    }

    const deletedTask = await Task.findByIdAndDelete(id);
    if (!deletedTask) {
      return res.status(404).json({
        success: false,
        error: 'Task not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      data: deletedTask
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getAllTasks,
  createTask,
  updateTask,
  deleteTask,
  buildTaskCounts,
  validateTaskPayload
};
