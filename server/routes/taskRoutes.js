import express from 'express';
import { createTask, getTasks, updateTask, deleteTask } from '../controllers/taskController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// All task routes are protected
router.use(protect);

router.route('/')
  .post(createTask)   // POST   /api/tasks
  .get(getTasks);     // GET    /api/tasks

router.route('/:id')
  .put(updateTask)    // PUT    /api/tasks/:id
  .delete(deleteTask); // DELETE /api/tasks/:id

export default router;
