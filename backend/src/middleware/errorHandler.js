function notFoundHandler(req, res) {
  return res.status(404).json({ message: "Route not found" });
}

function errorHandler(error, req, res, next) {
  // Keep the API response shape stable and avoid leaking internals.
  const status = error.status || 500;
  const message = error.message || "Internal server error";

  if (process.env.NODE_ENV !== "test") {
    // eslint-disable-next-line no-console
    console.error(error);
  }

  if (res.headersSent) {
    return next(error);
  }

  return res.status(status).json({ message });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
