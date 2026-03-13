const express = require("express");

function momentRoutes(authRequired, upload, controller) {
  const router = express.Router();

  router.use(authRequired);

  router.get("/", controller.listMoments);
  router.get("/:id", controller.getMoment);
  router.post("/", upload.array("photos", 8), controller.createMoment);
  router.put("/:id", upload.array("photos", 8), controller.updateMoment);
  router.delete("/:id", controller.deleteMoment);

  return router;
}

module.exports = momentRoutes;
