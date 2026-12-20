import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  User,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

function isActivePath(currentPath, targetPath) {
  if (targetPath === "/my-links") {
    return currentPath === "/my-links" || currentPath.startsWith("/link/");
  }

  return currentPath === targetPath;
}

export default function NavBar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuPath, setMenuPath] = useState(null);
  const showMobileMenu = menuPath === location.pathname;

  const navLinks = useMemo(() => {
    if (!user) return [];

    return [
      {
        path: "/dashboard",
        label: "Dashboard",
        icon: LayoutDashboard,
      },
      {
        path: "/my-links",
        label: "My links",
        icon: Link2,
      },
    ];
  }, [user]);

  const handleLogout = async () => {
    await logout();
    toast.success("Signed out");
    navigate("/");
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[var(--hairline)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
      <div className="app-page">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--accent)] text-white">
              <Link2 className="h-4 w-4" strokeWidth={1.75} />
            </span>
            <span className="text-[17px] font-semibold tracking-tight text-[var(--ink-primary)]">
              snapURL
            </span>
          </Link>

          <nav className="hidden items-center gap-2 md:flex" aria-label="Primary">
            {user ? (
              <>
                <div className="flex items-center gap-1">
                  {navLinks.map((link) => {
                    const Icon = link.icon;
                    const active = isActivePath(location.pathname, link.path);
                    return (
                      <Link
                        key={link.path}
                        to={link.path}
                        className={`inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors duration-150 ${
                          active
                            ? "border border-[var(--hairline)] bg-[var(--bg-raised)] text-[var(--ink-primary)]"
                            : "border border-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-raised)]/60 hover:text-[var(--ink-primary)]"
                        }`}
                      >
                        <Icon
                          className="h-4 w-4 text-[var(--ink-muted)]"
                          strokeWidth={1.5}
                        />
                        {link.label}
                      </Link>
                    );
                  })}
                </div>

                <div className="ml-2 flex items-center gap-3 border-l border-[var(--hairline)] pl-4">
                  <span className="inline-flex items-center gap-2 text-sm text-[var(--ink-secondary)]">
                    <User className="h-4 w-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
                    <span className="max-w-32 truncate font-medium text-[var(--ink-primary)]">
                      {user.name}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="btn-secondary btn-sm"
                  >
                    <LogOut className="h-4 w-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
                    Sign out
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="px-3 py-2 text-sm font-medium text-[var(--ink-secondary)] transition-colors duration-150 hover:text-[var(--ink-primary)]"
                >
                  Sign in
                </Link>
                <Link to="/register" className="btn-primary btn-sm">
                  Create account
                </Link>
              </div>
            )}
          </nav>

          <button
            type="button"
            onClick={() =>
              setMenuPath((prev) =>
                prev === location.pathname ? null : location.pathname,
              )
            }
            className="icon-btn h-9 w-9 border border-[var(--hairline-strong)] bg-[var(--bg-surface)] md:hidden"
            aria-label="Toggle navigation"
            aria-expanded={showMobileMenu}
          >
            {showMobileMenu ? (
              <X className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
        </div>

        {showMobileMenu && (
          <div className="mb-4 rounded-xl border border-[var(--hairline)] bg-[var(--bg-surface)] p-3 shadow-sm md:hidden">
            {user ? (
              <div className="space-y-1">
                <div className="mb-2 flex items-center gap-2 border-b border-[var(--hairline)] px-2 pb-2.5 text-sm">
                  <User className="h-4 w-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
                  <span className="truncate font-medium text-[var(--ink-primary)]">
                    {user.name}
                  </span>
                </div>

                {navLinks.map((link) => {
                  const Icon = link.icon;
                  const active = isActivePath(location.pathname, link.path);
                  return (
                    <Link
                      key={link.path}
                      to={link.path}
                      className={`flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium ${
                        active
                          ? "bg-[var(--bg-raised)] text-[var(--ink-primary)]"
                          : "text-[var(--ink-secondary)] hover:bg-[var(--bg-raised)]/60"
                      }`}
                    >
                      <Icon className="h-4 w-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
                      {link.label}
                    </Link>
                  );
                })}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-2 flex h-9 w-full items-center gap-2.5 rounded-lg border border-[var(--hairline-strong)] px-2.5 text-sm font-medium text-[var(--ink-primary)]"
                >
                  <LogOut className="h-4 w-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
                  Sign out
                </button>
              </div>
            ) : (
              <div className="grid gap-2">
                <Link to="/login" className="btn-secondary btn-sm w-full">
                  Sign in
                </Link>
                <Link to="/register" className="btn-primary btn-sm w-full">
                  Create account
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
