import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  ExternalLink,
  Pause,
  Pencil,
  Play,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import {
  extractSlug,
  formatBrandedSlug,
  resolveWorkingShortUrl,
} from "../utils/urlHelper";

function BreakdownList({ title, data }) {
  const entries = Object.entries(data || {}).sort((a, b) => b[1] - a[1]);

  return (
    <div className="surface-card p-5">
      <h2 className="text-[15px] font-medium text-[var(--ink-primary)]">
        {title}
      </h2>
      {entries.length === 0 ? (
        <p className="mt-3 text-[13px] text-[var(--ink-muted)]">
          No clicks recorded yet
        </p>
      ) : (
        <dl className="mt-3 divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]">
          {entries.slice(0, 6).map(([label, count]) => (
            <div
              key={label}
              className="flex items-center justify-between gap-4 py-2 text-[13px]"
            >
              <dt className="truncate text-[var(--ink-secondary)]">{label}</dt>
              <dd className="font-mono text-[var(--ink-primary)] tabular-nums">
                {count}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

export default function LinkDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [titleDraft, setTitleDraft] = useState("");
  const [descriptionDraft, setDescriptionDraft] = useState("");

  const { data, isLoading, error } = useQuery({
    queryKey: ["link-details", id],
    queryFn: async () => {
      const [linkRes, statsRes] = await Promise.all([
        api.get(`/short_url/${id}`),
        api.get(`/short_url/${id}/stats`),
      ]);
      return {
        link: linkRes.data.data,
        stats: statsRes.data.data,
      };
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (payload) => {
      const response = await api.patch(`/short_url/${id}`, payload);
      return response.data.data;
    },
    onSuccess: (_, variables) => {
      if (variables.isActive !== undefined) {
        toast.success(variables.isActive ? "Link activated" : "Link paused");
      } else {
        toast.success("Link updated");
        setIsEditing(false);
      }
      queryClient.invalidateQueries({ queryKey: ["link-details", id] });
      queryClient.invalidateQueries({ queryKey: ["my-urls"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: () => {
      toast.error("Failed to update link");
    },
  });

  if (isLoading) {
    return (
      <div className="grid min-h-[50vh] place-items-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--hairline-strong)] border-t-[var(--accent)]" />
      </div>
    );
  }

  if (error || !data?.link) {
    return (
      <div className="surface-card p-6 sm:p-8">
        <h1 className="text-[24px] font-medium text-[var(--ink-primary)]">
          Link not found
        </h1>
        <p className="mt-2 text-[14px] text-[var(--ink-secondary)]">
          Unable to load this link or it was deleted.
        </p>
        <button
          type="button"
          onClick={() => navigate("/my-links")}
          className="btn-primary btn-sm mt-5"
        >
          Back to My links
        </button>
      </div>
    );
  }

  const { link, stats } = data;
  const slug = extractSlug(link);
  const brandedSlug = formatBrandedSlug(slug);
  const shortUrl = resolveWorkingShortUrl(slug);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const handleDownloadQR = () => {
    if (!link?.qrCode) return;

    const anchor = document.createElement("a");
    anchor.href = link.qrCode;
    anchor.download = `qr-${slug || "link"}.png`;
    anchor.click();
    toast.success("QR code downloaded");
  };

  const handleStartEdit = () => {
    setTitleDraft(link.title || "");
    setDescriptionDraft(link.description || "");
    setIsEditing(true);
  };

  const handleSaveMeta = (event) => {
    event.preventDefault();
    updateMutation.mutate({
      title: titleDraft.trim(),
      description: descriptionDraft.trim(),
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/my-links"
          className="inline-flex items-center gap-2 text-[13px] font-medium text-[var(--ink-secondary)] transition-colors duration-150 hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          Back to My links
        </Link>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[32px]">
              {link.title || "Link details"}
            </h1>
            {link.description && (
              <p className="mt-1 text-[14px] text-[var(--ink-secondary)]">
                {link.description}
              </p>
            )}
            <p className="mt-1 font-mono text-[13px] text-[var(--accent)]">
              {brandedSlug}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--hairline)] bg-[var(--bg-surface)] px-3 text-[13px] font-medium text-[var(--ink-primary)]">
              <span
                className={`h-2 w-2 rounded-full ${
                  link.isActive
                    ? "bg-[var(--positive)]"
                    : "bg-[var(--ink-muted)]"
                }`}
                aria-hidden="true"
              />
              {link.isActive ? "Active" : "Paused"}
            </span>

            <button
              type="button"
              onClick={handleStartEdit}
              className="btn-secondary btn-sm"
            >
              <Pencil className="h-3.5 w-3.5 text-[var(--ink-muted)]" strokeWidth={1.5} />
              Edit label
            </button>

            <button
              type="button"
              onClick={() =>
                updateMutation.mutate({ isActive: !link.isActive })
              }
              disabled={updateMutation.isPending}
              className="btn-secondary btn-sm"
            >
              {link.isActive ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-[var(--ink-muted)]" strokeWidth={1.5} />
                  Pause link
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.5} />
                  Activate link
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {isEditing && (
        <form
          onSubmit={handleSaveMeta}
          className="surface-card animate-rise space-y-4 p-6"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-medium text-[var(--ink-secondary)]">
                Link title
              </span>
              <input
                type="text"
                maxLength={100}
                value={titleDraft}
                onChange={(event) => setTitleDraft(event.target.value)}
                placeholder="Campaign or asset label"
                className="field"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-[12px] font-medium text-[var(--ink-secondary)]">
                Notes
              </span>
              <input
                type="text"
                maxLength={500}
                value={descriptionDraft}
                onChange={(event) => setDescriptionDraft(event.target.value)}
                placeholder="Optional description"
                className="field"
              />
            </label>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="btn-primary btn-sm"
            >
              Save changes
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="btn-secondary btn-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.5fr_0.5fr]">
        <div className="surface-card overflow-hidden">
          <div className="space-y-4 p-6">
            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-[var(--ink-muted)]">
                Short link
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="flex h-10 flex-1 items-center justify-between gap-2 overflow-hidden rounded-lg border border-[var(--hairline-strong)] bg-[var(--bg-raised)] px-3 font-mono text-[13px] text-[var(--accent)]">
                  <span className="truncate font-medium">{brandedSlug}</span>
                  <span className="hidden truncate text-[11px] text-[var(--ink-muted)] sm:inline">
                    {shortUrl}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="btn-primary btn-sm"
                >
                  {copied ? (
                    <Check className="h-4 w-4" strokeWidth={1.5} />
                  ) : (
                    <Copy className="h-4 w-4" strokeWidth={1.5} />
                  )}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-[var(--ink-muted)]">
                Destination URL
              </label>
              <div className="flex items-center gap-2">
                <div className="flex h-10 min-w-0 flex-1 items-center rounded-lg border border-[var(--hairline)] bg-[var(--bg-page)] px-3">
                  <span className="truncate text-[13px] text-[var(--ink-secondary)]">
                    {link.originalUrl}
                  </span>
                </div>
                <a
                  href={link.originalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="icon-btn h-10 w-10 shrink-0 border border-[var(--hairline-strong)] bg-[var(--bg-surface)]"
                  title="Open destination URL"
                  aria-label="Open destination URL"
                >
                  <ExternalLink className="h-4 w-4" strokeWidth={1.5} />
                </a>
              </div>
            </div>
          </div>

          <dl className="grid grid-cols-2 divide-y divide-[var(--hairline)] border-t border-[var(--hairline)] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <div className="p-5">
              <dt className="text-[12px] font-medium text-[var(--ink-muted)]">
                Total clicks
              </dt>
              <dd className="mt-1.5 text-[24px] font-medium text-[var(--ink-primary)] tabular-nums">
                {(stats?.totalClicks || 0).toLocaleString()}
                {link.maxClicks ? (
                  <span className="text-[13px] text-[var(--ink-muted)]">
                    {" "}
                    / {link.maxClicks.toLocaleString()}
                  </span>
                ) : null}
              </dd>
            </div>
            <div className="p-5">
              <dt className="text-[12px] font-medium text-[var(--ink-muted)]">
                Status
              </dt>
              <dd className="mt-1.5 text-[15px] font-medium text-[var(--ink-primary)]">
                {link.isActive ? "Active" : "Paused"}
              </dd>
            </div>
            <div className="p-5">
              <dt className="text-[12px] font-medium text-[var(--ink-muted)]">
                Created
              </dt>
              <dd className="mt-1.5 font-mono text-[13px] text-[var(--ink-primary)] tabular-nums">
                {new Date(link.createdAt).toLocaleDateString()}
              </dd>
            </div>
            <div className="p-5">
              <dt className="text-[12px] font-medium text-[var(--ink-muted)]">
                Expires
              </dt>
              <dd className="mt-1.5 font-mono text-[13px] text-[var(--ink-primary)] tabular-nums">
                {link.expiresAt
                  ? new Date(link.expiresAt).toLocaleDateString()
                  : "Never"}
              </dd>
            </div>
          </dl>
        </div>

        {link.qrCode && (
          <div className="surface-card flex flex-col items-center justify-between p-6 text-center">
            <div>
              <p className="text-[13px] font-medium text-[var(--ink-primary)]">
                QR code
              </p>
              <img
                src={link.qrCode}
                alt={`QR code for ${brandedSlug}`}
                className="mx-auto mt-3 h-40 w-40 rounded-lg border border-[var(--hairline)] bg-white p-2"
              />
            </div>

            <button
              type="button"
              onClick={handleDownloadQR}
              className="btn-secondary btn-sm mt-4 w-full"
            >
              <Download className="h-4 w-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
              Download PNG
            </button>
          </div>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <BreakdownList title="Devices" data={stats?.deviceStats} />
        <BreakdownList title="Browsers" data={stats?.browserStats} />
        <BreakdownList title="Referrers" data={stats?.refererStats} />
      </div>
    </div>
  );
}
