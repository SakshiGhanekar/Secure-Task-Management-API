const express = require('express');
const { getAllUsers, deleteUser, getAllTasks, deleteTask } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, admin);

router.get('/users', getAllUsers);
router.delete('/users/:id', deleteUser);
router.get('/tasks', getAllTasks);
router.delete('/tasks/:id', deleteTask);

module.exports = router;
