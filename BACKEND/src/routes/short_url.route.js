import express from "express";
import rateLimit from "express-rate-limit";
import {
  claimGuestUrls,
  createShortUrl,
  deleteUrl,
  getUrlDetails,
  getUrlStats,
  getUserUrls,
  updateUrl,
} from "../controller/short_url.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

const createLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: (req) => (req.user ? 120 : 20),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: "error",
    message: "Too many URLs created, please try again later.",
  },
});

router.post("/create", createLimiter, createShortUrl);
router.post("/claim", protect, claimGuestUrls);
router.get("/my-urls", protect, getUserUrls);
router.get("/:id", protect, getUrlDetails);
router.patch("/:id", protect, updateUrl);
router.delete("/:id", protect, deleteUrl);
router.get("/:id/stats", protect, getUrlStats);

export default router;
