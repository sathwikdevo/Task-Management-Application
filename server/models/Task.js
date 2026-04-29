import mongoose from 'mongoose';

/**
 * Task Schema
 * Stores task details along with computed priority fields.
 * priorityScore and priorityLevel are calculated by priorityCalculator.js
 * and saved here for fast querying and display.
 */
const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [2, 'Title must be at least 2 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },

    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },

    deadline: {
      type: Date,
      required: [true, 'Deadline is required'],
    },

    // User-defined importance on a scale of 1–5
    importance: {
      type: Number,
      required: [true, 'Importance is required'],
      min: [1, 'Importance must be at least 1'],
      max: [5, 'Importance cannot exceed 5'],
      default: 3,
    },

    // ─── Computed Priority Fields (set by priorityCalculator.js) ──────────
    priorityScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 10,
    },

    priorityLevel: {
      type: String,
      enum: ['HIGH', 'MEDIUM', 'LOW'],
      default: 'LOW',
    },

    // ─── Behavior Tracking (used in priority calculation) ─────────────────
    // Number of times this task's deadline was extended / delayed
    delayCount: {
      type: Number,
      default: 0,
    },

    completed: {
      type: Boolean,
      default: false,
    },

    completedAt: {
      type: Date,
      default: null,
    },

    // ─── Owner ────────────────────────────────────────────────────────────
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true, // fast lookup by user
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt
  }
);

// ─── Index for efficient queries ──────────────────────────────────────────
taskSchema.index({ userId: 1, completed: 1 });
taskSchema.index({ userId: 1, priorityLevel: 1 });
taskSchema.index({ deadline: 1 });

const Task = mongoose.model('Task', taskSchema);
export default Task;
