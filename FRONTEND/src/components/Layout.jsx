import { Outlet, useLocation } from "react-router-dom";
import Footer from "./Footer";
import NavBar from "./NavBar";

const FULL_WIDTH_PATHS = new Set(["/"]);

export default function Layout() {
  const { pathname } = useLocation();
  const isFullWidth = FULL_WIDTH_PATHS.has(pathname);

  return (
    <div className="app-shell flex min-h-screen flex-col">
      <NavBar />

      <main className={`flex-1 ${isFullWidth ? "pt-16" : "pt-24 pb-16"}`}>
        {isFullWidth ? (
          <Outlet />
        ) : (
          <div className="app-page">
            <Outlet />
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
