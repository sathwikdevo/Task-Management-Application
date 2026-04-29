import cron from 'node-cron';
import Task from '../models/Task.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { sendExternalNotification } from '../utils/notificationService.js';
import { io } from '../server.js';

/**
 * Notification Cron Job
 * Runs every hour.
 * - Checks all incomplete tasks
 * - Creates deadline notifications if deadline < 24 hours
 * - Creates urgent notifications if priorityScore >= 8.5
 * - Saves notifications to DB and emits via Socket.io
 */
export const startNotificationJob = () => {
  // Runs every hour at minute 0
  cron.schedule('0 * * * *', async () => {
    console.log('⏰ Running notification job...');

    try {
      const now = new Date();
      const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);

      // Fetch all incomplete tasks with deadline within 24 hours OR high priority
      const urgentTasks = await Task.find({
        completed: false,
        $or: [
          { deadline: { $lte: in24Hours, $gte: now } }, // deadline within 24h
          { priorityScore: { $gte: 8.5 } },             // very high priority
        ],
      }).populate('userId', 'email name');

      for (const task of urgentTasks) {
        const user = task.userId;
        if (!user) continue;

        const hoursLeft = (new Date(task.deadline) - now) / (1000 * 60 * 60);
        const notifications = [];

        // ── Deadline notification ──────────────────────────────────────────
        if (hoursLeft <= 24 && hoursLeft >= 0) {
          const alreadyNotified = await Notification.findOne({
            userId: user._id,
            taskId: task._id,
            type: 'deadline',
            createdAt: { $gte: new Date(now - 60 * 60 * 1000) }, // within last hour
          });

          if (!alreadyNotified) {
            const msg = `⏰ Deadline Alert: "${task.title}" is due in ${Math.ceil(hoursLeft)} hour(s)!`;
            notifications.push({ type: 'deadline', message: msg });
          }
        }

        // ── Urgent priority notification ───────────────────────────────────
        if (task.priorityScore >= 8.5) {
          const alreadyNotified = await Notification.findOne({
            userId: user._id,
            taskId: task._id,
            type: 'priority',
            createdAt: { $gte: new Date(now - 60 * 60 * 1000) },
          });

          if (!alreadyNotified) {
            const msg = `🔥 Urgent: "${task.title}" has a critical priority score of ${task.priorityScore}. Complete it now!`;
            notifications.push({ type: 'priority', message: msg });
          }
        }

        // ── Save and emit each notification ───────────────────────────────
        for (const n of notifications) {
          const saved = await Notification.create({
            userId: user._id,
            taskId: task._id,
            message: n.message,
            type: n.type,
          });

          // Real-time push to user's socket room
          io.to(user._id.toString()).emit('notificationCreated', saved);

          // External API notification
          await sendExternalNotification(user.email, n.message);
        }
      }

      console.log(`✅ Notification job complete — processed ${urgentTasks.length} tasks`);
    } catch (error) {
      console.error('❌ Notification job error:', error.message);
    }
  });

  console.log('📅 Notification cron job scheduled (runs every hour)');
};
