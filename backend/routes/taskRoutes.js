const express = require('express');
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const { taskValidator, validate } = require('../validators/taskValidator');

const router = express.Router();

router
  .route('/')
  .get(protect, getTasks)
  .post(protect, taskValidator, validate, createTask);

router
  .route('/:id')
  .get(protect, getTaskById)
  .put(protect, taskValidator, validate, updateTask)
  .delete(protect, deleteTask);

module.exports = router;
