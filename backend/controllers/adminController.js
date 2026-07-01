const User = require('../models/User');
const Task = require('../models/Task');
const { sendSuccess } = require('../utils/response');

const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).select('-password');
    sendSuccess(res, 200, 'Users retrieved', users);
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    if (user.role === 'Admin') {
      res.status(400);
      throw new Error('Cannot delete admin user');
    }
    await Task.deleteMany({ createdBy: user._id });
    await user.deleteOne();
    sendSuccess(res, 200, 'User and their tasks removed successfully', {});
  } catch (error) {
    next(error);
  }
};

const getAllTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({}).populate('createdBy', 'name email');
    sendSuccess(res, 200, 'All tasks retrieved', tasks);
  } catch (error) {
    next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }
    await task.deleteOne();
    sendSuccess(res, 200, 'Task removed successfully', {});
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, deleteUser, getAllTasks, deleteTask };
