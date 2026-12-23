import { useMemo, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BarChart2,
  Check,
  Copy,
  ExternalLink,
  Lock,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/useAuth";
import api from "../services/api";
import CreateUrlForm from "../components/CreateUrlForm";
import GitHubIcon from "../components/GitHubIcon";
import UrlResult from "../components/UrlResult";
import {
  extractSlug,
  formatBrandedSlug,
  resolveWorkingShortUrl,
} from "../utils/urlHelper";

const GITHUB_REPO_URL = "https://github.com/nikhilxagr/snapurl-URL-SHORTNER";
const GITHUB_PROFILE_URL = "https://github.com/nikhilxagr";

const capabilities = [
  { title: "Guest trial", detail: "5 free links" },
  { title: "Link format", detail: "snapurl/alias" },
  { title: "Exports & logs", detail: "QR PNG & clicks" },
];

const inspectorTabs = [
  {
    id: "slugs",
    num: "01",
    title: "Branded short slugs",
    summary:
      "Auto-generate an 8-character slug or pick a readable custom alias like snapurl/spring-sale.",
  },
  {
    id: "rules",
    num: "02",
    title: "Password & expiry gates",
    summary:
      "Lock sensitive links behind a bcrypt-hashed passphrase and auto-expire links after N days.",
  },
  {
    id: "qr",
    num: "03",
    title: "Automatic QR PNG export",
    summary:
      "Every shortened URL builds a scannable PNG QR code on creation for print and slides.",
  },
  {
    id: "telemetry",
    num: "04",
    title: "Redirect click telemetry",
    summary:
      "Inspect total clicks, 14-day traffic trends, devices, browsers, OS, and referrers.",
  },
];

const lifecycleStages = [
  {
    num: "01",
    title: "Normalize & validate",
    detail:
      "Auto-prepends https://, blocks unsafe schemes, and guards reserved route names.",
  },
  {
    num: "02",
    title: "Encode slug & QR",
    detail:
      "Assigns an 8-character ID or custom alias and generates a PNG QR data URL.",
  },
  {
    num: "03",
    title: "Cached redirect",
    detail:
      "Hot short links resolve from an in-memory TTL cache before checking access gates.",
  },
  {
    num: "04",
    title: "Log & inspect",
    detail:
      "Records device, browser, OS, and referrer context straight into your dashboard.",
  },
];

const stackItems = [
  { name: "React 19 & Vite", role: "Client pages, React Query cache, and routing" },
  { name: "Clerk Auth", role: "Edge session checks, OAuth, and JWT verification" },
  { name: "Express & Node.js", role: "Redirects, in-memory cache, and REST API" },
  { name: "MongoDB & Mongoose", role: "Links, access rules, and click logs" },
];

function QrSpecimen() {
  const cells = [
    [1, 1, 1, 0, 1, 0, 1, 1, 1],
    [1, 0, 1, 0, 0, 1, 1, 0, 1],
    [1, 1, 1, 0, 1, 0, 1, 1, 1],
    [0, 0, 0, 1, 0, 1, 0, 0, 0],
    [1, 0, 1, 1, 1, 0, 1, 1, 0],
    [0, 1, 0, 0, 1, 1, 0, 0, 1],
    [1, 1, 1, 0, 1, 0, 1, 0, 1],
    [1, 0, 1, 0, 0, 1, 0, 1, 0],
    [1, 1, 1, 0, 1, 1, 1, 0, 1],
  ];

  return (
    <svg
      viewBox="0 0 90 90"
      className="h-28 w-28"
      role="img"
      aria-label="Sample QR code pattern"
    >
      {cells.map((row, rIdx) =>
        row.map((val, cIdx) =>
          val ? (
            <rect
              key={`${rIdx}-${cIdx}`}
              x={cIdx * 10 + 1}
              y={rIdx * 10 + 1}
              width="8"
              height="8"
              rx="1.5"
              fill="#111827"
            />
          ) : null,
        ),
      )}
    </svg>
  );
}

function SignedInWorkspace({ user }) {
  const [urlResult, setUrlResult] = useState(null);
  const [activeFeed, setActiveFeed] = useState("recent");

  const { data: stats, isLoading } = useQuery({
    queryKey: ["dashboard", user?.id || "anon"],
    queryFn: async () => {
      const response = await api.get("/analytics/dashboard");
      return response.data.data;
    },
    enabled: Boolean(user),
  });

  const kpis = useMemo(() => {
    const totalUrls = stats?.totalUrls || 0;
    const totalClicks = stats?.totalClicks || 0;
    const activeUrls = stats?.activeUrls || 0;
    const avgClicks = totalUrls ? Math.round(totalClicks / totalUrls) : 0;

    return [
      { label: "Total links", value: totalUrls },
      { label: "Total clicks", value: totalClicks },
      { label: "Active links", value: activeUrls },
      { label: "Avg. clicks / link", value: avgClicks },
    ];
  }, [stats]);

  const feedLinks = useMemo(() => {
    if (!stats) return [];
    return activeFeed === "top" ? stats.topUrls || [] : stats.recentUrls || [];
  }, [stats, activeFeed]);

  const miniTraffic = useMemo(() => {
    return (stats?.clicksOverTime || []).slice(-10);
  }, [stats]);

  const maxTraffic = useMemo(() => {
    if (!miniTraffic.length) return 1;
    return Math.max(...miniTraffic.map((d) => d.clicks), 1);
  }, [miniTraffic]);

  const handleCopySlug = async (item) => {
    try {
      const slug = extractSlug(item);
      const url = resolveWorkingShortUrl(slug);
      await navigator.clipboard.writeText(url);
      toast.success(`Copied ${formatBrandedSlug(slug)}`);
    } catch {
      toast.error("Failed to copy URL");
    }
  };

  return (
    <div className="app-page space-y-8 py-8 sm:py-10">
      {/* Workspace Header */}
      <div className="rounded-2xl bg-[var(--bg-hero)] p-2 shadow-[var(--shadow-md)]">
        <div className="flex flex-col justify-between gap-6 rounded-[14px] border border-white/15 px-6 py-6 text-white sm:flex-row sm:items-center sm:px-8">
          <div>
            <p className="font-mono text-[12px] text-[#9fbab5]">
              Signed in as {user.email || user.name}
            </p>
            <h1 className="mt-1 text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-white sm:text-[34px]">
              Link workspace
            </h1>
            <p className="mt-1.5 text-[14px] text-[#cfe0dd]">
              Create unlimited branded links, copy short slugs, and jump into
              full analytics.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <RouterLink to="/dashboard" className="btn-marker btn-sm">
              Analytics dashboard
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </RouterLink>
            <RouterLink
              to="/my-links"
              className="inline-flex h-9 items-center justify-center rounded-lg border border-white/25 bg-white/10 px-4 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-white/15"
            >
              All links
            </RouterLink>
          </div>
        </div>
      </div>

      {/* Cached KPI Strip */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((item) => (
          <div key={item.label} className="soft-card px-5 py-4">
            <p className="text-[12px] font-medium text-[var(--ink-muted)]">
              {item.label}
            </p>
            <p className="mt-1.5 text-[26px] font-medium leading-none text-[var(--ink-primary)] tabular-nums">
              {isLoading ? "—" : item.value.toLocaleString()}
            </p>
          </div>
        ))}
      </section>

      {/* Main 2-Column Workspace */}
      <section className="grid items-start gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="space-y-4">
          <CreateUrlForm onSuccess={setUrlResult} />
          {urlResult ? <UrlResult data={urlResult} /> : null}
        </div>

        <div className="space-y-6">
          <div className="surface-card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--hairline)] px-6 py-4">
              <div className="inline-flex rounded-lg border border-[var(--hairline)] bg-[var(--bg-page)] p-0.5">
                <button
                  type="button"
                  onClick={() => setActiveFeed("recent")}
                  className={`rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                    activeFeed === "recent"
                      ? "bg-white text-[var(--ink-primary)] shadow-xs"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  Recent links
                </button>
                <button
                  type="button"
                  onClick={() => setActiveFeed("top")}
                  className={`rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                    activeFeed === "top"
                      ? "bg-white text-[var(--ink-primary)] shadow-xs"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  Top performing
                </button>
              </div>

              <RouterLink
                to="/my-links"
                className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--accent)] hover:text-[var(--accent-hover)]"
              >
                Manage all
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </RouterLink>
            </div>

            {isLoading ? (
              <div className="grid min-h-[220px] place-items-center">
                <div className="h-7 w-7 animate-spin rounded-full border-2 border-[var(--hairline-strong)] border-t-[var(--accent)]" />
              </div>
            ) : feedLinks.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="text-[14px] text-[var(--ink-secondary)]">
                  No links yet. Shorten your first URL on the left.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[var(--hairline)]">
                {feedLinks.map((item) => {
                  const slug = extractSlug(item);
                  const branded = formatBrandedSlug(slug);
                  const working = resolveWorkingShortUrl(slug);

                  return (
                    <div
                      key={item._id}
                      className="flex items-center justify-between gap-4 px-6 py-3.5 transition-colors duration-150 hover:bg-[var(--bg-page)]/60"
                    >
                      <div className="min-w-0 flex-1">
                        <RouterLink
                          to={`/link/${item._id}`}
                          className="block truncate text-[14px] font-medium text-[var(--ink-primary)] hover:text-[var(--accent)]"
                        >
                          {item.title || item.originalUrl}
                        </RouterLink>
                        <div className="mt-0.5 flex flex-wrap items-center gap-3 text-[12px] text-[var(--ink-muted)]">
                          <span className="font-mono text-[var(--accent)]">
                            {branded}
                          </span>
                          <span className="tabular-nums">
                            {item.clicks.toLocaleString()} clicks
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleCopySlug(item)}
                          className="icon-btn"
                          title={`Copy ${working}`}
                          aria-label={`Copy ${branded}`}
                        >
                          <Copy className="h-4 w-4" strokeWidth={1.5} />
                        </button>
                        <a
                          href={working}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="icon-btn"
                          title="Open short link"
                          aria-label={`Open ${branded}`}
                        >
                          <ExternalLink className="h-4 w-4" strokeWidth={1.5} />
                        </a>
                        <RouterLink
                          to={`/link/${item._id}`}
                          className="icon-btn"
                          title="View analytics"
                          aria-label={`View analytics for ${branded}`}
                        >
                          <BarChart2 className="h-4 w-4" strokeWidth={1.5} />
                        </RouterLink>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="surface-card p-6">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-[16px] font-medium text-[var(--ink-primary)]">
                Recent click activity
              </h2>
              <RouterLink
                to="/dashboard"
                className="text-[13px] font-medium text-[var(--accent)] hover:text-[var(--accent-hover)]"
              >
                Full chart
              </RouterLink>
            </div>

            {miniTraffic.length > 0 ? (
              <div className="mt-4 flex h-24 items-end gap-1.5 border-b border-[var(--hairline)] pb-2">
                {miniTraffic.map((bar) => {
                  const pct = Math.max(
                    8,
                    Math.round((bar.clicks / maxTraffic) * 100),
                  );
                  const isPeak = bar.clicks === maxTraffic && bar.clicks > 0;
                  return (
                    <div
                      key={bar._id}
                      title={`${bar._id}: ${bar.clicks} clicks`}
                      className="flex h-full flex-1 items-end"
                    >
                      <div
                        className={`w-full rounded-t-[3px] ${
                          isPeak
                            ? "bg-[var(--accent)]"
                            : "bg-[rgba(17,24,39,0.16)]"
                        }`}
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-3 text-[13px] text-[var(--ink-muted)]">
                Share one of your links to see daily redirect bars here.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default function Home() {
  const { user, loading } = useAuth();
  const [urlResult, setUrlResult] = useState(null);
  const [selectedTab, setSelectedTab] = useState("slugs");

  if (!loading && user) {
    return <SignedInWorkspace user={user} />;
  }

  return (
    <div>
      {/* Hero */}
      <section className="app-page pb-16 pt-6 sm:pb-20 sm:pt-8">
        <div className="relative overflow-hidden rounded-2xl bg-[var(--bg-hero)] p-2 shadow-[var(--shadow-md)] sm:rounded-[24px] sm:p-2.5">
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox="0 0 1200 620"
            fill="none"
            preserveAspectRatio="none"
          >
            <path
              d="M0 140 H1200 M0 280 H1200 M0 420 H1200 M0 540 H1200"
              stroke="rgba(255,255,255,0.04)"
              strokeWidth="1"
            />
            <path
              d="M220 0 V620 M480 0 V620 M760 0 V620 M1020 0 V620"
              stroke="rgba(255,255,255,0.04)"
              strokeWidth="1"
            />
          </svg>

          <div className="relative rounded-[14px] border border-white/15 px-5 py-7 sm:rounded-[18px] sm:px-9 sm:py-11">
            <div className="grid items-center gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12">
              <div>
                <div className="inline-flex max-w-full items-center gap-2 rounded-lg border border-white/15 bg-white/8 px-3 py-1.5 font-mono text-[12px] text-[#d6e7e4]">
                  <span className="truncate text-[#9fbab5]">
                    https://example.com/launch
                  </span>
                  <span aria-hidden="true">→</span>
                  <span className="font-medium text-[var(--marker)]">
                    snapurl/launch
                  </span>
                </div>

                <h1 className="mt-5 max-w-[15ch] text-[36px] font-medium leading-[1.05] tracking-[-0.025em] text-white sm:text-[52px]">
                  Short links built for clear routing
                </h1>

                <p className="mt-5 max-w-[34rem] text-[17px] leading-[1.6] text-[#cfe0dd]">
                  Publish readable slugs, generate downloadable QR codes, lock
                  links with passwords or expiry rules, and track every click.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <RouterLink to="/register" className="btn-marker">
                    Create free account
                    <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                  </RouterLink>
                  <a
                    href="#features"
                    className="inline-flex h-11 items-center justify-center rounded-lg border border-white/25 bg-white/10 px-4 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-white/15"
                  >
                    Inspect capabilities
                  </a>
                </div>

                <dl className="mt-10 grid grid-cols-1 divide-y divide-white/15 border-y border-white/15 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  {capabilities.map((item, index) => (
                    <div
                      key={item.title}
                      className={`py-4 ${
                        index === 0
                          ? "sm:pr-5"
                          : index === capabilities.length - 1
                            ? "sm:pl-5"
                            : "sm:px-5"
                      }`}
                    >
                      <dt className="text-[12px] font-medium text-[#9fbab5]">
                        {item.title}
                      </dt>
                      <dd className="mt-1 font-mono text-[13px] text-white">
                        {item.detail}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="space-y-4">
                <CreateUrlForm onSuccess={setUrlResult} />
                {urlResult ? <UrlResult data={urlResult} /> : null}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Route Anatomy Inspector */}
      <section id="features" className="app-page scroll-mt-24 pb-20">
        <div className="mb-8 max-w-2xl">
          <h2 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[34px]">
            Inspect how every link works
          </h2>
          <p className="mt-2 text-[15px] text-[var(--ink-secondary)]">
            Select any capability below to preview the exact routing rule,
            export format, or telemetry payload produced by snapURL.
          </p>
        </div>

        <div className="surface-card grid overflow-hidden lg:grid-cols-[0.9fr_1.1fr]">
          <div className="divide-y divide-[var(--hairline)] border-b border-[var(--hairline)] lg:border-b-0 lg:border-r">
            {inspectorTabs.map((tab) => {
              const active = selectedTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedTab(tab.id)}
                  className={`flex w-full items-start gap-4 px-6 py-5 text-left transition-colors duration-150 ${
                    active
                      ? "border-l-[3px] border-l-[var(--accent)] bg-[var(--bg-card-tint)]"
                      : "border-l-[3px] border-l-transparent hover:bg-[var(--bg-page)]/60"
                  }`}
                >
                  <span className="mt-0.5 font-mono text-[12px] text-[var(--accent)] tabular-nums">
                    {tab.num}
                  </span>
                  <div>
                    <h3 className="text-[16px] font-medium text-[var(--ink-primary)]">
                      {tab.title}
                    </h3>
                    <p className="mt-1 text-[13px] leading-[1.55] text-[var(--ink-secondary)]">
                      {tab.summary}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col justify-between bg-[var(--bg-card-tint)] p-6 sm:p-8">
            {selectedTab === "slugs" && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-medium text-[var(--ink-secondary)]">
                    Route mapping preview
                  </span>
                  <span className="font-mono text-[12px] text-[var(--ink-muted)]">
                    2-40 chars [a-z0-9-_]
                  </span>
                </div>

                <div className="space-y-3 rounded-xl border border-[var(--hairline)] bg-white p-5">
                  <div>
                    <p className="text-[12px] text-[var(--ink-muted)]">
                      Destination URL
                    </p>
                    <p className="mt-1 truncate font-mono text-[13px] text-[var(--ink-primary)]">
                      https://docs.example.com/releases/2026/winter-changelog
                    </p>
                  </div>
                  <div className="border-t border-[var(--hairline)] pt-3">
                    <p className="text-[12px] text-[var(--ink-muted)]">
                      Short links
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {[
                        "snapurl/winter-26",
                        "snapurl/k7Rm2Xq",
                        "snapurl/docs-v2",
                      ].map((slug) => (
                        <span
                          key={slug}
                          className="rounded-md border border-[var(--hairline-strong)] bg-[var(--bg-card-tint)] px-3 py-1.5 font-mono text-[12px] text-[var(--accent)]"
                        >
                          {slug}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {selectedTab === "rules" && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-medium text-[var(--ink-secondary)]">
                    Access gate enforcement
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-[var(--positive)]">
                    <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Protected
                  </span>
                </div>

                <div className="divide-y divide-[var(--hairline)] rounded-xl border border-[var(--hairline)] bg-white">
                  <div className="flex items-center justify-between px-5 py-4 text-[13px]">
                    <span className="inline-flex items-center gap-2 text-[var(--ink-secondary)]">
                      <Lock className="h-4 w-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
                      Passphrase storage
                    </span>
                    <span className="font-mono text-[var(--ink-primary)]">
                      bcrypt (10 rounds)
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-5 py-4 text-[13px]">
                    <span className="text-[var(--ink-secondary)]">
                      Expiration window
                    </span>
                    <span className="font-mono text-[var(--ink-primary)] tabular-nums">
                      1 to 3,650 days
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-5 py-4 text-[13px]">
                    <span className="text-[var(--ink-secondary)]">
                      Browser prompt
                    </span>
                    <span className="font-mono text-[var(--accent)]">
                      Inline HTML unlock page
                    </span>
                  </div>
                </div>
              </div>
            )}

            {selectedTab === "qr" && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-medium text-[var(--ink-secondary)]">
                    Generated asset
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-[var(--ink-muted)]">
                    <QrCode className="h-3.5 w-3.5" strokeWidth={1.5} />
                    PNG export
                  </span>
                </div>

                <div className="flex flex-col items-center gap-5 rounded-xl border border-[var(--hairline)] bg-white p-6 sm:flex-row">
                  <div className="rounded-lg border border-[var(--hairline)] bg-white p-2.5">
                    <QrSpecimen />
                  </div>
                  <div className="space-y-2 text-center sm:text-left">
                    <p className="font-mono text-[13px] font-medium text-[var(--accent)]">
                      qr-spring-sale.png
                    </p>
                    <p className="text-[13px] leading-[1.55] text-[var(--ink-secondary)]">
                      Automatically encoded alongside every created link so you
                      can download and print it without external QR tools.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {selectedTab === "telemetry" && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-medium text-[var(--ink-secondary)]">
                    Captured per redirect
                  </span>
                  <span className="font-mono text-[12px] text-[var(--ink-muted)]">
                    UAParser + headers
                  </span>
                </div>

                <dl className="divide-y divide-[var(--hairline)] rounded-xl border border-[var(--hairline)] bg-white">
                  {[
                    { k: "Device", v: "Desktop / Mobile / Tablet" },
                    { k: "Browser", v: "Chrome / Safari / Firefox" },
                    { k: "OS", v: "Windows / macOS / Android / iOS" },
                    { k: "Referrer", v: "Origin host or Direct" },
                  ].map((row) => (
                    <div
                      key={row.k}
                      className="flex items-center justify-between gap-4 px-5 py-3 text-[13px]"
                    >
                      <dt className="font-medium text-[var(--ink-secondary)]">
                        {row.k}
                      </dt>
                      <dd className="font-mono text-[12px] text-[var(--ink-primary)]">
                        {row.v}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            <p className="mt-6 border-t border-[var(--hairline)] pt-4 font-mono text-[12px] text-[var(--ink-muted)]">
              All routes above run directly on Express + MongoDB without third-party trackers.
            </p>
          </div>
        </div>
      </section>

      {/* Guest Trial vs Signed-in Workspace */}
      <section className="app-page pb-20">
        <div className="grid gap-6 md:grid-cols-2">
          <article className="surface-card p-6 sm:p-7">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-[20px] font-medium text-[var(--ink-primary)]">
                Guest trial
              </h2>
              <span className="font-mono text-[12px] text-[var(--ink-muted)]">
                No sign-up needed
              </span>
            </div>
            <p className="mt-2 text-[14px] text-[var(--ink-secondary)]">
              Test snapURL immediately with up to 5 free short links before
              creating an account.
            </p>

            <ul className="mt-5 space-y-2.5 border-t border-[var(--hairline)] pt-5 text-[14px] text-[var(--ink-secondary)]">
              <li className="flex items-center gap-2.5">
                <Check className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.75} />
                Shorten up to 5 URLs free
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.75} />
                Custom aliases, passwords, and day expiry
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.75} />
                Downloadable PNG QR code for each link
              </li>
            </ul>
          </article>

          <article className="surface-card border-[var(--accent)]/30 p-6 sm:p-7">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-[20px] font-medium text-[var(--ink-primary)]">
                Signed-in workspace
              </h2>
              <span className="font-mono text-[12px] text-[var(--accent)]">
                Free account
              </span>
            </div>
            <p className="mt-2 text-[14px] text-[var(--ink-secondary)]">
              Unlock a dedicated workspace on your home screen plus cached
              analytics across every link.
            </p>

            <ul className="mt-5 space-y-2.5 border-t border-[var(--hairline)] pt-5 text-[14px] text-[var(--ink-primary)]">
              <li className="flex items-center gap-2.5">
                <Check className="h-4 w-4 text-[var(--positive)]" strokeWidth={1.75} />
                Unlimited short links with custom titles
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="h-4 w-4 text-[var(--positive)]" strokeWidth={1.75} />
                Instant cached switching between Home, Dashboard, and My links
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="h-4 w-4 text-[var(--positive)]" strokeWidth={1.75} />
                14-day click chart, device/browser breakdown, and link deletion
              </li>
            </ul>
          </article>
        </div>
      </section>

      {/* Request Lifecycle */}
      <section
        id="how"
        className="scroll-mt-16 border-y border-[var(--hairline)] bg-[var(--bg-surface)] py-16 sm:py-20"
      >
        <div className="app-page">
          <div className="max-w-2xl">
            <h2 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[34px]">
              From long URL to cached redirect
            </h2>
            <p className="mt-2 text-[15px] text-[var(--ink-secondary)]">
              Every link follows a predictable four-stage pipeline from validation
              to click logging.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {lifecycleStages.map((stage) => (
              <div
                key={stage.num}
                className="rounded-xl border border-[var(--hairline)] bg-[var(--bg-card-tint)] p-5"
              >
                <span className="font-mono text-[12px] font-medium text-[var(--accent)] tabular-nums">
                  {stage.num}
                </span>
                <h3 className="mt-3 text-[16px] font-medium text-[var(--ink-primary)]">
                  {stage.title}
                </h3>
                <p className="mt-2 text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
                  {stage.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Open Source & Stack */}
      <section className="app-page py-20">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
          <div>
            <h2 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[34px]">
              Built in the open
            </h2>
            <p className="mt-3 max-w-md text-[15px] leading-[1.6] text-[var(--ink-secondary)]">
              Explore the source code, redirect cache, and Clerk setup on
              GitHub, or deploy your own instance.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary btn-sm"
              >
                <GitHubIcon className="h-4 w-4" />
                View on GitHub
              </a>
              <a
                href={GITHUB_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary btn-sm"
              >
                @nikhilxagr
              </a>
            </div>
          </div>

          <div className="surface-card overflow-hidden divide-y divide-[var(--hairline)]">
            {stackItems.map((item) => (
              <div
                key={item.name}
                className="flex flex-col justify-between gap-1 px-6 py-4 sm:flex-row sm:items-center sm:gap-4"
              >
                <span className="text-[14px] font-medium text-[var(--ink-primary)]">
                  {item.name}
                </span>
                <span className="text-[13px] text-[var(--ink-muted)]">
                  {item.role}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="app-page pb-20">
        <div className="rounded-2xl bg-[var(--bg-hero)] p-2 shadow-[var(--shadow-md)] sm:rounded-[22px] sm:p-2.5">
          <div className="flex flex-col items-start justify-between gap-6 rounded-[14px] border border-white/15 px-6 py-8 text-white sm:flex-row sm:items-center sm:rounded-[16px] sm:px-9 sm:py-10">
            <div>
              <h2 className="text-[26px] font-medium leading-[1.15] tracking-[-0.02em] text-white sm:text-[32px]">
                Open your link workspace
              </h2>
              <p className="mt-2 max-w-xl text-[15px] text-[#cfe0dd]">
                Sign up in seconds to move beyond the 5-link trial and track
                every click from one dashboard.
              </p>
            </div>

            <RouterLink to="/register" className="btn-marker shrink-0">
              Create free account
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </RouterLink>
          </div>
        </div>
      </section>
    </div>
  );
}
