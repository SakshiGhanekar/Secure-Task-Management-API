const sendSuccess = (res, statusCode, message, data = {}) => {
  res.status(statusCode).json({
    success: true,
    message: message,
    data: data
  });
};

module.exports = { sendSuccess };
