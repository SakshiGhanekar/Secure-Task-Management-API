const Task = require('../models/Task');
const { sendSuccess } = require('../utils/response');

const createTask = async (req, res, next) => {
  try {
    const { title, description, priority, status, dueDate, estimatedHours, estimatedMinutes } = req.body;
    
    let estimatedTime = 0;
    let estimatedTimeStr = '';
    let startTime = null;
    let endTime = null;
    let remainingTime = 0;

    const hours = Number(estimatedHours) || 0;
    const minutes = Number(estimatedMinutes) || 0;

    if (hours > 0 || minutes > 0) {
      estimatedTime = (hours * 3600) + (minutes * 60);
      estimatedTimeStr = `${hours} Hours ${minutes} Minutes`;
      startTime = new Date();
      endTime = new Date(startTime.getTime() + estimatedTime * 1000);
      remainingTime = estimatedTime;
    }

    const task = await Task.create({
      title, description, priority, status, dueDate,
      estimatedTime, estimatedTimeStr, startTime, endTime, remainingTime,
      createdBy: req.user._id,
    });
    sendSuccess(res, 201, 'Task created successfully', task);
  } catch (error) {
    next(error);
  }
};

const getTasks = async (req, res, next) => {
  try {
    const pageSize = Number(req.query.limit) || 10;
    const page = Number(req.query.page) || 1;

    let query = { createdBy: req.user._id };

    if (req.query.search) {
      query.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } }
      ];
    }
    
    if (req.query.status && req.query.status !== 'All') {
      query.status = req.query.status;
    }
    
    if (req.query.priority && req.query.priority !== 'All') {
      query.priority = req.query.priority;
    }

    let sort = {};
    if (req.query.sort) {
      if (req.query.sort === 'dueDate_asc') sort.dueDate = 1;
      if (req.query.sort === 'dueDate_desc') sort.dueDate = -1;
      if (req.query.sort === 'createdAt_desc') sort.createdAt = -1;
      if (req.query.sort === 'createdAt_asc') sort.createdAt = 1;
    } else {
      sort.createdAt = -1; // Default
    }

    const count = await Task.countDocuments(query);
    const tasks = await Task.find(query)
      .sort(sort)
      .limit(pageSize)
      .skip(pageSize * (page - 1));

    sendSuccess(res, 200, 'Tasks retrieved', {
      tasks,
      page,
      pages: Math.ceil(count / pageSize),
      total: count
    });
  } catch (error) {
    next(error);
  }
};

const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }
    if (task.createdBy.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to access this task');
    }
    sendSuccess(res, 200, 'Task retrieved', task);
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, createdBy: req.user._id });

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    let updates = req.body;

    // Check if estimated time is being updated
    if (updates.estimatedHours !== undefined || updates.estimatedMinutes !== undefined) {
      const hours = Number(updates.estimatedHours) || 0;
      const minutes = Number(updates.estimatedMinutes) || 0;
      
      // Only recalculate if they actually provided hours/minutes
      if (hours > 0 || minutes > 0) {
        const newEstimatedTime = (hours * 3600) + (minutes * 60);
        updates.estimatedTime = newEstimatedTime;
        updates.estimatedTimeStr = `${hours} Hours ${minutes} Minutes`;
        
        // Recalculate endTime based on existing startTime
        if (task.startTime) {
          updates.endTime = new Date(task.startTime.getTime() + newEstimatedTime * 1000);
        } else {
          updates.startTime = new Date();
          updates.endTime = new Date(updates.startTime.getTime() + newEstimatedTime * 1000);
        }
        updates.remainingTime = newEstimatedTime;
        
        // If the new end time is in the future, remove overdue status
        if (updates.endTime.getTime() > Date.now()) {
          updates.isOverdue = false;
          if (updates.status === 'Overdue') {
            updates.status = 'Pending';
          }
        }
      }
    }

    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );
    sendSuccess(res, 200, 'Task updated successfully', updatedTask);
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
    if (task.createdBy.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to delete this task');
    }
    await task.deleteOne();
    sendSuccess(res, 200, 'Task removed successfully', {});
  } catch (error) {
    next(error);
  }
};

module.exports = { createTask, getTasks, getTaskById, updateTask, deleteTask };
