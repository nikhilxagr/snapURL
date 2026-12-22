import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BarChart2, Copy, Plus, Search, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";

export default function MyLinks() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchLinks = useCallback(async () => {
    try {
      const response = await api.get("/short_url/my-urls", {
        params: { page: 1, limit: 50, search },
      });
      setLinks(response.data.data.urls);
    } catch {
      toast.error("Failed to fetch links");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchLinks();
  }, [fetchLinks]);

  const handleCopy = async (url) => {
    try {
      const baseUrl = import.meta.env.VITE_APP_URL || "http://localhost:3000";
      const shortUrl = `${baseUrl}/${url.customAlias || url.shortId}`;
      await navigator.clipboard.writeText(shortUrl);
      toast.success("Copied to clipboard");
    } catch {
      toast.error("Failed to copy");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this link?")) return;

    try {
      await api.delete(`/short_url/${id}`);
      toast.success("Link deleted");
      fetchLinks();
    } catch {
      toast.error("Failed to delete");
    }
  };

  if (loading) {
    return (
      <div className="grid min-h-[50vh] place-items-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--hairline-strong)] border-t-[var(--accent)]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 border-b border-[var(--hairline)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-baseline gap-3">
            <h1 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[32px]">
              My links
            </h1>
            <span className="font-mono text-[13px] text-[var(--ink-muted)] tabular-nums">
              {links.length}
            </span>
          </div>
          <p className="mt-1.5 text-[14px] text-[var(--ink-secondary)]">
            Search, copy, inspect, or remove your shortened URLs
          </p>
        </div>

        <Link to="/" className="btn-primary btn-sm self-start sm:self-auto">
          <Plus className="h-4 w-4" strokeWidth={1.5} />
          New link
        </Link>
      </header>

      <div className="relative max-w-md">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
          strokeWidth={1.5}
        />
        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by URL or slug"
          className="field pl-9"
          aria-label="Search links"
        />
      </div>

      <div className="surface-card overflow-hidden">
        {links.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-[14px] text-[var(--ink-secondary)]">
              No links match your search
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--hairline)]">
            {links.map((link) => (
              <div
                key={link._id}
                className="flex flex-col gap-3 px-6 py-4 transition-colors duration-150 hover:bg-[var(--bg-page)]/60 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
              >
                <div className="min-w-0 flex-1">
                  <Link
                    to={`/link/${link._id}`}
                    className="block truncate text-[14px] font-medium text-[var(--ink-primary)] hover:text-[var(--accent)]"
                  >
                    {link.originalUrl}
                  </Link>
                  <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[var(--ink-muted)]">
                    <span className="font-mono text-[var(--accent)]">
                      /{link.customAlias || link.shortId}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          link.isActive
                            ? "bg-[var(--positive)]"
                            : "bg-[var(--ink-muted)]"
                        }`}
                        aria-hidden="true"
                      />
                      {link.isActive ? "Active" : "Inactive"}
                    </span>
                    <span className="tabular-nums">
                      {new Date(link.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span className="font-mono text-[13px] text-[var(--ink-primary)] tabular-nums">
                    {link.clicks.toLocaleString()} clicks
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleCopy(link)}
                      className="icon-btn"
                      title="Copy short URL"
                      aria-label="Copy short URL"
                    >
                      <Copy className="h-4 w-4" strokeWidth={1.5} />
                    </button>

                    <Link
                      to={`/link/${link._id}`}
                      className="icon-btn"
                      title="View link details"
                      aria-label="View link details"
                    >
                      <BarChart2 className="h-4 w-4" strokeWidth={1.5} />
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleDelete(link._id)}
                      className="icon-btn hover:text-[var(--negative)]"
                      title="Delete link"
                      aria-label="Delete link"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
