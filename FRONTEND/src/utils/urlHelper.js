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

function getSelfHostnames() {
  const hosts = new Set([
    "snapurl-url-shortner.vercel.app",
    "snapurl-url-shortner.onrender.com",
  ]);

  if (typeof window !== "undefined" && window.location.hostname) {
    hosts.add(window.location.hostname.toLowerCase());
  }

  const envUrls = [
    import.meta.env.VITE_APP_URL,
    import.meta.env.VITE_API_URL,
  ];
  for (const val of envUrls) {
    if (!val) continue;
    try {
      hosts.add(new URL(val).hostname.toLowerCase());
    } catch {
      // Ignore invalid env url
    }
  }
  return hosts;
}

function isPrivateHost(hostname = "") {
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

  const match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!match) return false;

  const a = Number(match[1]);
  const b = Number(match[2]);
  if (a === 10 || a === 127 || a === 0) return true;
  if (a === 169 && b === 254) return true;
  if (a === 192 && b === 168) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  return false;
}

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

    const hostname = parsed.hostname.toLowerCase();
    if (!hostname || (!hostname.includes(".") && hostname !== "localhost")) {
      return {
        ok: false,
        error: "Enter a valid domain such as example.com",
      };
    }

    if (getSelfHostnames().has(hostname)) {
      return {
        ok: false,
        error: "Cannot shorten a snapURL link to prevent redirect loops",
      };
    }

    if (isPrivateHost(hostname)) {
      return {
        ok: false,
        error: "Local or private network URLs cannot be shortened",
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
