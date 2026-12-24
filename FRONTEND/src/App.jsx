import { Suspense, lazy, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import { queryClient } from "./lib/queryClient";
import PrivateRoute from "./components/PrivateRoute";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import api from "./services/api";

const Features = lazy(() => import("./pages/Features"));
const HowItWorks = lazy(() => import("./pages/HowItWorks"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const MyLinks = lazy(() => import("./pages/MyLinks"));
const LinkDetails = lazy(() => import("./pages/LinkDetails"));
const RedirectSlug = lazy(() => import("./pages/RedirectSlug"));

function PageLoader() {
  return (
    <div className="grid min-h-[50vh] place-items-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--hairline-strong)] border-t-[var(--accent)]" />
    </div>
  );
}

function App() {
  useEffect(() => {
    // Non-blocking background ping so Render begins warming up on initial visit.
    api.get("/health").catch(() => {});
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <Toaster
            position="top-center"
            toastOptions={{
              duration: 3000,
              style: {
                background: "#111827",
                color: "#f5f7fa",
                border: "1px solid rgba(255, 255, 255, 0.1)",
                borderRadius: "10px",
                fontSize: "14px",
                padding: "10px 14px",
              },
            }}
          />

          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="features" element={<Features />} />
                <Route path="how-it-works" element={<HowItWorks />} />
                <Route path="login/*" element={<Login />} />
                <Route path="register/*" element={<Register />} />
                <Route path="sign-in/*" element={<Login />} />
                <Route path="sign-up/*" element={<Register />} />

                <Route
                  path="dashboard"
                  element={
                    <PrivateRoute>
                      <Dashboard />
                    </PrivateRoute>
                  }
                />
                <Route
                  path="my-links"
                  element={
                    <PrivateRoute>
                      <MyLinks />
                    </PrivateRoute>
                  }
                />
                <Route
                  path="link/:id"
                  element={
                    <PrivateRoute>
                      <LinkDetails />
                    </PrivateRoute>
                  }
                />

                <Route path=":shortId" element={<RedirectSlug />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </Suspense>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
