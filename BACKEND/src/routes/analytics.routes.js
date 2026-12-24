import express from "express";
import ShortUrl from "../models/short_url.model.js";
import ClickEvent from "../models/click_event.model.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

// Get dashboard statistics
router.get("/dashboard", protect, async (req, res, next) => {
  try {
    const userId = req.user._id;
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [
      totalUrls,
      clicksAgg,
      activeUrls,
      topUrls,
      recentUrls,
      eventSeries,
      legacySeries,
    ] = await Promise.all([
      ShortUrl.countDocuments({ userId, isDeleted: false }),
      ShortUrl.aggregate([
        { $match: { userId, isDeleted: false } },
        { $group: { _id: null, totalClicks: { $sum: "$clicks" } } },
      ]),
      ShortUrl.countDocuments({ userId, isDeleted: false, isActive: true }),
      ShortUrl.find({ userId, isDeleted: false })
        .sort({ clicks: -1 })
        .limit(5)
        .select("originalUrl shortId customAlias clicks title createdAt")
        .lean(),
      ShortUrl.find({ userId, isDeleted: false })
        .sort({ createdAt: -1 })
        .limit(5)
        .select("originalUrl shortId customAlias clicks title createdAt")
        .lean(),
      ClickEvent.aggregate([
        { $match: { userId, timestamp: { $gte: thirtyDaysAgo } } },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$timestamp" },
            },
            clicks: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      ShortUrl.aggregate([
        {
          $match: {
            userId,
            isDeleted: false,
            "clicksData.timestamp": { $gte: thirtyDaysAgo },
          },
        },
        { $unwind: "$clicksData" },
        { $match: { "clicksData.timestamp": { $gte: thirtyDaysAgo } } },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$clicksData.timestamp",
              },
            },
            clicks: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const mergedByDay = new Map();
    for (const item of legacySeries) {
      mergedByDay.set(item._id, (mergedByDay.get(item._id) || 0) + item.clicks);
    }
    for (const item of eventSeries) {
      mergedByDay.set(item._id, (mergedByDay.get(item._id) || 0) + item.clicks);
    }

    const clicksOverTime = Array.from(mergedByDay.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([_id, clicks]) => ({ _id, clicks }));

    res.status(200).json({
      status: "success",
      data: {
        totalUrls,
        totalClicks: clicksAgg[0]?.totalClicks || 0,
        activeUrls,
        topUrls,
        recentUrls,
        clicksOverTime,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
