export const GUEST_SHORTEN_LIMIT = 5;
export const GUEST_COUNT_STORAGE_KEY = "snapurl_guest_links_count";
export const GUEST_IDS_STORAGE_KEY = "snapurl_guest_link_ids";

export function readStoredGuestCount() {
  if (typeof window === "undefined") return 0;
  const raw = Number.parseInt(
    window.localStorage.getItem(GUEST_COUNT_STORAGE_KEY) || "0",
    10,
  );
  if (!Number.isFinite(raw) || raw < 0) return 0;
  return Math.min(raw, GUEST_SHORTEN_LIMIT);
}

export function saveStoredGuestCount(count) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(GUEST_COUNT_STORAGE_KEY, String(count));
}

export function readGuestLinkIds() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(GUEST_IDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id) => typeof id === "string" && id.trim());
  } catch {
    return [];
  }
}

export function addGuestLinkId(shortId) {
  if (typeof window === "undefined" || !shortId) return;
  const current = readGuestLinkIds();
  if (!current.includes(shortId)) {
    const next = [...current, shortId].slice(-10);
    window.localStorage.setItem(GUEST_IDS_STORAGE_KEY, JSON.stringify(next));
  }
}

export function clearGuestLinkStorage() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(GUEST_IDS_STORAGE_KEY);
  window.localStorage.removeItem(GUEST_COUNT_STORAGE_KEY);
}
