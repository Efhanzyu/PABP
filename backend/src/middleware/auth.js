const jwt = require("jsonwebtoken");

function authMiddleware(jwtAccessSecret) {
  return function requireAuth(req, res, next) {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

    if (!token) {
      return res.status(401).json({ message: "Missing access token" });
    }

    try {
      const payload = jwt.verify(token, jwtAccessSecret);
      req.user = { id: payload.sub, email: payload.email };
      return next();
    } catch (error) {
      return res
        .status(401)
        .json({ message: "Invalid or expired access token" });
    }
  };
}

module.exports = authMiddleware;
