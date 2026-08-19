module.exports = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  // Prevent leaking internal errors in production
  const safeMessage = err.isOperational ? err.message : 'An unexpected server error occurred.';

  res.status(err.statusCode).json({
    status: err.status,
    message: safeMessage,
  });
};