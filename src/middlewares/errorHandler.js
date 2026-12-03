export function errorHandler(err, req, res, next) {
  console.error(err);

  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500 && process.env.NODE_ENV === "production"
      ? "Error interno del servidor"
      : err.message || "Error interno del servidor";

  res.status(statusCode).json({
    ok: false,
    error: message,
    ...(err.details ? { details: err.details } : {}),
  });
}