const fs = require("fs");
const path = require("path");
const Moment = require("../models/Moment");

function toPhotoUrls(req, files = []) {
  return files.map(
    (file) => `${req.protocol}://${req.get("host")}/uploads/${file.filename}`,
  );
}

function extractRetainedPhotos(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    return value
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);
  }
  return [];
}

function removeLocalUploadFromUrl(photoUrl, uploadDir) {
  try {
    const parsed = new URL(photoUrl);
    const fileName = path.basename(parsed.pathname);
    const fullPath = path.join(uploadDir, fileName);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  } catch (_error) {
    // Ignore non-local or malformed URLs.
  }
}

function momentController(uploadDir) {
  async function listMoments(req, res, next) {
    try {
      const items = await Moment.find({ user: req.user.id }).sort({
        date: -1,
        createdAt: -1,
      });
      return res.json(items);
    } catch (error) {
      return next(error);
    }
  }

  async function getMoment(req, res, next) {
    try {
      const item = await Moment.findOne({
        _id: req.params.id,
        user: req.user.id,
      });
      if (!item) {
        return res.status(404).json({ message: "Moment not found" });
      }
      return res.json(item);
    } catch (error) {
      if (error.name === "CastError") {
        return res.status(404).json({ message: "Moment not found" });
      }
      return next(error);
    }
  }

  async function createMoment(req, res, next) {
    try {
      const { title, description, date } = req.body;
      if (!title || !date) {
        return res.status(400).json({ message: "title and date are required" });
      }

      const photos = toPhotoUrls(req, req.files);
      const item = await Moment.create({
        user: req.user.id,
        title,
        description: description || "",
        date,
        photos,
      });

      return res.status(201).json(item);
    } catch (error) {
      return next(error);
    }
  }

  async function updateMoment(req, res, next) {
    try {
      const existing = await Moment.findOne({
        _id: req.params.id,
        user: req.user.id,
      });
      if (!existing) {
        return res.status(404).json({ message: "Moment not found" });
      }

      const retainedPhotos = extractRetainedPhotos(req.body.retainedPhotos);
      const uploadedPhotos = toPhotoUrls(req, req.files);
      const nextPhotos = [...retainedPhotos, ...uploadedPhotos];

      if (Array.isArray(existing.photos)) {
        const removedPhotos = existing.photos.filter(
          (photo) => !retainedPhotos.includes(photo),
        );
        removedPhotos.forEach((photo) =>
          removeLocalUploadFromUrl(photo, uploadDir),
        );
      }

      existing.title = req.body.title ?? existing.title;
      existing.description = req.body.description ?? existing.description;
      existing.date = req.body.date ?? existing.date;
      existing.photos = nextPhotos;
      await existing.save();

      return res.json(existing);
    } catch (error) {
      if (error.name === "CastError") {
        return res.status(404).json({ message: "Moment not found" });
      }
      return next(error);
    }
  }

  async function deleteMoment(req, res, next) {
    try {
      const existing = await Moment.findOneAndDelete({
        _id: req.params.id,
        user: req.user.id,
      });
      if (!existing) {
        return res.status(404).json({ message: "Moment not found" });
      }

      if (Array.isArray(existing.photos)) {
        existing.photos.forEach((photo) =>
          removeLocalUploadFromUrl(photo, uploadDir),
        );
      }

      return res.status(204).send();
    } catch (error) {
      if (error.name === "CastError") {
        return res.status(404).json({ message: "Moment not found" });
      }
      return next(error);
    }
  }

  return {
    listMoments,
    getMoment,
    createMoment,
    updateMoment,
    deleteMoment,
  };
}

module.exports = momentController;
