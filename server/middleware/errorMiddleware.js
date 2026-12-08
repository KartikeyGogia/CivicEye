const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message =
    process.env.NODE_ENV === 'production'
      ? 'Internal Server Error'
      : err.message || 'Internal Server Error';

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    statusCode = 404;
    message = 'Resource not found.';
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `A record with this ${field} already exists.`;
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(', ');
  }

  // Multer errors
  if (err.name === 'MulterError') {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'File size is too large. Maximum allowed size is 50MB per file.';
    } else if (err.code === 'LIMIT_FILE_COUNT') {
      message = 'Too many files uploaded. Maximum allowed is 6 files per incident.';
    } else {
      message = `File upload error: ${err.message}`;
    }
  }

  if (
    err.code === 'DATABASE_CONFIG_MISSING' ||
    err.code === 'DATABASE_UNAVAILABLE' ||
    ['MongoNetworkError', 'MongoServerSelectionError', 'MongooseServerSelectionError'].includes(
      err.name
    )
  ) {
    statusCode = 503;
    message =
      err.code === 'DATABASE_CONFIG_MISSING'
        ? 'Database connection is not configured.'
        : 'Database connection unavailable.';
  }

  if (err.code === 'JWT_SECRET_MISSING') {
    statusCode = 500;
    message = 'Authentication service is not configured.';
  }

  if (statusCode >= 500) {
    console.error(`[API Error] ${err.code || err.name} on ${req.method} ${req.path}.`);
  }

  res.status(statusCode).json({
    success: false,
    message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};

module.exports = { notFound, errorHandler };
