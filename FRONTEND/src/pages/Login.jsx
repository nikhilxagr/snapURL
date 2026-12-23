import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { SignIn } from "@clerk/react";
import { Lock, Mail } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/useAuth";

const clerkAppearance = {
  variables: {
    colorPrimary: "#0f766e",
    colorText: "#111827",
    colorTextSecondary: "#475569",
    colorBackground: "#ffffff",
    borderRadius: "12px",
    fontFamily: '"Instrument Sans", sans-serif',
  },
  elements: {
    cardBox: "shadow-sm border border-[rgba(17,24,39,0.09)] rounded-2xl",
  },
};

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, isClerkEnabled } = useAuth();
  const navigate = useNavigate();

  if (isClerkEnabled) {
    return (
      <div className="flex justify-center pt-6 sm:pt-10">
        <SignIn
          path="/login"
          routing="path"
          signUpUrl="/register"
          fallbackRedirectUrl="/dashboard"
          appearance={clerkAppearance}
        />
      </div>
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      await login(email, password);
      toast.success("Signed in");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || "Sign in failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-[400px] pt-6 sm:pt-12">
      <div className="mb-6">
        <h1 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink-primary)]">
          Sign in
        </h1>
        <p className="mt-1.5 text-[14px] text-[var(--ink-secondary)]">
          Access your shortened links and click telemetry
        </p>
      </div>

      <div className="surface-card p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-medium text-[var(--ink-secondary)]">
              Email
            </span>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
                strokeWidth={1.5}
              />
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="field pl-9"
                autoComplete="email"
                required
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[13px] font-medium text-[var(--ink-secondary)]">
              Password
            </span>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
                strokeWidth={1.5}
              />
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter password"
                className="field pl-9"
                autoComplete="current-password"
                required
              />
            </div>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary mt-2 w-full"
          >
            {loading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Signing in
              </>
            ) : (
              "Sign in"
            )}
          </button>
        </form>

        <p className="mt-5 border-t border-[var(--hairline)] pt-4 text-center text-[13px] text-[var(--ink-secondary)]">
          No account yet?{" "}
          <Link
            to="/register"
            className="font-medium text-[var(--accent)] hover:text-[var(--accent-hover)]"
          >
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}
