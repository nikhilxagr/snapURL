import { Link } from "react-router-dom";
import { Link2 } from "lucide-react";
import { useAuth } from "../context/useAuth";
import GitHubIcon from "./GitHubIcon";

const GITHUB_PROFILE_URL = "https://github.com/nikhilxagr";
const GITHUB_REPO_URL = "https://github.com/nikhilxagr/snapurl-URL-SHORTNER";
const GITHUB_ISSUES_URL =
  "https://github.com/nikhilxagr/snapurl-URL-SHORTNER/issues";

export default function Footer() {
  const { user } = useAuth();

  return (
    <footer className="border-t border-[var(--hairline)] bg-[var(--bg-surface)]">
      <div className="app-page py-12">
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div className="max-w-xs">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--accent)] text-white">
                <Link2 className="h-4 w-4" strokeWidth={1.75} />
              </span>
              <span className="text-[17px] font-semibold tracking-tight text-[var(--ink-primary)]">
                snapURL
              </span>
            </Link>
            <p className="mt-3 text-[14px] leading-[1.6] text-[var(--ink-secondary)]">
              Short links with custom slugs, QR codes, access rules, and clear
              click telemetry.
            </p>
            <a
              href={GITHUB_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-[13px] font-medium text-[var(--ink-primary)] transition-colors duration-150 hover:text-[var(--accent)]"
            >
              <GitHubIcon className="h-4 w-4 text-[var(--ink-muted)]" />
              github.com/nikhilxagr
            </a>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:gap-16">
            <div>
              <h3 className="text-[13px] font-medium text-[var(--ink-primary)]">
                Product
              </h3>
              <ul className="mt-3 space-y-2.5 text-[14px] text-[var(--ink-secondary)]">
                <li>
                  <Link
                    to="/features"
                    className="transition-colors duration-150 hover:text-[var(--ink-primary)]"
                  >
                    Features
                  </Link>
                </li>
                <li>
                  <Link
                    to="/how-it-works"
                    className="transition-colors duration-150 hover:text-[var(--ink-primary)]"
                  >
                    How it works
                  </Link>
                </li>
                {user ? (
                  <>
                    <li>
                      <Link
                        to="/dashboard"
                        className="transition-colors duration-150 hover:text-[var(--ink-primary)]"
                      >
                        Dashboard
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/my-links"
                        className="transition-colors duration-150 hover:text-[var(--ink-primary)]"
                      >
                        My links
                      </Link>
                    </li>
                  </>
                ) : (
                  <>
                    <li>
                      <Link
                        to="/register"
                        className="transition-colors duration-150 hover:text-[var(--ink-primary)]"
                      >
                        Create account
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/login"
                        className="transition-colors duration-150 hover:text-[var(--ink-primary)]"
                      >
                        Sign in
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </div>

            <div>
              <h3 className="text-[13px] font-medium text-[var(--ink-primary)]">
                Project
              </h3>
              <ul className="mt-3 space-y-2.5 text-[14px] text-[var(--ink-secondary)]">
                <li>
                  <a
                    href={GITHUB_REPO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors duration-150 hover:text-[var(--ink-primary)]"
                  >
                    GitHub repository
                  </a>
                </li>
                <li>
                  <a
                    href={GITHUB_PROFILE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors duration-150 hover:text-[var(--ink-primary)]"
                  >
                    Author (@nikhilxagr)
                  </a>
                </li>
                <li>
                  <a
                    href={GITHUB_ISSUES_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors duration-150 hover:text-[var(--ink-primary)]"
                  >
                    Report an issue
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
