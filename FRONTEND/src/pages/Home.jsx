import { useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { ArrowRight, Check, Lock } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import CreateUrlForm from "../components/CreateUrlForm";
import GitHubIcon from "../components/GitHubIcon";
import UrlResult from "../components/UrlResult";

const GITHUB_REPO_URL = "https://github.com/nikhilxagr/snapurl-URL-SHORTNER";
const GITHUB_PROFILE_URL = "https://github.com/nikhilxagr";

const capabilities = [
  {
    title: "Guest trial",
    detail: "5 free links",
  },
  {
    title: "Slug format",
    detail: "8-char ID or /alias",
  },
  {
    title: "Exports & logs",
    detail: "QR PNG & click stats",
  },
];

const sampleBars = [
  { day: "01", clicks: 6 },
  { day: "02", clicks: 9 },
  { day: "03", clicks: 5 },
  { day: "04", clicks: 12 },
  { day: "05", clicks: 15 },
  { day: "06", clicks: 11 },
  { day: "07", clicks: 18 },
  { day: "08", clicks: 14 },
  { day: "09", clicks: 20 },
  { day: "10", clicks: 17 },
  { day: "11", clicks: 24 },
  { day: "12", clicks: 19 },
  { day: "13", clicks: 22 },
  { day: "14", clicks: 28 },
];

const telemetryFields = [
  { label: "Device", value: "Desktop / Mobile" },
  { label: "Browser", value: "Chrome / Safari / Firefox" },
  { label: "OS", value: "Windows / macOS / Linux" },
  { label: "Referrer", value: "Source host or Direct" },
];

const steps = [
  {
    num: "01",
    title: "Paste a destination URL",
    description:
      "Keep the generated 8-character slug or set a custom alias, optional password, and expiry window.",
  },
  {
    num: "02",
    title: "Share the short link or QR",
    description:
      "Copy the shortened link in one click or download the PNG QR code generated for print and slides.",
  },
  {
    num: "03",
    title: "Follow clicks in your dashboard",
    description:
      "Sign up after your 5 free guest links to save unlimited URLs and review 14-day click trends.",
  },
];

const stackItems = [
  { name: "React 19 & Vite", role: "Client pages and routing" },
  { name: "Tailwind CSS v4", role: "Design tokens and responsive grid" },
  { name: "Express & Node.js", role: "Redirects, rate limits, and REST API" },
  { name: "MongoDB & Mongoose", role: "Short URLs, rules, and click logs" },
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

export default function Home() {
  const { user } = useAuth();
  const [urlResult, setUrlResult] = useState(null);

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
              d="M-40 520 C 220 420, 380 560, 620 440 C 860 320, 1020 390, 1240 260"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="1.5"
            />
            <path
              d="M-40 390 C 180 300, 410 420, 660 280 C 900 150, 1050 220, 1240 120"
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="1.5"
            />
            <path
              d="M-40 220 C 200 160, 440 250, 720 130 C 920 45, 1080 90, 1240 20"
              stroke="rgba(255,255,255,0.04)"
              strokeWidth="1.5"
            />
          </svg>

          <div className="relative rounded-[14px] border border-white/15 px-5 py-7 sm:rounded-[18px] sm:px-9 sm:py-11">
            <div className="grid items-center gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12">
              <div>
                <h1 className="max-w-[15ch] text-[36px] font-medium leading-[1.05] tracking-[-0.025em] text-white sm:text-[52px]">
                  Short links with clear click tracking
                </h1>

                <p className="mt-5 max-w-[34rem] text-[17px] leading-[1.6] text-[#cfe0dd]">
                  Turn long URLs into readable slugs, export QR codes, set
                  optional passwords or expiration windows, and review click
                  activity in one ledger.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  {user ? (
                    <>
                      <RouterLink to="/dashboard" className="btn-marker">
                        Open dashboard
                        <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                      </RouterLink>
                      <RouterLink
                        to="/my-links"
                        className="inline-flex h-11 items-center justify-center rounded-lg border border-white/25 bg-white/10 px-4 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-white/15"
                      >
                        View my links
                      </RouterLink>
                    </>
                  ) : (
                    <>
                      <RouterLink to="/register" className="btn-marker">
                        Create account
                        <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                      </RouterLink>
                      <a
                        href="#how"
                        className="inline-flex h-11 items-center justify-center rounded-lg border border-white/25 bg-white/10 px-4 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-white/15"
                      >
                        How it works
                      </a>
                    </>
                  )}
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

      {/* Bento Feature Grid */}
      <section id="features" className="app-page scroll-mt-24 pb-20 sm:pb-24">
        <div className="mb-8 max-w-2xl">
          <h2 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[34px]">
            Everything a short link carries
          </h2>
          <p className="mt-2 text-[15px] text-[var(--ink-secondary)]">
            Every shortened URL includes routing controls, an exportable QR
            code, and redirect telemetry.
          </p>
        </div>

        <div className="space-y-4">
          {/* Row 1: 2:1 split */}
          <div className="grid gap-4 lg:grid-cols-[1.45fr_0.85fr]">
            <article className="surface-card flex flex-col justify-between p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h3 className="text-[18px] font-medium text-[var(--ink-primary)]">
                    See the clicks behind a link
                  </h3>
                  <p className="mt-1 text-[14px] text-[var(--ink-secondary)]">
                    Daily redirect counts across the last 14 days with peak-day
                    highlighting.
                  </p>
                </div>
                <span className="font-mono text-[12px] text-[var(--ink-muted)]">
                  Sample data
                </span>
              </div>

              <div className="mt-6 flex h-36 items-end gap-1.5 border-b border-[var(--hairline)] pb-2">
                {sampleBars.map((bar) => {
                  const pct = Math.round((bar.clicks / 28) * 100);
                  const isPeak = bar.clicks === 28;
                  return (
                    <div
                      key={bar.day}
                      className="flex h-full flex-1 flex-col items-center justify-end"
                    >
                      <div
                        className={`w-full rounded-t-[3px] ${
                          isPeak
                            ? "bg-[var(--accent)]"
                            : "bg-[rgba(17,24,39,0.14)]"
                        }`}
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[12px] text-[var(--ink-muted)]">
                <span className="font-mono">Day 01 — Day 14</span>
                <span className="font-mono text-[var(--ink-primary)] tabular-nums">
                  Peak: 28 clicks
                </span>
              </div>
            </article>

            <article className="surface-card flex flex-col justify-between p-6">
              <div>
                <h3 className="text-[18px] font-medium text-[var(--ink-primary)]">
                  A QR code for every link
                </h3>
                <p className="mt-1 text-[14px] text-[var(--ink-secondary)]">
                  Generated automatically as a downloadable PNG alongside the
                  short URL.
                </p>
              </div>

              <div className="raised-panel mt-5 flex items-center justify-between gap-4 p-4">
                <div className="rounded-lg border border-[var(--hairline)] bg-white p-2.5">
                  <QrSpecimen />
                </div>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="font-mono text-[12px] text-[var(--accent)]">
                    qr-link.png
                  </p>
                  <p className="text-[13px] text-[var(--ink-secondary)]">
                    Ready for menus, slides, and print handouts.
                  </p>
                </div>
              </div>
            </article>
          </div>

          {/* Row 2: 3 equal columns */}
          <div className="grid gap-4 md:grid-cols-3">
            <article className="surface-card p-6">
              <h3 className="text-[17px] font-medium text-[var(--ink-primary)]">
                Shorten in one step
              </h3>
              <p className="mt-1 text-[14px] text-[var(--ink-secondary)]">
                Leave the alias blank to generate an 8-character ID instantly.
              </p>

              <div className="raised-panel mt-5 space-y-2 p-3.5">
                <p className="truncate font-mono text-[12px] text-[var(--ink-muted)]">
                  https://example.com/docs/v2/guide
                </p>
                <div className="flex items-center gap-2 font-mono text-[13px] text-[var(--ink-primary)]">
                  <span className="h-3.5 w-0.5 rounded-full bg-[var(--accent)]" />
                  /k7Rm2Xq
                </div>
              </div>
            </article>

            <article className="surface-card p-6">
              <h3 className="text-[17px] font-medium text-[var(--ink-primary)]">
                Or pick a readable slug
              </h3>
              <p className="mt-1 text-[14px] text-[var(--ink-secondary)]">
                Use letters, numbers, hyphens, or underscores for clean URLs.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {["/spring-sale", "/launch-2026", "/portfolio"].map((slug) => (
                  <span
                    key={slug}
                    className="rounded-md border border-[var(--hairline-strong)] bg-[var(--bg-card-tint)] px-2.5 py-1.5 font-mono text-[12px] text-[var(--accent)]"
                  >
                    {slug}
                  </span>
                ))}
              </div>
            </article>

            <article className="surface-card p-6">
              <h3 className="text-[17px] font-medium text-[var(--ink-primary)]">
                Protect or expire links
              </h3>
              <p className="mt-1 text-[14px] text-[var(--ink-secondary)]">
                Add an optional password and automatic day-based expiration.
              </p>

              <div className="raised-panel mt-5 space-y-2.5 p-3.5 text-[12px]">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[var(--ink-secondary)]">
                    <Lock className="h-3.5 w-3.5 text-[var(--ink-muted)]" strokeWidth={1.5} />
                    Password
                  </span>
                  <span className="font-mono text-[var(--ink-primary)]">
                    bcrypt hashed
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-[var(--hairline)] pt-2">
                  <span className="inline-flex items-center gap-1.5 text-[var(--ink-secondary)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--positive)]" />
                    Expiry window
                  </span>
                  <span className="font-mono text-[var(--ink-primary)] tabular-nums">
                    7 days
                  </span>
                </div>
              </div>
            </article>
          </div>

          {/* Row 3: 2 equal columns */}
          <div className="grid gap-4 md:grid-cols-2">
            <article className="surface-card p-6">
              <h3 className="text-[18px] font-medium text-[var(--ink-primary)]">
                Captured on every redirect
              </h3>
              <p className="mt-1 text-[14px] text-[var(--ink-secondary)]">
                Each redirect records request context so link details show how
                visitors arrive.
              </p>

              <dl className="mt-5 divide-y divide-[var(--hairline)] rounded-xl border border-[var(--hairline)] bg-[var(--bg-card-tint)]">
                {telemetryFields.map((field) => (
                  <div
                    key={field.label}
                    className="flex items-center justify-between gap-4 px-4 py-2.5 text-[13px]"
                  >
                    <dt className="font-medium text-[var(--ink-secondary)]">
                      {field.label}
                    </dt>
                    <dd className="font-mono text-[12px] text-[var(--ink-primary)]">
                      {field.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </article>

            <article className="surface-card p-6">
              <h3 className="text-[18px] font-medium text-[var(--ink-primary)]">
                Start as a guest, save in an account
              </h3>
              <p className="mt-1 text-[14px] text-[var(--ink-secondary)]">
                Shorten up to 5 links right away, then sign up to manage
                everything in one dashboard.
              </p>

              <div className="mt-5 grid gap-4 rounded-xl border border-[var(--hairline)] bg-[var(--bg-card-tint)] p-4 sm:grid-cols-2">
                <div>
                  <p className="text-[12px] font-medium text-[var(--ink-muted)]">
                    Guest (up to 5 links)
                  </p>
                  <ul className="mt-2.5 space-y-2 text-[13px] text-[var(--ink-secondary)]">
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
                      5 free short links
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
                      Custom alias & QR PNG
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
                      Password & expiry rules
                    </li>
                  </ul>
                </div>

                <div className="border-t border-[var(--hairline)] pt-4 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                  <p className="text-[12px] font-medium text-[var(--ink-muted)]">
                    Signed-in account
                  </p>
                  <ul className="mt-2.5 space-y-2 text-[13px] text-[var(--ink-primary)]">
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-[var(--positive)]" strokeWidth={1.75} />
                      Unlimited short links
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-[var(--positive)]" strokeWidth={1.75} />
                      14-day click dashboard
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-[var(--positive)]" strokeWidth={1.75} />
                      Search, inspect & delete
                    </li>
                  </ul>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section
        id="how"
        className="scroll-mt-16 border-y border-[var(--hairline)] bg-[var(--bg-surface)] py-16 sm:py-20"
      >
        <div className="app-page">
          <h2 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[34px]">
            How it works
          </h2>

          <div className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
            {steps.map((step, index) => (
              <div key={step.num} className="relative">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--hairline-strong)] bg-[var(--bg-card-tint)] font-mono text-[12px] font-medium text-[var(--accent)] tabular-nums">
                    {step.num}
                  </span>
                  {index < steps.length - 1 && (
                    <div
                      className="hidden h-px flex-1 border-t border-dashed border-[var(--hairline-strong)] md:block"
                      aria-hidden="true"
                    />
                  )}
                </div>

                <h3 className="mt-4 text-[17px] font-medium text-[var(--ink-primary)]">
                  {step.title}
                </h3>
                <p className="mt-2 text-[14px] leading-[1.6] text-[var(--ink-secondary)]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Open Source & Stack */}
      <section className="app-page py-20 sm:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
          <div>
            <h2 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[34px]">
              Built in the open
            </h2>
            <p className="mt-3 max-w-md text-[15px] leading-[1.6] text-[var(--ink-secondary)]">
              Inspect the URL routing, QR generation, and analytics queries
              directly on GitHub, or self-host your own instance.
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
                Save and track every short link
              </h2>
              <p className="mt-2 max-w-xl text-[15px] text-[#cfe0dd]">
                Create a free account after your 5 guest links to access the
                dashboard and full link history.
              </p>
            </div>

            {user ? (
              <RouterLink to="/dashboard" className="btn-marker shrink-0">
                Open dashboard
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </RouterLink>
            ) : (
              <RouterLink to="/register" className="btn-marker shrink-0">
                Create free account
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </RouterLink>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
