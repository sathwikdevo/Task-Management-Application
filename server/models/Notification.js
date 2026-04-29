import mongoose from 'mongoose';

/**
 * Notification Schema
 * Stores in-app notifications for users.
 * Types:
 *  - deadline  → task is approaching its deadline
 *  - priority  → task has been flagged as urgent (high priority score)
 *  - behavior  → system insight based on user's task completion patterns
 */
const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },

    // Reference to the related task (optional — some notifications are general)
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      default: null,
    },

    message: {
      type: String,
      required: [true, 'Notification message is required'],
      trim: true,
      maxlength: [300, 'Message cannot exceed 300 characters'],
    },

    type: {
      type: String,
      enum: ['deadline', 'priority', 'behavior'],
      required: [true, 'Notification type is required'],
    },

    // Whether the user has seen/read this notification
    read: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true, // createdAt used for sorting notifications
  }
);

// ─── Indexes for efficient queries ────────────────────────────────────────
notificationSchema.index({ userId: 1, read: 1 });
notificationSchema.index({ createdAt: -1 }); // latest first

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
