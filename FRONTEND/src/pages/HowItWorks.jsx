import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAuth } from "../context/useAuth";
import GitHubIcon from "../components/GitHubIcon";

const GITHUB_REPO_URL = "https://github.com/nikhilxagr/snapurl-URL-SHORTNER";
const GITHUB_PROFILE_URL = "https://github.com/nikhilxagr";

const lifecycleStages = [
  {
    num: "01",
    title: "Normalize & validate",
    detail:
      "Auto-prepends https:// when omitted, blocks unsafe schemes, and checks reserved route names before saving.",
    example: "example.com/launch → https://example.com/launch",
  },
  {
    num: "02",
    title: "Encode slug & QR",
    detail:
      "Assigns an 8-character nanoid slug or your custom alias, hashes optional passwords, and renders a PNG QR code.",
    example: "slug → snapurl/launch + qr-launch.png",
  },
  {
    num: "03",
    title: "Cached redirect",
    detail:
      "Checks the 60s in-memory cache first, enforces expiry/password rules, and sends a clean HTTP redirect.",
    example: "GET /launch → 302 destination URL",
  },
  {
    num: "04",
    title: "Log & inspect",
    detail:
      "Appends device, browser, OS, and referrer telemetry so Dashboard and Link details stay up to date.",
    example: "Desktop · Chrome · Direct",
  },
];

const edgeCases = [
  {
    state: "Password protected",
    behavior:
      "Opening the short link in a browser renders a minimal unlock form where visitors enter the passphrase before redirecting.",
  },
  {
    state: "Expired or inactive",
    behavior:
      "Links past their expiry window or marked inactive return a clear status page (HTTP 410) and purge from the redirect cache.",
  },
  {
    state: "Guest 5-link limit",
    behavior:
      "Unauthenticated visitors can test up to 5 short links tracked via cookie and local state, then sign up with Clerk to save unlimited links.",
  },
];

const stackItems = [
  { name: "React 19 & Vite", role: "Client pages, React Query cache, and routing" },
  { name: "Clerk Auth", role: "Edge session checks, OAuth, and JWT verification" },
  { name: "Express & Node.js", role: "Redirects, in-memory cache, and REST API" },
  { name: "MongoDB & Mongoose", role: "Short URLs, access rules, and click logs" },
];

export default function HowItWorks() {
  const { user } = useAuth();

  return (
    <div className="space-y-10">
      <header className="rounded-2xl bg-[var(--bg-hero)] p-2 shadow-[var(--shadow-md)]">
        <div className="flex flex-col justify-between gap-6 rounded-[14px] border border-white/15 px-6 py-7 text-white sm:flex-row sm:items-center sm:px-9">
          <div className="max-w-2xl">
            <p className="font-mono text-[12px] text-[#9fbab5]">
              Request lifecycle
            </p>
            <h1 className="mt-1.5 text-[30px] font-medium leading-[1.12] tracking-[-0.02em] text-white sm:text-[38px]">
              How snapURL routes and tracks links
            </h1>
            <p className="mt-2.5 text-[15px] leading-[1.6] text-[#cfe0dd]">
              From normalizing your URL and generating a QR code to edge-friendly
              redirects and click breakdowns.
            </p>
          </div>

          <Link to="/" className="btn-marker shrink-0">
            {user ? "Shorten a link" : "Start with 5 free links"}
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </Link>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {lifecycleStages.map((stage) => (
          <article
            key={stage.num}
            className="surface-card flex flex-col justify-between p-6"
          >
            <div>
              <span className="font-mono text-[12px] font-medium text-[var(--accent)] tabular-nums">
                {stage.num}
              </span>
              <h2 className="mt-3 text-[17px] font-medium text-[var(--ink-primary)]">
                {stage.title}
              </h2>
              <p className="mt-2 text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
                {stage.detail}
              </p>
            </div>
            <p className="mt-4 border-t border-[var(--hairline)] pt-3 font-mono text-[11px] text-[var(--ink-muted)]">
              {stage.example}
            </p>
          </article>
        ))}
      </section>

      <section className="surface-card overflow-hidden">
        <div className="border-b border-[var(--hairline)] px-6 py-4">
          <h2 className="text-[18px] font-medium text-[var(--ink-primary)]">
            How edge cases are handled
          </h2>
        </div>
        <div className="divide-y divide-[var(--hairline)]">
          {edgeCases.map((item) => (
            <div
              key={item.state}
              className="grid gap-2 px-6 py-5 md:grid-cols-[220px_1fr] md:gap-6"
            >
              <span className="font-mono text-[13px] font-medium text-[var(--accent)]">
                {item.state}
              </span>
              <p className="text-[14px] leading-[1.6] text-[var(--ink-secondary)]">
                {item.behavior}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid items-center gap-10 pt-2 lg:grid-cols-2 lg:gap-12">
        <div>
          <h2 className="text-[26px] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[32px]">
            Built in the open
          </h2>
          <p className="mt-3 max-w-md text-[15px] leading-[1.6] text-[var(--ink-secondary)]">
            Inspect the source code, redirect cache, and Clerk setup directly on
            GitHub.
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
      </section>
    </div>
  );
}
