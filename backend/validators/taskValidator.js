const { check, validationResult } = require('express-validator');

const taskValidator = [
  check('title', 'Title is required').not().isEmpty(),
  check('description', 'Description is required').not().isEmpty(),
  check('priority', 'Priority must be High, Medium, or Low').optional().isIn(['High', 'Medium', 'Low']),
  check('status', 'Status must be Pending, In Progress, or Completed').optional().isIn(['Pending', 'In Progress', 'Completed']),
  check('estimatedHours', 'Hours must be a number').optional().isNumeric(),
  check('estimatedMinutes', 'Minutes must be a number').optional().isNumeric(),
];

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: errors.array().map((err) => err.msg),
    });
  }
  next();
};

module.exports = { taskValidator, validate };
