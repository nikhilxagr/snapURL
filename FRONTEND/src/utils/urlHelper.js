export const RESERVED_ALIASES = new Set([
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

export function normalizeDestinationUrl(rawValue = "") {
  const trimmed = String(rawValue).trim();
  if (!trimmed) {
    return { ok: false, error: "Please enter a destination URL" };
  }

  const hasScheme = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed);
  const candidate = hasScheme ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return {
        ok: false,
        error: "Only http:// and https:// URLs are supported",
      };
    }

    if (
      !parsed.hostname ||
      (!parsed.hostname.includes(".") && parsed.hostname !== "localhost")
    ) {
      return {
        ok: false,
        error: "Enter a valid domain such as example.com",
      };
    }

    return { ok: true, url: parsed.toString() };
  } catch {
    return {
      ok: false,
      error: "Enter a valid URL such as https://example.com",
    };
  }
}

export function validateCustomAlias(rawAlias = "") {
  const normalized = String(rawAlias).trim().toLowerCase();
  if (!normalized) return { ok: true, alias: "" };

  if (!/^[a-z0-9-_]{2,40}$/.test(normalized)) {
    return {
      ok: false,
      error:
        "Custom alias must be 2-40 characters (letters, numbers, hyphens, underscores)",
    };
  }

  if (RESERVED_ALIASES.has(normalized)) {
    return {
      ok: false,
      error: `"${normalized}" is reserved. Choose another alias`,
    };
  }

  return { ok: true, alias: normalized };
}

export function extractSlug(item) {
  if (!item) return "";
  if (item.customAlias) return item.customAlias;
  if (item.shortId) return item.shortId;
  if (item.shortUrl) {
    try {
      return new URL(item.shortUrl).pathname.replace(/^\/+/, "");
    } catch {
      return "";
    }
  }
  return "";
}

export function formatBrandedSlug(slug = "") {
  const clean = String(slug).replace(/^\/+/, "");
  return clean ? `snapurl/${clean}` : "snapurl/";
}

export function resolveWorkingShortUrl(slug, serverShortUrl = "") {
  const cleanSlug = String(slug || "").replace(/^\/+/, "");
  if (!cleanSlug) return serverShortUrl || "";

  const envAppUrl = (import.meta.env.VITE_APP_URL || "")
    .trim()
    .replace(/\/+$/, "");

  if (typeof window !== "undefined") {
    const isLocalHost =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";

    if (!isLocalHost) {
      if (envAppUrl && !envAppUrl.includes("localhost")) {
        return `${envAppUrl}/${cleanSlug}`;
      }
      return `${window.location.origin}/${cleanSlug}`;
    }
  }

  if (serverShortUrl) return serverShortUrl;
  return `${envAppUrl || "http://localhost:3000"}/${cleanSlug}`;
}
