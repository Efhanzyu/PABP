const mongoose = require("mongoose");

const momentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2000,
    },
    date: {
      type: Date,
      required: true,
    },
    photos: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true },
);

momentSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model("Moment", momentSchema);
