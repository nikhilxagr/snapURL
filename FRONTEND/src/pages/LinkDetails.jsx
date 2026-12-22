import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, Copy, Download, ExternalLink } from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";

export default function LinkDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [link, setLink] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const fetchLinkDetails = useCallback(async () => {
    try {
      const [linkRes, statsRes] = await Promise.all([
        api.get(`/short_url/${id}`),
        api.get(`/short_url/${id}/stats`),
      ]);
      setLink(linkRes.data.data);
      setStats(statsRes.data.data);
    } catch {
      toast.error("Failed to fetch link details");
      navigate("/my-links");
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchLinkDetails();
  }, [fetchLinkDetails]);

  const shortUrl = link
    ? `${import.meta.env.VITE_APP_URL || "http://localhost:3000"}/${link.customAlias || link.shortId}`
    : "";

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
    anchor.download = `qr-${link.shortId || "link"}.png`;
    anchor.click();
    toast.success("QR code downloaded");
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
              Link details
            </h1>
            <p className="mt-1 font-mono text-[13px] text-[var(--accent)]">
              /{link.customAlias || link.shortId}
            </p>
          </div>

          <span className="inline-flex items-center gap-2 rounded-md border border-[var(--hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-[13px] font-medium text-[var(--ink-primary)]">
            <span
              className={`h-2 w-2 rounded-full ${
                link.isActive ? "bg-[var(--positive)]" : "bg-[var(--ink-muted)]"
              }`}
              aria-hidden="true"
            />
            {link.isActive ? "Active" : "Inactive"}
          </span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_0.5fr]">
        <div className="surface-card overflow-hidden">
          <div className="space-y-4 p-6">
            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-[var(--ink-muted)]">
                Short URL
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <code className="flex h-10 flex-1 items-center truncate rounded-lg border border-[var(--hairline-strong)] bg-[var(--bg-raised)] px-3 font-mono text-[13px] text-[var(--accent)]">
                  {shortUrl}
                </code>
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
              </dd>
            </div>
            <div className="p-5">
              <dt className="text-[12px] font-medium text-[var(--ink-muted)]">
                Status
              </dt>
              <dd className="mt-1.5 text-[15px] font-medium text-[var(--ink-primary)]">
                {link.isActive ? "Active" : "Inactive"}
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
                alt={`QR code for ${shortUrl}`}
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
    </div>
  );
}
