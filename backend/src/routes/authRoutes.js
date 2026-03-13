const express = require("express");

function authRoutes(controller) {
  const router = express.Router();

  router.post("/register", controller.register);
  router.post("/login", controller.login);
  router.post("/refresh", controller.refresh);
  router.post("/logout", controller.logout);

  return router;
}

module.exports = authRoutes;
