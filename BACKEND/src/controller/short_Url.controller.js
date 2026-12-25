import crypto from "crypto";
import ShortUrl from "../models/short_url.model.js";
import ClickEvent from "../models/click_event.model.js";
import QRCode from "qrcode";
import validator from "validator";
import UAParser from "ua-parser-js";
import bcrypt from "bcryptjs";
import {
  enqueueClickEvent,
  getCachedRedirect,
  invalidateCachedRedirect,
  setCachedRedirect,
} from "../services/redisQueue.js";

const GUEST_SHORTEN_LIMIT = 5;
const GUEST_COOKIE_NAME = "snapurl_guest_count";
const RESERVED_ALIASES = new Set([
  "api",
  "health",
  "features",
  "how-it-works",
  "login",
  "register",
  "sign-in",
  "sign-up",
  "dashboard",
  "my-links",
  "link",
  "assets",
  "favicon",
  "robots",
  "sitemap",
]);

const BOT_UA_PATTERN =
  /bot|crawl|spider|slurp|facebookexternalhit|facebot|whatsapp|slackbot|discordbot|twitterbot|telegrambot|linkedinbot|pinterest|applebot|semrush|ahrefs|headlesschrome|curl\/|wget\/|python-requests|node-fetch|axios\/|uptimerobot/i;

function resolveBaseUrl(req) {
  const configured = (process.env.APP_URL || "").trim().replace(/\/+$/, "");
  if (configured) return configured;

  const host = req.get("host");
  if (host) return `${req.protocol}://${host}`;
  return "http://localhost:3000";
}

function extractHostnamesFromEnv() {
  const raw = [
    process.env.APP_URL,
    process.env.FRONTEND_URL,
    ...(process.env.FRONTEND_URLS || "").split(","),
    "https://snapurl-url-shortner.vercel.app",
    "https://snapurl-url-shortner.onrender.com",
  ];

  const hosts = new Set();
  for (const item of raw) {
    if (!item) continue;
    try {
      hosts.add(new URL(item.trim()).hostname.toLowerCase());
    } catch {
      // Ignore malformed env values
    }
  }
  return hosts;
}

function isPrivateOrLoopbackHost(hostname = "") {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "0.0.0.0" ||
    host === "::1" ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    return true;
  }

  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!ipv4Match) return false;

  const a = Number(ipv4Match[1]);
  const b = Number(ipv4Match[2]);
  if (a === 10 || a === 127 || a === 0) return true;
  if (a === 169 && b === 254) return true;
  if (a === 192 && b === 168) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  return false;
}

function validateTargetSafety(targetUrl, req) {
  let parsed;
  try {
    parsed = new URL(targetUrl);
  } catch {
    return { ok: false, message: "Invalid URL format" };
  }

  const targetHost = parsed.hostname.toLowerCase();
  const selfHosts = extractHostnamesFromEnv();
  const reqHost = (req.get("host") || "").split(":")[0].toLowerCase();
  if (reqHost) selfHosts.add(reqHost);

  if (selfHosts.has(targetHost)) {
    return {
      ok: false,
      message: "Cannot shorten a snapURL link to prevent redirect loops",
    };
  }

  if (isPrivateOrLoopbackHost(targetHost)) {
    return {
      ok: false,
      message: "Local or private network URLs cannot be shortened",
    };
  }

  return { ok: true };
}

function isBotRequest(userAgent = "") {
  if (!userAgent) return false;
  return BOT_UA_PATTERN.test(userAgent);
}

function hashVisitorIp(ip = "") {
  if (!ip) return "";
  const salt = process.env.JWT_SECRET || "snapurl-salt";
  return crypto
    .createHash("sha256")
    .update(`${ip}:${salt}`)
    .digest("hex")
    .slice(0, 16);
}

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderStatusHtml({
  title,
  message,
  slug,
  showPasswordForm = false,
  errorText = "",
}) {
  const safeSlug = escapeHtml(slug);
  const safeTitle = escapeHtml(title);
  const safeMessage = escapeHtml(message);
  const safeError = escapeHtml(errorText);

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle} | snapURL</title>
  <style>
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #eaeff0; color: #111827; min-height: 100vh; display: grid; place-items: center; padding: 24px; }
    .card { width: 100%; max-width: 420px; background: #ffffff; border: 1px solid rgba(17,24,39,0.1); border-radius: 16px; overflow: hidden; box-shadow: 0 10px 28px rgba(15,36,34,0.08); }
    .head { background: #133c37; color: #ffffff; padding: 18px 24px; display: flex; justify-content: space-between; align-items: center; }
    .brand { font-weight: 600; font-size: 16px; }
    .slug { font-family: ui-monospace, monospace; font-size: 12px; color: #9fbab5; }
    .body { padding: 24px; }
    h1 { margin: 0 0 8px; font-size: 20px; font-weight: 600; }
    p { margin: 0 0 16px; font-size: 14px; line-height: 1.5; color: #475569; }
    .err { background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; border-radius: 8px; padding: 10px 12px; font-size: 13px; margin-bottom: 14px; }
    input { width: 100%; box-sizing: border-box; height: 40px; border-radius: 8px; border: 1px solid rgba(17,24,39,0.18); padding: 0 12px; font-size: 14px; margin-bottom: 12px; }
    button, a.btn { display: inline-flex; align-items: center; justify-content: center; width: 100%; box-sizing: border-box; height: 42px; border-radius: 8px; border: 0; background: #0f766e; color: #ffffff; font-size: 14px; font-weight: 500; text-decoration: none; cursor: pointer; }
  </style>
</head>
<body>
  <div class="card">
    <div class="head">
      <span class="brand">snapURL</span>
      <span class="slug">snapurl/${safeSlug}</span>
    </div>
    <div class="body">
      <h1>${safeTitle}</h1>
      <p>${safeMessage}</p>
      ${safeError ? `<div class="err">${safeError}</div>` : ""}
      ${
        showPasswordForm
          ? `<form method="GET" action="/${safeSlug}">
              <input type="password" name="password" placeholder="Enter link password" required autofocus />
              <button type="submit">Unlock destination</button>
            </form>`
          : `<a class="btn" href="${escapeHtml(process.env.FRONTEND_URL || "/")}">Go to snapURL</a>`
      }
    </div>
  </div>
</body>
</html>`;
}

// Create shortened URL
export const createShortUrl = async (req, res, next) => {
  const rawGuestCount = Number.parseInt(
    req.cookies?.[GUEST_COOKIE_NAME] || "0",
    10,
  );
  const guestCount =
    Number.isFinite(rawGuestCount) && rawGuestCount > 0 ? rawGuestCount : 0;

  if (!req.user && guestCount >= GUEST_SHORTEN_LIMIT) {
    return res.status(403).json({
      status: "error",
      code: "GUEST_LIMIT_REACHED",
      message:
        "Free guest limit of 5 links reached. Sign up to keep shortening URLs.",
      limit: GUEST_SHORTEN_LIMIT,
      used: guestCount,
    });
  }

  try {
    const {
      originalUrl,
      customAlias,
      title,
      description,
      expiresIn,
      password,
      maxClicks,
      tags,
    } = req.body;

    const normalizedUrl =
      typeof originalUrl === "string" ? originalUrl.trim() : "";
    if (!normalizedUrl) {
      return res.status(400).json({
        status: "error",
        message: "Original URL is required",
      });
    }

    if (
      !validator.isURL(normalizedUrl, {
        protocols: ["http", "https"],
        require_protocol: true,
      })
    ) {
      return res.status(400).json({
        status: "error",
        message: "Invalid URL format. Must start with http:// or https://",
      });
    }

    const safety = validateTargetSafety(normalizedUrl, req);
    if (!safety.ok) {
      return res.status(400).json({
        status: "error",
        message: safety.message,
      });
    }

    const normalizedAlias =
      typeof customAlias === "string" ? customAlias.trim().toLowerCase() : "";

    if (normalizedAlias) {
      if (!/^[a-z0-9-_]{2,40}$/.test(normalizedAlias)) {
        return res.status(400).json({
          status: "error",
          message:
            "Custom alias must be 2–40 characters using letters, numbers, hyphens, or underscores",
        });
      }

      if (RESERVED_ALIASES.has(normalizedAlias)) {
        return res.status(409).json({
          status: "error",
          message: "That alias is reserved. Please choose another slug.",
        });
      }

      const existing = await ShortUrl.findOne({
        $or: [{ customAlias: normalizedAlias }, { shortId: normalizedAlias }],
        isDeleted: false,
      });

      if (existing) {
        return res.status(409).json({
          status: "error",
          message: "Custom alias is already taken",
        });
      }
    }

    // Calculate expiration date (clamped 1..3650 days)
    let expiresAt = null;
    if (expiresIn !== undefined && expiresIn !== "" && expiresIn !== null) {
      const parsedDays = Number.parseInt(expiresIn, 10);
      if (!Number.isFinite(parsedDays) || parsedDays < 1 || parsedDays > 3650) {
        return res.status(400).json({
          status: "error",
          message: "Expiration days must be between 1 and 3650",
        });
      }
      expiresAt = new Date(Date.now() + parsedDays * 24 * 60 * 60 * 1000);
    }

    // Hash password if provided
    let hashedPassword = null;
    if (typeof password === "string" && password.trim()) {
      hashedPassword = await bcrypt.hash(password.trim(), 10);
    }

    // Validate maxClicks if provided
    let parsedMaxClicks;
    if (maxClicks !== undefined && maxClicks !== "" && maxClicks !== null) {
      parsedMaxClicks = Number.parseInt(maxClicks, 10);
      if (
        !Number.isFinite(parsedMaxClicks) ||
        parsedMaxClicks < 1 ||
        parsedMaxClicks > 1000000
      ) {
        return res.status(400).json({
          status: "error",
          message: "Max clicks must be between 1 and 1,000,000",
        });
      }
    }

    const shortUrl = new ShortUrl({
      originalUrl: normalizedUrl,
      customAlias: normalizedAlias || undefined,
      title:
        typeof title === "string" && title.trim()
          ? title.trim().slice(0, 100)
          : undefined,
      description:
        typeof description === "string" && description.trim()
          ? description.trim().slice(0, 500)
          : undefined,
      userId: req.user?._id,
      expiresAt,
      password: hashedPassword,
      maxClicks: parsedMaxClicks || undefined,
      tags: tags || [],
    });

    await shortUrl.save();

    const baseUrl = resolveBaseUrl(req);
    const slug = shortUrl.customAlias || shortUrl.shortId;
    const shortLink = `${baseUrl}/${slug}`;
    const qrCodeDataUrl = await QRCode.toDataURL(shortLink);
    shortUrl.qrCode = qrCodeDataUrl;
    await shortUrl.save();

    await setCachedRedirect(slug, shortUrl);

    let guestQuota = null;
    if (!req.user) {
      const nextCount = guestCount + 1;
      const isProd = process.env.NODE_ENV === "production";
      res.cookie(GUEST_COOKIE_NAME, String(nextCount), {
        httpOnly: true,
        sameSite: isProd ? "none" : "lax",
        secure: isProd,
        maxAge: 30 * 24 * 60 * 60 * 1000,
      });
      guestQuota = { used: nextCount, limit: GUEST_SHORTEN_LIMIT };
    }

    res.status(201).json({
      status: "success",
      data: {
        _id: shortUrl._id,
        originalUrl: shortUrl.originalUrl,
        shortUrl: shortLink,
        shortId: slug,
        customAlias: shortUrl.customAlias || null,
        qrCode: qrCodeDataUrl,
        title: shortUrl.title,
        description: shortUrl.description,
        expiresAt: shortUrl.expiresAt,
        maxClicks: shortUrl.maxClicks || null,
        createdAt: shortUrl.createdAt,
        ...(guestQuota ? { guestQuota } : {}),
      },
    });
  } catch (error) {
    next(error);
  }
};

// Claim guest-created links after user signs in / registers
export const claimGuestUrls = async (req, res, next) => {
  try {
    const rawIds = Array.isArray(req.body?.shortIds) ? req.body.shortIds : [];
    const cleanIds = Array.from(
      new Set(
        rawIds
          .map((item) => (typeof item === "string" ? item.trim() : ""))
          .filter((id) => /^[a-zA-Z0-9-_]{2,40}$/.test(id)),
      ),
    ).slice(0, 10);

    if (cleanIds.length === 0) {
      return res.status(200).json({
        status: "success",
        data: { claimedCount: 0 },
      });
    }

    const lowerIds = cleanIds.map((id) => id.toLowerCase());
    const matchQuery = {
      isDeleted: false,
      $or: [{ shortId: { $in: cleanIds } }, { customAlias: { $in: lowerIds } }],
      $and: [{ $or: [{ userId: { $exists: false } }, { userId: null }] }],
    };

    const unclaimedDocs = await ShortUrl.find(matchQuery).select("_id shortId customAlias").lean();
    if (unclaimedDocs.length === 0) {
      return res.status(200).json({
        status: "success",
        data: { claimedCount: 0 },
      });
    }

    const unclaimedIds = unclaimedDocs.map((doc) => doc._id);
    const result = await ShortUrl.updateMany(
      { _id: { $in: unclaimedIds } },
      { $set: { userId: req.user._id } },
    );

    await ClickEvent.updateMany(
      { shortUrlId: { $in: unclaimedIds }, userId: null },
      { $set: { userId: req.user._id } },
    );

    for (const doc of unclaimedDocs) {
      await invalidateCachedRedirect(doc);
    }

    res.status(200).json({
      status: "success",
      data: { claimedCount: result.modifiedCount || 0 },
    });
  } catch (error) {
    next(error);
  }
};

// Redirect from short URL
export const redirectFromShortUrl = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { password } = req.query;
    const slug = typeof id === "string" ? id.trim() : "";
    const wantsHtml = Boolean(req.accepts("html") && !req.xhr);
    const userAgent = req.headers["user-agent"] || "";
    const isBot = isBotRequest(userAgent);

    let shortUrl = await getCachedRedirect(slug);

    if (!shortUrl || shortUrl.hasPassword || shortUrl.maxClicks) {
      const dbDoc = await ShortUrl.findOne({
        $or: [{ shortId: slug }, { customAlias: slug.toLowerCase() }],
        isDeleted: false,
      }).select(
        "+password userId originalUrl shortId customAlias isActive isDeleted expiresAt maxClicks clicks",
      );

      if (!dbDoc) {
        if (wantsHtml) {
          return res.status(404).send(
            renderStatusHtml({
              title: "Link not found",
              message: "This short link does not exist or has been removed.",
              slug,
            }),
          );
        }
        return res.status(404).json({
          status: "error",
          message: "Short URL not found",
        });
      }

      if (!dbDoc.canAccess()) {
        await invalidateCachedRedirect(dbDoc);
        let message = "This link is no longer available";
        if (dbDoc.isExpired()) message = "This link has expired";
        if (dbDoc.hasReachedMaxClicks())
          message = "This link has reached its maximum number of clicks";
        if (!dbDoc.isActive) message = "This link has been deactivated";

        if (wantsHtml) {
          return res.status(410).send(
            renderStatusHtml({
              title: "Link unavailable",
              message,
              slug,
            }),
          );
        }
        return res.status(410).json({ status: "error", message });
      }

      if (dbDoc.password) {
        if (!password) {
          if (wantsHtml) {
            return res.status(401).send(
              renderStatusHtml({
                title: "Password required",
                message: "Enter the password to continue to the destination URL.",
                slug,
                showPasswordForm: true,
              }),
            );
          }
          return res.status(401).json({
            status: "error",
            message: "This link is password protected",
            requiresPassword: true,
          });
        }

        const isValidPassword = await bcrypt.compare(
          String(password),
          dbDoc.password,
        );
        if (!isValidPassword) {
          if (wantsHtml) {
            return res.status(401).send(
              renderStatusHtml({
                title: "Password required",
                message: "Enter the password to continue to the destination URL.",
                slug,
                showPasswordForm: true,
                errorText: "Incorrect password. Please try again.",
              }),
            );
          }
          return res.status(401).json({
            status: "error",
            message: "Incorrect password",
            requiresPassword: true,
          });
        }
      }

      await setCachedRedirect(slug, dbDoc);
      shortUrl = {
        _id: dbDoc._id,
        userId: dbDoc.userId || null,
        originalUrl: dbDoc.originalUrl,
        isActive: dbDoc.isActive,
        isDeleted: dbDoc.isDeleted,
        expiresAt: dbDoc.expiresAt,
        maxClicks: dbDoc.maxClicks,
      };
    } else {
      const isExpired =
        shortUrl.expiresAt && new Date() > new Date(shortUrl.expiresAt);

      if (!shortUrl.isActive || shortUrl.isDeleted || isExpired) {
        await invalidateCachedRedirect({ shortId: slug, customAlias: slug });
        const message = isExpired
          ? "This link has expired"
          : "This link is no longer available";

        if (wantsHtml) {
          return res
            .status(410)
            .send(renderStatusHtml({ title: "Link unavailable", message, slug }));
        }
        return res.status(410).json({ status: "error", message });
      }
    }

    if (!isBot) {
      const parser = new UAParser(userAgent);
      const result = parser.getResult();
      const rawIp = req.ip || req.connection?.remoteAddress || "";

      const clickEventDoc = {
        shortUrlId: shortUrl._id,
        userId: shortUrl.userId || null,
        timestamp: new Date(),
        ipHash: hashVisitorIp(rawIp),
        userAgent: userAgent.slice(0, 300),
        referer: req.headers.referer || req.headers.referrer || "Direct",
        device: result.device.type || "Desktop",
        browser: result.browser.name || "Unknown",
        os: result.os.name || "Unknown",
      };

      if (shortUrl.maxClicks) {
        const updateResult = await ShortUrl.updateOne(
          { _id: shortUrl._id, clicks: { $lt: shortUrl.maxClicks } },
          { $inc: { clicks: 1 } },
        );

        if (updateResult.modifiedCount === 0) {
          await invalidateCachedRedirect({ shortId: slug, customAlias: slug });
          const message = "This link has reached its maximum number of clicks";
          if (wantsHtml) {
            return res
              .status(410)
              .send(renderStatusHtml({ title: "Link unavailable", message, slug }));
          }
          return res.status(410).json({ status: "error", message });
        }

        await ClickEvent.create(clickEventDoc);
      } else {
        const queued = await enqueueClickEvent(clickEventDoc);
        if (!queued) {
          await Promise.all([
            ShortUrl.updateOne({ _id: shortUrl._id }, { $inc: { clicks: 1 } }),
            ClickEvent.create(clickEventDoc),
          ]);
        }
      }
    }

    res.redirect(shortUrl.originalUrl);
  } catch (error) {
    next(error);
  }
};

// Get all URLs for a user
export const getUserUrls = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      sortBy = "createdAt",
      order = "desc",
      search = "",
      tag = "",
    } = req.query;

    const query = {
      userId: req.user._id,
      isDeleted: false,
    };

    if (search) {
      query.$or = [
        { originalUrl: { $regex: search, $options: "i" } },
        { title: { $regex: search, $options: "i" } },
        { customAlias: { $regex: search, $options: "i" } },
        { shortId: { $regex: search, $options: "i" } },
      ];
    }

    if (tag) {
      query.tags = tag;
    }

    const skip = (page - 1) * limit;
    const sortOrder = order === "asc" ? 1 : -1;

    const urls = await ShortUrl.find(query)
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(parseInt(limit, 10))
      .select("-clicksData -password -qrCode");

    const total = await ShortUrl.countDocuments(query);

    res.status(200).json({
      status: "success",
      data: {
        urls,
        pagination: {
          page: parseInt(page, 10),
          limit: parseInt(limit, 10),
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get single URL details
export const getUrlDetails = async (req, res, next) => {
  try {
    const { id } = req.params;

    const shortUrl = await ShortUrl.findOne({
      $or: [{ shortId: id }, { customAlias: id }, { _id: id }],
      userId: req.user._id,
      isDeleted: false,
    }).select("-clicksData -password");

    if (!shortUrl) {
      return res.status(404).json({
        status: "error",
        message: "URL not found",
      });
    }

    res.status(200).json({
      status: "success",
      data: shortUrl,
    });
  } catch (error) {
    next(error);
  }
};

// Update URL
export const updateUrl = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, isActive, tags } = req.body;

    const shortUrl = await ShortUrl.findOne({
      _id: id,
      userId: req.user._id,
      isDeleted: false,
    });

    if (!shortUrl) {
      return res.status(404).json({
        status: "error",
        message: "URL not found",
      });
    }

    if (title !== undefined) {
      shortUrl.title = typeof title === "string" ? title.trim().slice(0, 100) : "";
    }
    if (description !== undefined) {
      shortUrl.description =
        typeof description === "string" ? description.trim().slice(0, 500) : "";
    }
    if (isActive !== undefined) shortUrl.isActive = Boolean(isActive);
    if (tags !== undefined) shortUrl.tags = tags;

    await shortUrl.save();
    await invalidateCachedRedirect(shortUrl);

    const sanitized = shortUrl.toObject();
    delete sanitized.clicksData;
    delete sanitized.password;

    res.status(200).json({
      status: "success",
      data: sanitized,
    });
  } catch (error) {
    next(error);
  }
};

// Delete URL (soft delete)
export const deleteUrl = async (req, res, next) => {
  try {
    const { id } = req.params;

    const shortUrl = await ShortUrl.findOne({
      _id: id,
      userId: req.user._id,
      isDeleted: false,
    });

    if (!shortUrl) {
      return res.status(404).json({
        status: "error",
        message: "URL not found",
      });
    }

    shortUrl.isDeleted = true;
    await shortUrl.save();
    await invalidateCachedRedirect(shortUrl);

    res.status(200).json({
      status: "success",
      message: "URL deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Get URL statistics
export const getUrlStats = async (req, res, next) => {
  try {
    const { id } = req.params;

    const shortUrl = await ShortUrl.findOne({
      $or: [{ shortId: id }, { customAlias: id }, { _id: id }],
      userId: req.user._id,
      isDeleted: false,
    }).select("-clicksData -password");

    if (!shortUrl) {
      return res.status(404).json({
        status: "error",
        message: "URL not found",
      });
    }

    const [facetResult] = await ClickEvent.aggregate([
      { $match: { shortUrlId: shortUrl._id } },
      {
        $facet: {
          devices: [
            { $group: { _id: { $ifNull: ["$device", "Desktop"] }, count: { $sum: 1 } } },
          ],
          browsers: [
            { $group: { _id: { $ifNull: ["$browser", "Unknown"] }, count: { $sum: 1 } } },
          ],
          oses: [
            { $group: { _id: { $ifNull: ["$os", "Unknown"] }, count: { $sum: 1 } } },
          ],
          referers: [
            { $group: { _id: { $ifNull: ["$referer", "Direct"] }, count: { $sum: 1 } } },
          ],
          daily: [
            {
              $group: {
                _id: { $dateToString: { format: "%Y-%m-%d", date: "$timestamp" } },
                count: { $sum: 1 },
              },
            },
            { $sort: { _id: 1 } },
          ],
          recent: [{ $sort: { timestamp: -1 } }, { $limit: 20 }],
        },
      },
    ]);

    const toRecord = (items = []) => {
      const map = {};
      for (const item of items) {
        if (item._id) map[item._id] = item.count;
      }
      return map;
    };

    const deviceStats = toRecord(facetResult?.devices);
    const browserStats = toRecord(facetResult?.browsers);
    const osStats = toRecord(facetResult?.oses);
    const refererStats = toRecord(facetResult?.referers);
    const dailyClicks = toRecord(facetResult?.daily);

    // Merge legacy embedded clicksData if present from earlier links
    const legacyClicks = Array.isArray(shortUrl.clicksData) ? shortUrl.clicksData : [];
    for (const click of legacyClicks) {
      const dev = click.device || "Desktop";
      const brw = click.browser || "Unknown";
      const os = click.os || "Unknown";
      const ref = click.referer || "Direct";
      deviceStats[dev] = (deviceStats[dev] || 0) + 1;
      browserStats[brw] = (browserStats[brw] || 0) + 1;
      osStats[os] = (osStats[os] || 0) + 1;
      refererStats[ref] = (refererStats[ref] || 0) + 1;
      if (click.timestamp) {
        const date = new Date(click.timestamp).toISOString().split("T")[0];
        dailyClicks[date] = (dailyClicks[date] || 0) + 1;
      }
    }

    const recentClicks =
      (facetResult?.recent || []).length > 0
        ? facetResult.recent
        : legacyClicks.slice(-20).reverse();

    res.status(200).json({
      status: "success",
      data: {
        totalClicks: shortUrl.clicks,
        deviceStats,
        browserStats,
        osStats,
        refererStats,
        dailyClicks,
        recentClicks,
      },
    });
  } catch (error) {
    next(error);
  }
};
