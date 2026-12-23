import { useState } from "react";
import { Check, Copy, Download, ExternalLink, QrCode } from "lucide-react";
import toast from "react-hot-toast";
import {
  extractSlug,
  formatBrandedSlug,
  resolveWorkingShortUrl,
} from "../utils/urlHelper";

export default function UrlResult({ data }) {
  const [copied, setCopied] = useState(false);
  const [showQR, setShowQR] = useState(false);

  if (!data) return null;

  const slug = extractSlug(data);
  const brandedSlug = formatBrandedSlug(slug);
  const workingShortUrl = resolveWorkingShortUrl(slug, data.shortUrl);
  const originalUrl = data.originalUrl || "";

  const handleCopy = async () => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(workingShortUrl);
      } else {
        const input = document.createElement("textarea");
        input.value = workingShortUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
      }
      setCopied(true);
      toast.success("Short link copied");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Failed to copy URL");
    }
  };

  const handleDownloadQR = () => {
    if (!data.qrCode) return;

    const link = document.createElement("a");
    link.href = data.qrCode;
    link.download = `qr-${slug || "link"}.png`;
    link.click();
    toast.success("QR code downloaded");
  };

  return (
    <div className="animate-rise overflow-hidden rounded-2xl border border-black/15 bg-[var(--bg-card-tint)] text-[var(--ink-primary)] shadow-[var(--shadow-md)]">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--hairline)] bg-[#e3f0ee] px-6 py-3.5">
        <div className="flex items-center gap-2">
          <span
            className="h-2 w-2 rounded-full bg-[var(--positive)]"
            aria-hidden="true"
          />
          <h3 className="text-[15px] font-medium text-[var(--ink-primary)]">
            Link ready
          </h3>
        </div>
        <span className="font-mono text-[12px] font-medium text-[var(--accent)]">
          {brandedSlug}
        </span>
      </div>

      <div className="space-y-4 p-6">
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label className="text-[12px] font-medium text-[var(--ink-secondary)]">
              Short link
            </label>
            <a
              href={workingShortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--ink-muted)] hover:text-[var(--accent)]"
            >
              Test redirect
              <ExternalLink className="h-3 w-3" strokeWidth={1.5} />
            </a>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={handleCopy}
              className="field flex flex-1 cursor-pointer items-center justify-between gap-2 text-left font-mono text-[13px] text-[var(--accent)]"
              title={`Copy ${workingShortUrl}`}
            >
              <span className="truncate font-medium">{brandedSlug}</span>
              <span className="hidden truncate text-[11px] text-[var(--ink-muted)] sm:inline">
                {workingShortUrl}
              </span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="btn-primary sm:w-auto"
            >
              {copied ? (
                <Check className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <Copy className="h-4 w-4" strokeWidth={1.5} />
              )}
              {copied ? "Copied" : "Copy URL"}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--hairline)] bg-white px-3.5 py-2.5">
          <div className="min-w-0 flex-1">
            <p className="text-[12px] text-[var(--ink-muted)]">Destination</p>
            <p className="truncate text-[13px] text-[var(--ink-secondary)]">
              {originalUrl}
            </p>
          </div>
          <a
            href={originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="icon-btn shrink-0 border border-[var(--hairline-strong)] bg-[var(--bg-card-tint)]"
            title="Open destination URL"
            aria-label="Open destination URL"
          >
            <ExternalLink className="h-4 w-4" strokeWidth={1.5} />
          </a>
        </div>

        {data.qrCode && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowQR((prev) => !prev)}
              className="btn-secondary btn-sm"
            >
              <QrCode className="h-4 w-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
              {showQR ? "Hide QR code" : "Show QR code"}
            </button>

            <button
              type="button"
              onClick={handleDownloadQR}
              className="btn-secondary btn-sm"
            >
              <Download className="h-4 w-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
              Download PNG
            </button>
          </div>
        )}

        {showQR && data.qrCode && (
          <div className="rounded-xl border border-[var(--hairline)] bg-white p-4 text-center">
            <img
              src={data.qrCode}
              alt={`QR code for ${brandedSlug}`}
              className="mx-auto h-44 w-44 rounded-lg border border-[var(--hairline)] bg-white p-2"
            />
            <p className="mt-2.5 text-[12px] text-[var(--ink-muted)]">
              Scan to open {brandedSlug}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
