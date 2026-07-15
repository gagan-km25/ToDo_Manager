const { validationResult } = require('express-validator');
const Task = require('../models/Task');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get all tasks for the logged-in user (optionally filtered by title search / status)
// @route   GET /api/tasks?search=&status=
// @access  Private
const getTasks = asyncHandler(async (req, res) => {
  const { search, status } = req.query;

  const filter = { user: req.user._id };

  if (search) {
    // case-insensitive partial match on title
    filter.title = { $regex: search, $options: 'i' };
  }

  if (status) {
    filter.status = status;
  }

  const tasks = await Task.find(filter).sort({ createdAt: -1 });

  res.status(200).json({ success: true, count: tasks.length, tasks });
});

// @desc    Get a single task by id (must belong to the logged-in user)
// @route   GET /api/tasks/:id
// @access  Private
const getTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.user._id });

  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found' });
  }

  res.status(200).json({ success: true, task });
});

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
const createTask = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: errors.array()[0].msg, errors: errors.array() });
  }

  const { title, description, status, dueDate } = req.body;

  const task = await Task.create({
    title,
    description,
    status,
    dueDate,
    user: req.user._id,
  });

  res.status(201).json({ success: true, message: 'Task created', task });
});

// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: errors.array()[0].msg, errors: errors.array() });
  }

  let task = await Task.findOne({ _id: req.params.id, user: req.user._id });

  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found' });
  }

  const { title, description, status, dueDate } = req.body;

  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (status !== undefined) task.status = status;
  if (dueDate !== undefined) task.dueDate = dueDate;

  await task.save();

  res.status(200).json({ success: true, message: 'Task updated', task });
});

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });

  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found' });
  }

  res.status(200).json({ success: true, message: 'Task deleted' });
});

// @desc    Get dashboard stats (total / completed / pending) for the logged-in user
// @route   GET /api/tasks/stats/summary
// @access  Private
const getStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [total, completed, pending, inProgress] = await Promise.all([
    Task.countDocuments({ user: userId }),
    Task.countDocuments({ user: userId, status: 'completed' }),
    Task.countDocuments({ user: userId, status: 'pending' }),
    Task.countDocuments({ user: userId, status: 'in-progress' }),
  ]);

  res.status(200).json({
    success: true,
    stats: { total, completed, pending, inProgress },
  });
});

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask, getStats };
