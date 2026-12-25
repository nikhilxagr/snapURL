import { useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  Link2,
  Lock,
  MousePointerClick,
  SlidersHorizontal,
  Tag,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/useAuth";
import api from "../services/api";
import {
  addGuestLinkId,
  GUEST_SHORTEN_LIMIT,
  readStoredGuestCount,
  saveStoredGuestCount,
} from "../utils/guestLinks";
import {
  formatBrandedSlug,
  normalizeDestinationUrl,
  validateCustomAlias,
} from "../utils/urlHelper";

export default function CreateUrlForm({ onSuccess }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [url, setUrl] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [guestCount, setGuestCount] = useState(() => readStoredGuestCount());
  const [options, setOptions] = useState({
    customAlias: "",
    title: "",
    maxClicks: "",
    password: "",
    expiresIn: "",
  });

  const isGuestBlocked = !user && guestCount >= GUEST_SHORTEN_LIMIT;
  const remainingGuestLinks = Math.max(0, GUEST_SHORTEN_LIMIT - guestCount);
  const previewSlug = options.customAlias.trim().toLowerCase() || "your-slug";

  const updateOption = (key, value) => {
    setOptions((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;

    if (isGuestBlocked) {
      toast.error("Free limit of 5 guest links reached. Sign up to continue.");
      return;
    }

    const urlCheck = normalizeDestinationUrl(url);
    if (!urlCheck.ok) {
      toast.error(urlCheck.error);
      return;
    }

    const aliasCheck = validateCustomAlias(options.customAlias);
    if (!aliasCheck.ok) {
      toast.error(aliasCheck.error);
      return;
    }

    let parsedExpiry;
    if (options.expiresIn.trim()) {
      parsedExpiry = Number.parseInt(options.expiresIn, 10);
      if (!Number.isFinite(parsedExpiry) || parsedExpiry < 1 || parsedExpiry > 3650) {
        toast.error("Expiration days must be between 1 and 3650");
        return;
      }
    }

    let parsedMaxClicks;
    if (options.maxClicks.trim()) {
      parsedMaxClicks = Number.parseInt(options.maxClicks, 10);
      if (
        !Number.isFinite(parsedMaxClicks) ||
        parsedMaxClicks < 1 ||
        parsedMaxClicks > 1000000
      ) {
        toast.error("Max clicks must be between 1 and 1,000,000");
        return;
      }
    }

    setLoading(true);

    try {
      const payload = {
        originalUrl: urlCheck.url,
        ...(aliasCheck.alias && { customAlias: aliasCheck.alias }),
        ...(user && options.title.trim() && { title: options.title.trim() }),
        ...(parsedMaxClicks && { maxClicks: parsedMaxClicks }),
        ...(options.password.trim() && { password: options.password.trim() }),
        ...(parsedExpiry && { expiresIn: parsedExpiry }),
      };

      const response = await api.post("/short_url/create", payload);
      const created = response.data.data;

      if (!user) {
        const nextCount =
          created?.guestQuota?.used ??
          Math.min(GUEST_SHORTEN_LIMIT, guestCount + 1);
        setGuestCount(nextCount);
        saveStoredGuestCount(nextCount);
        if (created?.shortId) {
          addGuestLinkId(created.shortId);
        }
      } else {
        queryClient.invalidateQueries({ queryKey: ["dashboard"] });
        queryClient.invalidateQueries({ queryKey: ["my-urls"] });
      }

      toast.success("Short link created");
      onSuccess?.(created);

      setUrl("");
      setOptions({
        customAlias: "",
        title: "",
        maxClicks: "",
        password: "",
        expiresIn: "",
      });
      setShowAdvanced(false);
    } catch (error) {
      if (
        error.response?.status === 403 &&
        error.response?.data?.code === "GUEST_LIMIT_REACHED"
      ) {
        setGuestCount(GUEST_SHORTEN_LIMIT);
        saveStoredGuestCount(GUEST_SHORTEN_LIMIT);
        toast.error(
          error.response.data.message ||
            "Free guest limit of 5 links reached. Sign up to continue.",
        );
      } else if (error.response?.status === 429) {
        toast.error("Rate limit reached. Please wait a moment and try again.");
      } else if (!error.response) {
        const apiUrl =
          import.meta.env.VITE_API_URL || "http://localhost:3000/api";
        toast.error(
          `Cannot reach backend at ${apiUrl}. Verify the server is running.`,
        );
      } else if (error.response.status === 503) {
        toast.error(
          error.response.data?.message ||
            "Database is unavailable. Check the backend connection.",
        );
      } else {
        toast.error(
          error.response?.data?.message || "Failed to create short link",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-black/15 bg-[var(--bg-card-tint)] text-[var(--ink-primary)] shadow-[var(--shadow-md)]">
      <div className="border-b border-[var(--hairline)] bg-[#e6eeed] px-6 py-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[19px] font-medium text-[var(--ink-primary)]">
              Shorten a link
            </h2>
            <p className="mt-0.5 text-[13px] text-[var(--ink-secondary)]">
              Paste any URL to publish a{" "}
              <span className="font-mono text-[var(--accent)]">
                {formatBrandedSlug(previewSlug)}
              </span>{" "}
              short link.
            </p>
          </div>
          {!user && (
            <span className="shrink-0 rounded-md border border-[var(--hairline-strong)] bg-white/80 px-2 py-0.5 font-mono text-[12px] text-[var(--ink-primary)] tabular-nums">
              {guestCount}/{GUEST_SHORTEN_LIMIT} free
            </span>
          )}
        </div>

        {!user && (
          <div className="mt-3 space-y-1.5">
            <div
              className="grid grid-cols-5 gap-1.5"
              role="progressbar"
              aria-valuenow={guestCount}
              aria-valuemin={0}
              aria-valuemax={GUEST_SHORTEN_LIMIT}
              aria-label="Free guest short links used"
            >
              {Array.from({ length: GUEST_SHORTEN_LIMIT }).map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 rounded-full transition-colors duration-150 ${
                    idx < guestCount
                      ? "bg-[var(--accent)]"
                      : "bg-[rgba(17,24,39,0.12)]"
                  }`}
                />
              ))}
            </div>
            <p className="text-[12px] text-[var(--ink-secondary)]">
              {isGuestBlocked
                ? "Guest trial finished — create a free account to continue"
                : `${remainingGuestLinks} free ${
                    remainingGuestLinks === 1 ? "link" : "links"
                  } remaining before sign up`}
            </p>
          </div>
        )}
      </div>

      <div className="p-6">
        {isGuestBlocked ? (
          <div className="space-y-4 rounded-xl border border-[var(--hairline-strong)] bg-white p-5">
            <div>
              <h3 className="text-[16px] font-medium text-[var(--ink-primary)]">
                5 of 5 free links used
              </h3>
              <p className="mt-1 text-[14px] leading-[1.55] text-[var(--ink-secondary)]">
                Sign up for a free account to shorten unlimited URLs, edit or
                delete links, and view click analytics.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <RouterLink to="/register" className="btn-primary btn-sm">
                Create free account
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </RouterLink>
              <RouterLink to="/login" className="btn-secondary btn-sm">
                Sign in
              </RouterLink>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-medium text-[var(--ink-secondary)]">
                Destination URL
              </span>
              <div className="relative">
                <Link2
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
                  strokeWidth={1.5}
                />
                <input
                  type="text"
                  inputMode="url"
                  value={url}
                  onChange={(event) => setUrl(event.target.value)}
                  placeholder="example.com/campaigns/launch"
                  className="field pl-9"
                  required
                />
              </div>
            </label>

            <div>
              <button
                type="button"
                onClick={() => setShowAdvanced((prev) => !prev)}
                aria-expanded={showAdvanced}
                className="inline-flex items-center gap-2 rounded-md py-1 text-[13px] font-medium text-[var(--accent)] transition-colors duration-150 hover:text-[var(--accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <SlidersHorizontal className="h-4 w-4" strokeWidth={1.5} />
                {user
                  ? "Custom slug, title, password & expiry"
                  : "Optional slug, password, and expiry"}
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-150 ${
                    showAdvanced ? "rotate-180" : ""
                  }`}
                  strokeWidth={1.5}
                />
              </button>

              {showAdvanced && (
                <div className="animate-rise mt-3 grid gap-3 rounded-xl border border-[var(--hairline)] bg-[#e8efee] p-3.5 sm:grid-cols-3">
                  <label className="block">
                    <span className="mb-1.5 block text-[12px] font-medium text-[var(--ink-secondary)]">
                      Custom alias
                    </span>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-[11px] text-[var(--ink-muted)]">
                        snapurl/
                      </span>
                      <input
                        type="text"
                        value={options.customAlias}
                        onChange={(event) =>
                          updateOption("customAlias", event.target.value)
                        }
                        placeholder="spring-sale"
                        className="field pl-[66px] font-mono text-[13px]"
                      />
                    </div>
                  </label>

                  <label className="block">
                    <span className="mb-1.5 flex items-center gap-1.5 text-[12px] font-medium text-[var(--ink-secondary)]">
                      <Lock
                        className="h-3.5 w-3.5 text-[var(--ink-muted)]"
                        strokeWidth={1.5}
                      />
                      Password
                    </span>
                    <input
                      type="password"
                      value={options.password}
                      onChange={(event) =>
                        updateOption("password", event.target.value)
                      }
                      placeholder="Optional"
                      className="field"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1.5 flex items-center gap-1.5 text-[12px] font-medium text-[var(--ink-secondary)]">
                      <Calendar
                        className="h-3.5 w-3.5 text-[var(--ink-muted)]"
                        strokeWidth={1.5}
                      />
                      Expires in days
                    </span>
                    <input
                      type="number"
                      min="1"
                      max="3650"
                      value={options.expiresIn}
                      onChange={(event) =>
                        updateOption("expiresIn", event.target.value)
                      }
                      placeholder="7"
                      className="field tabular-nums"
                    />
                  </label>

                  {user && (
                    <>
                      <label className="block sm:col-span-2">
                        <span className="mb-1.5 flex items-center gap-1.5 text-[12px] font-medium text-[var(--ink-secondary)]">
                          <Tag
                            className="h-3.5 w-3.5 text-[var(--ink-muted)]"
                            strokeWidth={1.5}
                          />
                          Link label (optional)
                        </span>
                        <input
                          type="text"
                          maxLength={100}
                          value={options.title}
                          onChange={(event) =>
                            updateOption("title", event.target.value)
                          }
                          placeholder="Q4 launch deck"
                          className="field"
                        />
                      </label>

                      <label className="block">
                        <span className="mb-1.5 flex items-center gap-1.5 text-[12px] font-medium text-[var(--ink-secondary)]">
                          <MousePointerClick
                            className="h-3.5 w-3.5 text-[var(--ink-muted)]"
                            strokeWidth={1.5}
                          />
                          Max clicks
                        </span>
                        <input
                          type="number"
                          min="1"
                          max="1000000"
                          value={options.maxClicks}
                          onChange={(event) =>
                            updateOption("maxClicks", event.target.value)
                          }
                          placeholder="Unlimited"
                          className="field tabular-nums"
                        />
                      </label>
                    </>
                  )}
                </div>
              )}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Creating link
                </>
              ) : (
                "Shorten URL"
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
