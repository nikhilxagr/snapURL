import { useMemo } from "react";
import { Link as RouterLink } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Plus } from "lucide-react";
import { useAuth } from "../context/useAuth";
import api from "../services/api";
import { extractSlug, formatBrandedSlug } from "../utils/urlHelper";

export default function Dashboard() {
  const { user } = useAuth();

  const {
    data: stats,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["dashboard", user?.id || "anon"],
    queryFn: async () => {
      const response = await api.get("/analytics/dashboard");
      return response.data.data;
    },
    enabled: Boolean(user),
  });

  const statCards = useMemo(() => {
    const totalUrls = stats?.totalUrls || 0;
    const totalClicks = stats?.totalClicks || 0;
    const activeUrls = stats?.activeUrls || 0;
    const avgClicks = totalUrls ? Math.round(totalClicks / totalUrls) : 0;

    return [
      {
        title: "Total links",
        value: totalUrls,
        note: "Published URLs",
      },
      {
        title: "Total clicks",
        value: totalClicks,
        note: "Recorded redirects",
      },
      {
        title: "Active links",
        value: activeUrls,
        note: "Currently routing",
      },
      {
        title: "Average per link",
        value: avgClicks,
        note: "Clicks per URL",
      },
    ];
  }, [stats]);

  const trafficSeries = useMemo(() => {
    return (stats?.clicksOverTime || []).slice(-14);
  }, [stats]);

  const maxTraffic = useMemo(() => {
    if (!trafficSeries.length) return 1;
    return Math.max(...trafficSeries.map((item) => item.clicks), 1);
  }, [trafficSeries]);

  if (isLoading) {
    return (
      <div className="grid min-h-[50vh] place-items-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--hairline-strong)] border-t-[var(--accent)]" />
      </div>
    );
  }

  if (error) {
    const errMsg =
      error?.response?.data?.message ||
      error?.message ||
      "Failed to load dashboard metrics.";

    return (
      <div className="surface-card p-6 sm:p-8">
        <h1 className="text-[28px] font-medium text-[var(--ink-primary)]">
          Dashboard
        </h1>
        <p className="mt-2 text-[14px] text-[var(--negative)]">{errMsg}</p>
        <button onClick={() => refetch()} className="btn-primary btn-sm mt-5">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 border-b border-[var(--hairline)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[32px]">
            Dashboard
          </h1>
          <p className="mt-1.5 text-[14px] text-[var(--ink-secondary)]">
            Click volume, active short links, and recent routing activity
          </p>
        </div>

        <RouterLink to="/" className="btn-primary btn-sm self-start sm:self-auto">
          <Plus className="h-4 w-4" strokeWidth={1.5} />
          New link
        </RouterLink>
      </header>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map((card) => (
          <article key={card.title} className="soft-card p-5">
            <p className="text-[13px] font-medium text-[var(--ink-secondary)]">
              {card.title}
            </p>
            <p className="mt-2 text-[30px] font-medium leading-none tracking-[-0.02em] text-[var(--ink-primary)] tabular-nums">
              {card.value.toLocaleString()}
            </p>
            <p className="mt-2 text-[12px] text-[var(--ink-muted)]">
              {card.note}
            </p>
          </article>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.45fr_0.85fr]">
        <article className="surface-card p-6">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <h2 className="text-[18px] font-medium text-[var(--ink-primary)]">
                Click traffic
              </h2>
              <p className="mt-0.5 text-[13px] text-[var(--ink-muted)]">
                Daily redirect events
              </p>
            </div>
            <span className="font-mono text-[12px] text-[var(--ink-muted)]">
              Last 14 days
            </span>
          </div>

          {trafficSeries.length ? (
            <div className="mt-6">
              <div className="relative flex h-56 items-end gap-2 pl-9">
                <div
                  className="pointer-events-none absolute inset-y-0 left-0 right-0 flex flex-col justify-between pb-7"
                  aria-hidden="true"
                >
                  {[maxTraffic, Math.round(maxTraffic / 2), 0].map((tick, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="w-7 text-right font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
                        {tick}
                      </span>
                      <div className="h-px flex-1 bg-[var(--hairline)]" />
                    </div>
                  ))}
                </div>

                {trafficSeries.map((item) => {
                  const heightPercent = Math.max(
                    6,
                    Math.round((item.clicks / maxTraffic) * 100),
                  );
                  const isPeak = item.clicks === maxTraffic && item.clicks > 0;

                  return (
                    <div
                      key={item._id}
                      className="group relative z-10 flex min-w-0 flex-1 flex-col items-center"
                    >
                      <div className="flex h-[196px] w-full items-end justify-center">
                        <div
                          title={`${item._id}: ${item.clicks} clicks`}
                          className={`w-full max-w-[28px] rounded-t-[4px] transition-colors duration-150 ${
                            isPeak
                              ? "bg-[var(--accent)]"
                              : "bg-[rgba(17,24,39,0.16)] group-hover:bg-[rgba(15,118,110,0.6)]"
                          }`}
                          style={{ height: `${heightPercent}%` }}
                        />
                      </div>
                      <span className="mt-2 font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
                        {item._id.slice(5)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="raised-panel mt-6 p-6 text-center text-[14px] text-[var(--ink-secondary)]">
              No click events recorded in the last 14 days
            </div>
          )}
        </article>

        <article className="surface-card flex flex-col justify-between p-6">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-[18px] font-medium text-[var(--ink-primary)]">
                Top links
              </h2>
              <RouterLink
                to="/my-links"
                className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--accent)] hover:text-[var(--accent-hover)]"
              >
                All links
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </RouterLink>
            </div>
            <p className="mt-0.5 text-[13px] text-[var(--ink-muted)]">
              Ranked by total clicks
            </p>

            <div className="mt-4 divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]">
              {(stats?.topUrls || []).length ? (
                stats.topUrls.map((url) => (
                  <RouterLink
                    key={url._id}
                    to={`/link/${url._id}`}
                    className="flex items-center justify-between gap-4 py-3 transition-colors duration-150 hover:bg-[var(--bg-page)]/70"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-medium text-[var(--ink-primary)]">
                        {url.title || url.originalUrl}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[12px] text-[var(--accent)]">
                        {formatBrandedSlug(extractSlug(url))}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-[13px] text-[var(--ink-primary)] tabular-nums">
                      {url.clicks.toLocaleString()}
                    </span>
                  </RouterLink>
                ))
              ) : (
                <p className="py-6 text-center text-[13px] text-[var(--ink-muted)]">
                  No links created yet
                </p>
              )}
            </div>
          </div>
        </article>
      </section>

      <section className="surface-card overflow-hidden">
        <div className="border-b border-[var(--hairline)] px-6 py-4">
          <h2 className="text-[18px] font-medium text-[var(--ink-primary)]">
            Recent links
          </h2>
        </div>

        {(stats?.recentUrls || []).length ? (
          <div className="divide-y divide-[var(--hairline)]">
            {stats.recentUrls.map((url) => (
              <RouterLink
                key={url._id}
                to={`/link/${url._id}`}
                className="flex flex-col gap-2 px-6 py-3.5 transition-colors duration-150 hover:bg-[var(--bg-page)]/70 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-medium text-[var(--ink-primary)]">
                    {url.title || url.originalUrl}
                  </p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-3 text-[12px] text-[var(--ink-muted)]">
                    <span className="font-mono text-[var(--accent)]">
                      {formatBrandedSlug(extractSlug(url))}
                    </span>
                    <span className="tabular-nums">
                      {new Date(url.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-[13px] text-[var(--ink-secondary)] tabular-nums">
                  {url.clicks.toLocaleString()} clicks
                </span>
              </RouterLink>
            ))}
          </div>
        ) : (
          <div className="px-6 py-8 text-center text-[14px] text-[var(--ink-muted)]">
            No recent links available
          </div>
        )}
      </section>
    </div>
  );
}
