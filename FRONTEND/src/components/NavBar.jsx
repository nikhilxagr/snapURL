import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { UserButton } from "@clerk/react";
import {
  BookOpen,
  Layers,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  PlusCircle,
  User,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/useAuth";
import GitHubIcon from "./GitHubIcon";

const GITHUB_REPO_URL = "https://github.com/nikhilxagr/snapurl-URL-SHORTNER";

function isActivePath(currentPath, targetPath) {
  if (targetPath === "/my-links") {
    return currentPath === "/my-links" || currentPath.startsWith("/link/");
  }

  return currentPath === targetPath;
}

export default function NavBar() {
  const { user, logout, isClerkEnabled } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuPath, setMenuPath] = useState(null);
  const showMobileMenu = menuPath === location.pathname;

  const publicLinks = useMemo(
    () => [
      { path: "/", label: "Shorten", icon: PlusCircle },
      { path: "/features", label: "Features", icon: Layers },
      { path: "/how-it-works", label: "How it works", icon: BookOpen },
    ],
    [],
  );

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
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[var(--bg-chrome)]/95 text-white backdrop-blur-md">
      <div className="app-page">
        <div className="flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-5">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--marker)]"
            >
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--accent)] text-white ring-1 ring-white/15">
                <Link2 className="h-4 w-4" strokeWidth={1.75} />
              </span>
              <span className="text-[17px] font-semibold tracking-tight text-white">
                snapURL
              </span>
            </Link>

            <nav
              className="hidden items-center gap-1 lg:flex"
              aria-label="Sections"
            >
              {publicLinks.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-[14px] font-medium transition-colors duration-150 ${
                      active
                        ? "border border-white/15 bg-white/12 text-white"
                        : "border border-transparent text-[#c5d4d2] hover:bg-white/8 hover:text-white"
                    }`}
                  >
                    <Icon
                      className="h-3.5 w-3.5 text-[#9fb6b3]"
                      strokeWidth={1.5}
                    />
                    {item.label}
                  </Link>
                );
              })}

              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-[14px] font-medium text-[#c5d4d2] transition-colors duration-150 hover:bg-white/8 hover:text-white"
              >
                <GitHubIcon className="h-4 w-4" />
                GitHub
              </a>
            </nav>
          </div>

          <nav className="hidden items-center gap-2 lg:flex" aria-label="Account">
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
                            ? "border border-white/15 bg-white/12 text-white"
                            : "border border-transparent text-[#c5d4d2] hover:bg-white/8 hover:text-white"
                        }`}
                      >
                        <Icon
                          className="h-4 w-4 text-[#9fb6b3]"
                          strokeWidth={1.5}
                        />
                        {link.label}
                      </Link>
                    );
                  })}
                </div>

                <div className="ml-2 flex items-center gap-3 border-l border-white/15 pl-4">
                  {isClerkEnabled ? (
                    <UserButton afterSignOutUrl="/" />
                  ) : (
                    <>
                      <span className="inline-flex items-center gap-2 text-sm text-[#c5d4d2]">
                        <User
                          className="h-4 w-4 text-[#9fb6b3]"
                          strokeWidth={1.5}
                        />
                        <span className="max-w-32 truncate font-medium text-white">
                          {user.name}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/20 bg-white/8 px-3.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-white/15"
                      >
                        <LogOut
                          className="h-4 w-4 text-[#c5d4d2]"
                          strokeWidth={1.5}
                        />
                        Sign out
                      </button>
                    </>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="rounded-lg px-3 py-2 text-sm font-medium text-[#c5d4d2] transition-colors duration-150 hover:bg-white/8 hover:text-white"
                >
                  Sign in
                </Link>
                <Link to="/register" className="btn-marker btn-sm">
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
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white transition-colors duration-150 hover:bg-white/15 lg:hidden"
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
          <div className="mb-4 rounded-xl border border-white/15 bg-[#15312e] p-3 text-white lg:hidden">
            <div className="mb-2 space-y-1 border-b border-white/10 pb-2">
              {publicLinks.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMenuPath(null)}
                    className={`flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium ${
                      active
                        ? "bg-white/12 text-white"
                        : "text-[#d2e0de] hover:bg-white/10"
                    }`}
                  >
                    <Icon
                      className="h-4 w-4 text-[#9fb6b3]"
                      strokeWidth={1.5}
                    />
                    {item.label}
                  </Link>
                );
              })}

              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium text-[#d2e0de] hover:bg-white/10"
              >
                <GitHubIcon className="h-4 w-4 text-[#9fb6b3]" />
                GitHub
              </a>
            </div>

            {user ? (
              <div className="space-y-1">
                <div className="mb-2 flex items-center justify-between gap-2 px-2 py-1 text-sm">
                  <span className="inline-flex items-center gap-2 truncate">
                    <User
                      className="h-4 w-4 text-[#9fb6b3]"
                      strokeWidth={1.5}
                    />
                    <span className="truncate font-medium text-white">
                      {user.name}
                    </span>
                  </span>
                  {isClerkEnabled && <UserButton afterSignOutUrl="/" />}
                </div>

                {navLinks.map((link) => {
                  const Icon = link.icon;
                  const active = isActivePath(location.pathname, link.path);
                  return (
                    <Link
                      key={link.path}
                      to={link.path}
                      onClick={() => setMenuPath(null)}
                      className={`flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium ${
                        active
                          ? "bg-white/12 text-white"
                          : "text-[#d2e0de] hover:bg-white/10"
                      }`}
                    >
                      <Icon
                        className="h-4 w-4 text-[#9fb6b3]"
                        strokeWidth={1.5}
                      />
                      {link.label}
                    </Link>
                  );
                })}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-2 flex h-9 w-full items-center gap-2.5 rounded-lg border border-white/20 px-2.5 text-sm font-medium text-white"
                >
                  <LogOut
                    className="h-4 w-4 text-[#c5d4d2]"
                    strokeWidth={1.5}
                  />
                  Sign out
                </button>
              </div>
            ) : (
              <div className="grid gap-2">
                <Link
                  to="/login"
                  className="flex h-9 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-sm font-medium text-white"
                >
                  Sign in
                </Link>
                <Link to="/register" className="btn-marker btn-sm w-full">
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
