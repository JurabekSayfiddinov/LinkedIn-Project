export function errorMiddleware(err, req, res, next) {
  console.error(err.message);

  const status = err.status || 500;

  res.status(status).json({
    message:
      status === 500
        ? "Internal server error"
        : err.message,
  });
}