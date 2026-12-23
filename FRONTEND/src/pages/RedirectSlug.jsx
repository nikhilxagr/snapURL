import { useEffect } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { RESERVED_ALIASES } from "../utils/urlHelper";

function getBackendOrigin() {
  const rawApi = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
  if (rawApi) {
    return rawApi.replace(/\/api$/, "");
  }
  return "http://localhost:3000";
}

export default function RedirectSlug() {
  const { shortId = "" } = useParams();
  const { search } = useLocation();
  const cleanSlug = shortId.trim();
  const isValidSlug =
    /^[a-zA-Z0-9-_]+$/.test(cleanSlug) &&
    !RESERVED_ALIASES.has(cleanSlug.toLowerCase());

  useEffect(() => {
    if (!isValidSlug) return;
    const target = `${getBackendOrigin()}/${encodeURIComponent(cleanSlug)}${search}`;
    window.location.replace(target);
  }, [cleanSlug, isValidSlug, search]);

  if (!isValidSlug) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <div className="surface-card p-6">
          <h1 className="text-[22px] font-medium text-[var(--ink-primary)]">
            Page not found
          </h1>
          <p className="mt-2 text-[14px] text-[var(--ink-secondary)]">
            The requested route does not exist.
          </p>
          <Link to="/" className="btn-primary btn-sm mt-5">
            Go to home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <div className="surface-card p-6">
        <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-[var(--hairline-strong)] border-t-[var(--accent)]" />
        <p className="mt-4 font-mono text-[13px] text-[var(--accent)]">
          snapurl/{cleanSlug}
        </p>
        <p className="mt-1 text-[14px] text-[var(--ink-secondary)]">
          Redirecting to destination
        </p>
      </div>
    </div>
  );
}
