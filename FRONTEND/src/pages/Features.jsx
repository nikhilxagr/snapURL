import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  Database,
  Lock,
  QrCode,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { useAuth } from "../context/useAuth";

const inspectorTabs = [
  {
    id: "slugs",
    num: "01",
    title: "Branded short slugs",
    summary:
      "Generate an 8-character ID automatically or set a custom alias like snapurl/spring-sale.",
  },
  {
    id: "rules",
    num: "02",
    title: "Password & expiry gates",
    summary:
      "Protect private destinations with bcrypt passphrases and automatic day-based expiration.",
  },
  {
    id: "qr",
    num: "03",
    title: "Automatic QR PNG export",
    summary:
      "Every shortened link includes a downloadable PNG QR code generated at creation time.",
  },
  {
    id: "telemetry",
    num: "04",
    title: "Redirect click telemetry",
    summary:
      "Inspect total clicks, 14-day traffic bars, devices, browsers, OS, and referrers.",
  },
];

const capabilitySpecs = [
  {
    icon: Zap,
    title: "60s redirect cache",
    meta: "In-memory Map",
    detail:
      "Hot short links resolve directly from memory before hitting MongoDB, and invalidate on update or delete.",
  },
  {
    icon: Database,
    title: "Instant client switching",
    meta: "React Query",
    detail:
      "Dashboard, My links, and Link details stay cached between tab switches without re-showing loading spinners.",
  },
  {
    icon: Lock,
    title: "Browser unlock prompt",
    meta: "bcrypt + HTML",
    detail:
      "Visitors opening a password-protected link in a browser get a clean unlock form instead of raw JSON.",
  },
  {
    icon: QrCode,
    title: "Zero-config QR codes",
    meta: "Base64 PNG",
    detail:
      "Each link generates a ready-to-download PNG QR code matching the active short URL.",
  },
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

export default function Features() {
  const { user } = useAuth();
  const [selectedTab, setSelectedTab] = useState("slugs");

  return (
    <div className="space-y-10">
      <header className="rounded-2xl bg-[var(--bg-hero)] p-2 shadow-[var(--shadow-md)]">
        <div className="flex flex-col justify-between gap-6 rounded-[14px] border border-white/15 px-6 py-7 text-white sm:flex-row sm:items-center sm:px-9">
          <div className="max-w-2xl">
            <p className="font-mono text-[12px] text-[#9fbab5]">
              snapURL capabilities
            </p>
            <h1 className="mt-1.5 text-[30px] font-medium leading-[1.12] tracking-[-0.02em] text-white sm:text-[38px]">
              Built for clean routing and telemetry
            </h1>
            <p className="mt-2.5 text-[15px] leading-[1.6] text-[#cfe0dd]">
              Inspect the exact slug rules, access controls, QR exports, and
              redirect analytics included in every shortened link.
            </p>
          </div>

          <Link to="/" className="btn-marker shrink-0">
            {user ? "Open shortener" : "Try 5 free links"}
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </Link>
        </div>
      </header>

      <section className="surface-card grid overflow-hidden lg:grid-cols-[0.9fr_1.1fr]">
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
                  <h2 className="text-[16px] font-medium text-[var(--ink-primary)]">
                    {tab.title}
                  </h2>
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
                    can download and print it without external tools.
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
            Powered by Express, MongoDB, and React Query.
          </p>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        {capabilitySpecs.map((item) => {
          const Icon = item.icon;
          return (
            <article key={item.title} className="surface-card p-6">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Icon
                    className="h-4 w-4 text-[var(--accent)]"
                    strokeWidth={1.75}
                  />
                  <h2 className="text-[17px] font-medium text-[var(--ink-primary)]">
                    {item.title}
                  </h2>
                </div>
                <span className="font-mono text-[12px] text-[var(--ink-muted)]">
                  {item.meta}
                </span>
              </div>
              <p className="mt-2.5 text-[14px] leading-[1.6] text-[var(--ink-secondary)]">
                {item.detail}
              </p>
            </article>
          );
        })}
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <article className="surface-card p-6">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-[18px] font-medium text-[var(--ink-primary)]">
              Guest trial
            </h2>
            <span className="font-mono text-[12px] text-[var(--ink-muted)]">
              Up to 5 links
            </span>
          </div>
          <ul className="mt-4 space-y-2.5 border-t border-[var(--hairline)] pt-4 text-[14px] text-[var(--ink-secondary)]">
            <li className="flex items-center gap-2.5">
              <Check className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.75} />
              5 free short links before sign up
            </li>
            <li className="flex items-center gap-2.5">
              <Check className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.75} />
              Custom alias, password, and expiry days
            </li>
            <li className="flex items-center gap-2.5">
              <Check className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.75} />
              Instant PNG QR download
            </li>
          </ul>
        </article>

        <article className="surface-card border-[var(--accent)]/30 p-6">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-[18px] font-medium text-[var(--ink-primary)]">
              Signed-in account
            </h2>
            <span className="font-mono text-[12px] text-[var(--accent)]">
              Unlimited
            </span>
          </div>
          <ul className="mt-4 space-y-2.5 border-t border-[var(--hairline)] pt-4 text-[14px] text-[var(--ink-primary)]">
            <li className="flex items-center gap-2.5">
              <Check className="h-4 w-4 text-[var(--positive)]" strokeWidth={1.75} />
              Unlimited links with optional titles
            </li>
            <li className="flex items-center gap-2.5">
              <Check className="h-4 w-4 text-[var(--positive)]" strokeWidth={1.75} />
              Cached Home workspace, Dashboard & My links
            </li>
            <li className="flex items-center gap-2.5">
              <Check className="h-4 w-4 text-[var(--positive)]" strokeWidth={1.75} />
              Device, browser, referrer & 14-day click charts
            </li>
          </ul>
        </article>
      </section>
    </div>
  );
}
