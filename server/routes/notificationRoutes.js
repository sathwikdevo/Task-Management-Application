import express from 'express';
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  clearNotifications,
} from '../controllers/notificationController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// All notification routes are protected
router.use(protect);

router.get('/',                   getNotifications);   // GET    /api/notifications
router.put('/read-all',           markAllAsRead);      // PUT    /api/notifications/read-all
router.put('/:id/read',           markAsRead);         // PUT    /api/notifications/:id/read
router.delete('/clear',           clearNotifications); // DELETE /api/notifications/clear

export default router;
