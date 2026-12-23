import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { SignUp } from "@clerk/react";
import { Lock, Mail, User } from "lucide-react";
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

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { register, isClerkEnabled } = useAuth();
  const navigate = useNavigate();

  if (isClerkEnabled) {
    return (
      <div className="flex justify-center pt-6 sm:pt-10">
        <SignUp
          path="/register"
          routing="path"
          signInUrl="/login"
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
      await register(name, email, password);
      toast.success("Account created");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-[400px] pt-6 sm:pt-12">
      <div className="mb-6">
        <h1 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink-primary)]">
          Create account
        </h1>
        <p className="mt-1.5 text-[14px] text-[var(--ink-secondary)]">
          Save custom short links and track click activity
        </p>
      </div>

      <div className="surface-card p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-medium text-[var(--ink-secondary)]">
              Full name
            </span>
            <div className="relative">
              <User
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
                strokeWidth={1.5}
              />
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Anurag Sarkar"
                className="field pl-9"
                autoComplete="name"
                required
              />
            </div>
          </label>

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
                placeholder="Minimum 6 characters"
                className="field pl-9"
                autoComplete="new-password"
                required
                minLength={6}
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
                Creating account
              </>
            ) : (
              "Create account"
            )}
          </button>
        </form>

        <p className="mt-5 border-t border-[var(--hairline)] pt-4 text-center text-[13px] text-[var(--ink-secondary)]">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-[var(--accent)] hover:text-[var(--accent-hover)]"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
