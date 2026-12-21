import { useState } from "react";
import {
  Calendar,
  ChevronDown,
  Link2,
  Lock,
  SlidersHorizontal,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";

export default function CreateUrlForm({ onSuccess }) {
  const [url, setUrl] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState({
    customAlias: "",
    password: "",
    expiresIn: "",
  });

  const updateOption = (key, value) => {
    setOptions((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const normalizedUrl = url.trim();
    if (!normalizedUrl) {
      toast.error("Please enter a URL");
      return;
    }

    try {
      new URL(normalizedUrl);
    } catch {
      toast.error("Enter a valid URL starting with http:// or https://");
      return;
    }

    setLoading(true);

    try {
      const expiresIn = Number.parseInt(options.expiresIn, 10);
      const payload = {
        originalUrl: normalizedUrl,
        ...(options.customAlias.trim() && {
          customAlias: options.customAlias.trim(),
        }),
        ...(options.password.trim() && { password: options.password.trim() }),
        ...(Number.isFinite(expiresIn) && expiresIn > 0 && { expiresIn }),
      };

      const response = await api.post("/short_url/create", payload);
      toast.success("Short link created");
      onSuccess?.(response.data.data);

      setUrl("");
      setOptions({ customAlias: "", password: "", expiresIn: "" });
      setShowAdvanced(false);
    } catch (error) {
      if (!error.response) {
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
    <div className="surface-card p-6 sm:p-7">
      <div className="mb-5">
        <h2 className="text-[20px] font-medium text-[var(--ink-primary)]">
          Shorten a link
        </h2>
        <p className="mt-1 text-[14px] text-[var(--ink-secondary)]">
          Paste a destination URL and optionally customize its slug or rules.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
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
              type="url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="https://example.com/campaigns/launch"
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
            Optional slug, password, and expiry
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-150 ${
                showAdvanced ? "rotate-180" : ""
              }`}
              strokeWidth={1.5}
            />
          </button>

          {showAdvanced && (
            <div className="raised-panel animate-rise mt-3 grid gap-3 p-4 sm:grid-cols-3">
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-medium text-[var(--ink-secondary)]">
                  Custom alias
                </span>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-[13px] text-[var(--ink-muted)]">
                    /
                  </span>
                  <input
                    type="text"
                    value={options.customAlias}
                    onChange={(event) =>
                      updateOption("customAlias", event.target.value)
                    }
                    placeholder="spring-sale"
                    className="field pl-6 font-mono text-[13px]"
                  />
                </div>
              </label>

              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 text-[12px] font-medium text-[var(--ink-secondary)]">
                  <Lock className="h-3.5 w-3.5 text-[var(--ink-muted)]" strokeWidth={1.5} />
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
                  <Calendar className="h-3.5 w-3.5 text-[var(--ink-muted)]" strokeWidth={1.5} />
                  Expires in days
                </span>
                <input
                  type="number"
                  min="1"
                  value={options.expiresIn}
                  onChange={(event) =>
                    updateOption("expiresIn", event.target.value)
                  }
                  placeholder="7"
                  className="field tabular-nums"
                />
              </label>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full"
        >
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
    </div>
  );
}
