const multer = require("multer");
const { Prisma } = require("@prisma/client");
const { ApiError } = require("../utils/api-error");

function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.originalUrl}`));
}

function errorHandler(error, _req, res, _next) {
  let statusCode = error.statusCode || 500;
  let message = error.message || "Internal server error";
  let details = error.details || null;

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      statusCode = 409;
      message = "A unique field already exists";
      details = { fields: error.meta?.target || [] };
    }

    if (error.code === "P2025") {
      statusCode = 404;
      message = "Requested resource was not found";
    }

    if (error.code === "P2003") {
      statusCode = 409;
      message = "Operation failed due to related records";
    }
  }

  if (error instanceof multer.MulterError) {
    statusCode = 400;
    if (error.code === "LIMIT_FILE_SIZE") {
      message = "File is too large. Maximum size is 2MB";
    } else {
      message = error.message;
    }
  }

  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    statusCode = 400;
    message = "Invalid JSON payload";
  }

  if (process.env.NODE_ENV !== "production") {
    console.error(error);
  }

  res.status(statusCode).json({
    success: false,
    message,
    details,
    ...(process.env.NODE_ENV !== "production" ? { stack: error.stack } : {}),
  });
}

module.exports = { notFoundHandler, errorHandler };
