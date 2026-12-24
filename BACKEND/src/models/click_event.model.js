import mongoose from "mongoose";

const clickEventSchema = new mongoose.Schema(
  {
    shortUrlId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ShortUrl",
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
    ipHash: String,
    userAgent: String,
    referer: String,
    device: String,
    browser: String,
    os: String,
  },
  {
    versionKey: false,
  },
);

clickEventSchema.index({ shortUrlId: 1, timestamp: -1 });
clickEventSchema.index({ userId: 1, timestamp: -1 });

const ClickEvent = mongoose.model("ClickEvent", clickEventSchema);

export default ClickEvent;
