import { ApiError } from "../utils/ApiError.js";

const errorHandler = (err, _, res, next) => {
  if (res.headersSent) return next(err);

  const statusCode = err instanceof ApiError ? err.statusCode : err.statusCode || 500;

  return res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
    errors: err.errors || [],
    data: null,
  });
};

export { errorHandler };
