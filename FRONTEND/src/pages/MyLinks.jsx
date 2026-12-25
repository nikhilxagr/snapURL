import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BarChart2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Pause,
  Play,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/useAuth";
import api from "../services/api";
import {
  extractSlug,
  formatBrandedSlug,
  resolveWorkingShortUrl,
} from "../utils/urlHelper";

const PAGE_LIMIT = 15;

export default function MyLinks() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["my-urls", user?.id || "anon", debouncedSearch, page],
    queryFn: async () => {
      const response = await api.get("/short_url/my-urls", {
        params: { page, limit: PAGE_LIMIT, search: debouncedSearch },
      });
      return {
        urls: response.data.data?.urls || [],
        pagination: response.data.data?.pagination || {
          page: 1,
          limit: PAGE_LIMIT,
          total: 0,
          pages: 1,
        },
      };
    },
    enabled: Boolean(user),
    placeholderData: (previousData) => previousData,
  });

  const links = data?.urls || [];
  const pagination = data?.pagination || { page: 1, pages: 1, total: links.length };

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }) => {
      await api.patch(`/short_url/${id}`, { isActive });
      return { id, isActive };
    },
    onSuccess: ({ id, isActive }) => {
      toast.success(isActive ? "Link activated" : "Link paused");
      queryClient.invalidateQueries({ queryKey: ["my-urls"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["link-details", id] });
    },
    onError: () => {
      toast.error("Failed to update link status");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/short_url/${id}`);
    },
    onSuccess: () => {
      toast.success("Link deleted");
      if (links.length === 1 && page > 1) {
        setPage((prev) => Math.max(1, prev - 1));
      }
      queryClient.invalidateQueries({ queryKey: ["my-urls"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: () => {
      toast.error("Failed to delete");
    },
  });

  const handleCopy = async (urlItem) => {
    try {
      const slug = extractSlug(urlItem);
      const shortUrl = resolveWorkingShortUrl(slug);
      await navigator.clipboard.writeText(shortUrl);
      toast.success("Copied to clipboard");
    } catch {
      toast.error("Failed to copy");
    }
  };

  const handleDelete = (id) => {
    if (!confirm("Delete this link?")) return;
    deleteMutation.mutate(id);
  };

  if (isLoading) {
    return (
      <div className="grid min-h-[50vh] place-items-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--hairline-strong)] border-t-[var(--accent)]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="surface-card p-6 sm:p-8">
        <h1 className="text-[28px] font-medium text-[var(--ink-primary)]">
          My links
        </h1>
        <p className="mt-2 text-[14px] text-[var(--negative)]">
          Failed to fetch links
        </p>
        <button onClick={() => refetch()} className="btn-primary btn-sm mt-5">
          Retry
        </button>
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
              {pagination.total}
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
          placeholder="Search by URL, title, or slug"
          className="field pl-9"
          aria-label="Search links"
        />
      </div>

      <div className="surface-card overflow-hidden">
        {links.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-[14px] text-[var(--ink-secondary)]">
              {debouncedSearch
                ? `No links match "${debouncedSearch}"`
                : "No links created yet"}
            </p>
            {!debouncedSearch && (
              <Link to="/" className="btn-primary btn-sm mt-4">
                Create your first link
              </Link>
            )}
          </div>
        ) : (
          <div className="divide-y divide-[var(--hairline)]">
            {links.map((link) => {
              const slug = extractSlug(link);
              return (
                <div
                  key={link._id}
                  className="flex flex-col gap-3 px-6 py-4 transition-colors duration-150 hover:bg-[var(--bg-page)]/60 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                >
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/link/${link._id}`}
                      className="block truncate text-[14px] font-medium text-[var(--ink-primary)] hover:text-[var(--accent)]"
                    >
                      {link.title || link.originalUrl}
                    </Link>
                    {link.title && (
                      <p className="truncate text-[12px] text-[var(--ink-muted)]">
                        {link.originalUrl}
                      </p>
                    )}
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[var(--ink-muted)]">
                      <span className="font-mono text-[var(--accent)]">
                        {formatBrandedSlug(slug)}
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
                      {link.maxClicks
                        ? `${link.clicks.toLocaleString()} / ${link.maxClicks.toLocaleString()}`
                        : `${link.clicks.toLocaleString()} clicks`}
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

                      <button
                        type="button"
                        onClick={() =>
                          toggleActiveMutation.mutate({
                            id: link._id,
                            isActive: !link.isActive,
                          })
                        }
                        disabled={toggleActiveMutation.isPending}
                        className="icon-btn"
                        title={link.isActive ? "Pause link" : "Activate link"}
                        aria-label={link.isActive ? "Pause link" : "Activate link"}
                      >
                        {link.isActive ? (
                          <Pause className="h-4 w-4" strokeWidth={1.5} />
                        ) : (
                          <Play className="h-4 w-4" strokeWidth={1.5} />
                        )}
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
                        disabled={deleteMutation.isPending}
                        className="icon-btn hover:text-[var(--negative)]"
                        title="Delete link"
                        aria-label="Delete link"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {pagination.pages > 1 && (
          <div className="flex items-center justify-between border-t border-[var(--hairline)] bg-[var(--bg-card-tint)] px-6 py-3">
            <span className="font-mono text-[12px] text-[var(--ink-muted)] tabular-nums">
              Page {page} of {pagination.pages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                disabled={page <= 1}
                className="btn-secondary btn-sm disabled:opacity-45"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
                Previous
              </button>
              <button
                type="button"
                onClick={() =>
                  setPage((prev) => Math.min(pagination.pages, prev + 1))
                }
                disabled={page >= pagination.pages}
                className="btn-secondary btn-sm disabled:opacity-45"
              >
                Next
                <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
