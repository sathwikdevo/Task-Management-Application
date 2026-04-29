import Task from '../models/Task.js';
import { calculatePriority, computeBehaviorRates } from '../utils/priorityCalculator.js';
import { io } from '../server.js';

// ─── Helper: recalculate priority with user behavior context ─────────────────
const getPriorityForUser = async (userId, deadline, importance) => {
  const allTasks = await Task.find({ userId }).select('completed delayCount');
  const { delayRate, completionRate } = computeBehaviorRates(allTasks);
  return calculatePriority({ deadline, importance, delayRate, completionRate });
};

/**
 * @route   POST /api/tasks
 * @desc    Create a new task
 * @access  Private
 */
export const createTask = async (req, res) => {
  try {
    const { title, description, deadline, importance } = req.body;

    if (!title || !deadline || !importance) {
      return res.status(400).json({ success: false, message: 'Title, deadline and importance are required' });
    }

    const { priorityScore, priorityLevel } = await getPriorityForUser(
      req.user._id, deadline, importance
    );

    const task = await Task.create({
      title,
      description,
      deadline,
      importance,
      priorityScore,
      priorityLevel,
      userId: req.user._id,
    });

    // Emit real-time event to the user's socket room
    io.to(req.user._id.toString()).emit('taskCreated', task);

    return res.status(201).json({ success: true, message: 'Task created', data: task });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages[0] });
    }
    console.error('createTask error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * @route   GET /api/tasks
 * @desc    Get all tasks for the logged-in user
 * @access  Private
 */
export const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.user._id }).sort({ priorityScore: -1, createdAt: -1 });

    // Group by priority level for convenience
    const grouped = {
      HIGH:   tasks.filter((t) => t.priorityLevel === 'HIGH'),
      MEDIUM: tasks.filter((t) => t.priorityLevel === 'MEDIUM'),
      LOW:    tasks.filter((t) => t.priorityLevel === 'LOW'),
    };

    return res.status(200).json({ success: true, data: tasks, grouped });
  } catch (error) {
    console.error('getTasks error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * @route   PUT /api/tasks/:id
 * @desc    Update a task (recalculates priority on change)
 * @access  Private
 */
export const updateTask = async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user._id });

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const { title, description, deadline, importance, completed } = req.body;

    // Track delay: if deadline is being pushed forward, increment delayCount
    if (deadline && new Date(deadline) > new Date(task.deadline)) {
      task.delayCount += 1;
    }

    // Apply updates
    if (title       !== undefined) task.title       = title;
    if (description !== undefined) task.description = description;
    if (deadline    !== undefined) task.deadline    = deadline;
    if (importance  !== undefined) task.importance  = importance;

    // Handle completion toggle
    if (completed !== undefined) {
      task.completed   = completed;
      task.completedAt = completed ? new Date() : null;
    }

    // Recalculate priority with updated values
    const { priorityScore, priorityLevel } = await getPriorityForUser(
      req.user._id, task.deadline, task.importance
    );
    task.priorityScore = priorityScore;
    task.priorityLevel = priorityLevel;

    await task.save();

    // Emit real-time update
    io.to(req.user._id.toString()).emit('taskUpdated', task);

    return res.status(200).json({ success: true, message: 'Task updated', data: task });
  } catch (error) {
    console.error('updateTask error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * @route   DELETE /api/tasks/:id
 * @desc    Delete a task
 * @access  Private
 */
export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user._id });

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    io.to(req.user._id.toString()).emit('taskDeleted', { _id: req.params.id });

    return res.status(200).json({ success: true, message: 'Task deleted' });
  } catch (error) {
    console.error('deleteTask error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};
