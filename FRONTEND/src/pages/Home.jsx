import { useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Lock,
  QrCode,
  Zap,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import CreateUrlForm from "../components/CreateUrlForm";
import UrlResult from "../components/UrlResult";

const capabilities = [
  {
    title: "Custom slugs",
    detail: "8-char ID or /alias",
  },
  {
    title: "Access rules",
    detail: "Password & day expiry",
  },
  {
    title: "Output formats",
    detail: "Short URL & QR PNG",
  },
];

const features = [
  {
    title: "Direct redirects",
    description:
      "Route visitors to your destination URL through a concise 8-character ID or custom slug.",
    meta: "Slug routing",
    icon: Zap,
  },
  {
    title: "Click telemetry",
    description:
      "Record click totals, daily traffic trends, referrers, browsers, and devices per link.",
    meta: "30-day log",
    icon: BarChart3,
  },
  {
    title: "QR code export",
    description:
      "Generate a downloadable PNG QR code automatically alongside every shortened link.",
    meta: "PNG export",
    icon: QrCode,
  },
  {
    title: "Password & expiration",
    description:
      "Restrict access with an optional passphrase or expire a link after a set number of days.",
    meta: "Access control",
    icon: Lock,
  },
];

export default function Home() {
  const { user } = useAuth();
  const [urlResult, setUrlResult] = useState(null);

  return (
    <div className="app-page space-y-20 pt-12 sm:pt-16">
      <section className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <div>
          <h1 className="max-w-[16ch] text-[36px] font-medium leading-[1.06] tracking-[-0.025em] text-[var(--ink-primary)] sm:text-[52px]">
            Short links with clear click tracking
          </h1>

          <p className="mt-5 max-w-[36rem] text-[17px] leading-[1.6] text-[var(--ink-secondary)]">
            Turn long URLs into readable slugs, export QR codes, set optional passwords
            or expiration windows, and review click activity in one ledger.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {user ? (
              <>
                <RouterLink to="/dashboard" className="btn-primary">
                  Open dashboard
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </RouterLink>
                <RouterLink to="/my-links" className="btn-secondary">
                  View my links
                </RouterLink>
              </>
            ) : (
              <>
                <RouterLink to="/register" className="btn-primary">
                  Create account
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </RouterLink>
                <RouterLink to="/login" className="btn-secondary">
                  Sign in
                </RouterLink>
              </>
            )}
          </div>

          <dl className="mt-10 grid grid-cols-1 divide-y divide-[var(--hairline)] border-y border-[var(--hairline)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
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
                <dt className="text-[12px] font-medium text-[var(--ink-muted)]">
                  {item.title}
                </dt>
                <dd className="mt-1 font-mono text-[13px] text-[var(--ink-primary)]">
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
      </section>

      <section className="space-y-6">
        <div className="max-w-2xl">
          <h2 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[32px]">
            Built around link control
          </h2>
          <p className="mt-2 text-[15px] text-[var(--ink-secondary)]">
            Every short link includes routing, export, and tracking controls without extra setup.
          </p>
        </div>

        <div className="surface-card grid overflow-hidden divide-y divide-[var(--hairline)] md:grid-cols-2 md:divide-x md:divide-y-0">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            const topRowBorder = index >= 2 ? "md:border-t md:border-[var(--hairline)]" : "";
            return (
              <article
                key={feature.title}
                className={`p-6 sm:p-7 ${topRowBorder}`}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-6 w-6 items-center justify-center text-[var(--ink-secondary)]">
                      <Icon className="h-4 w-4" strokeWidth={1.5} />
                    </span>
                    <h3 className="text-[17px] font-medium text-[var(--ink-primary)]">
                      {feature.title}
                    </h3>
                  </div>
                  <span className="font-mono text-[12px] text-[var(--ink-muted)]">
                    {feature.meta}
                  </span>
                </div>
                <p className="mt-2.5 pl-[34px] text-[14px] leading-[1.6] text-[var(--ink-secondary)]">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
