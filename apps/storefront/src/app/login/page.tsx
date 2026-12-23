"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, Suspense } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { safeRedirectPath } from "@/lib/security";
import { FormField } from "@/components/FormField";
import { BrandLogo } from "@/components/BrandLogo";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = safeRedirectPath(searchParams.get("redirect"));
  const { login, verifyCode, register, user, isLoading: authLoading } = useAuth();
  const [mode, setMode] = useState<"signin" | "register">("signin");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [challenge, setChallenge] = useState("");
  const [code, setCode] = useState("");

  if (authLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand-primary" />
      </div>
    );
  }

  if (user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand-primary" />
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result =
      mode === "signin"
        ? await login(email, password)
        : await register(name, email, password);
    setLoading(false);
    if (result.ok) router.push(redirect);
    else if (result.challenge) {
      setChallenge(result.challenge);
      setCode("");
    } else setError(result.error ?? (mode === "signin" ? "Login failed" : "Could not create account"));
  };

  const handleCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result = await verifyCode(challenge, code);
    setLoading(false);
    if (result.ok) router.push(redirect);
    else setError(result.error || "That code is wrong or has expired.");
  };

  // Sends a fresh code by signing in again with the same email and password.
  const resendCode = async () => {
    setError("");
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.ok) router.push(redirect);
    else if (result.challenge) {
      setChallenge(result.challenge);
      setCode("");
      setError("We sent a new code.");
    } else setError(result.error || "Could not send a new code.");
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <div className="relative hidden w-1/2 overflow-hidden bg-brand-ink lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-brand-primary/30 via-transparent to-transparent" />
        <div className="relative flex h-full flex-col items-center justify-center p-12">
          <BrandLogo variant="light" href={false} size="h-24 w-80" />
          <p className="mt-8 max-w-sm text-center text-lg text-slate-300">
            Made with love, one stitch at a time. Sign in to track orders, save addresses, and
            checkout faster.
          </p>
        </div>
      </div>

      <div className="flex w-full flex-col justify-center px-6 py-12 sm:px-12 lg:w-1/2 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <BrandLogo />
          </div>

          {!challenge && (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <h1 className="text-2xl font-bold text-brand-ink sm:text-3xl dark:text-slate-100">
                {mode === "signin" ? "Welcome back" : "Create your account"}
              </h1>
              <p className="mt-2 text-sm text-brand-muted">
                {mode === "signin"
                  ? "New to Yarn Stories? Create an account in seconds."
                  : "Join Yarn Stories to track orders, save addresses, and checkout faster."}
              </p>
            </motion.div>
          </AnimatePresence>
          )}

          {challenge ? (
            <form onSubmit={handleCode} className="mt-8 space-y-5">
              <h1 className="text-2xl font-bold text-brand-ink sm:text-3xl dark:text-slate-100">Check your email</h1>
              <p className="text-sm text-brand-muted">
                We sent a 6-digit code to {email}. It expires in 10 minutes.
              </p>
              {error && (
                <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-950/40 dark:text-red-400">
                  {error}
                </p>
              )}
              <FormField
                label="Sign-in code"
                id="code"
                value={code}
                onChange={(v) => setCode(v.replace(/\D/g, "").slice(0, 6))}
                placeholder="123456"
                required
                autoComplete="one-time-code"
              />
              <button
                type="submit"
                disabled={loading || code.length !== 6}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-primary py-3.5 text-sm font-semibold text-white uppercase transition-colors hover:bg-brand-primary-dark disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Verify and sign in
              </button>
              <div className="flex justify-between text-sm">
                <button type="button" onClick={resendCode} disabled={loading} className="font-medium text-brand-primary hover:underline">
                  Send a new code
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setChallenge("");
                    setError("");
                  }}
                  className="text-brand-muted hover:text-brand-ink"
                >
                  Use a different account
                </button>
              </div>
            </form>
          ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {error && (
              <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-950/40 dark:text-red-400">
                {error}
              </p>
            )}
            <AnimatePresence initial={false}>
              {mode === "register" && (
                <motion.div
                  key="name-field"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="overflow-hidden"
                >
                  <FormField
                    label="Full name"
                    id="name"
                    value={name}
                    onChange={setName}
                    placeholder="Jane Doe"
                    required
                    autoComplete="name"
                  />
                </motion.div>
              )}
            </AnimatePresence>
            <FormField
              label="Email"
              id="email"
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="you@example.com"
              required
              autoComplete="email"
            />
            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium text-brand-ink dark:text-slate-100"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  autoComplete="current-password"
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 pr-10 text-sm text-brand-ink outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 dark:border-[#4d372f] dark:bg-[#2c1f1b] dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted hover:text-brand-ink dark:hover:text-slate-100"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-brand-muted">
                <input
                  type="checkbox"
                  className="rounded border-slate-300 text-brand-primary focus:ring-brand-primary dark:border-[#4d372f]"
                />
                Remember me
              </label>
              <button
                type="button"
                className="font-medium text-brand-primary hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-primary py-3.5 text-sm font-semibold text-white uppercase transition-colors hover:bg-brand-primary-dark disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === "signin" ? "Sign In" : "Create account"}
            </button>
          </form>
          )}

          <p className="mt-6 text-center text-sm text-brand-muted">
            {mode === "signin" ? (
              <>
                Don&apos;t have an account?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setMode("register");
                  }}
                  className="font-semibold text-brand-primary hover:underline"
                >
                  Create one
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setMode("signin");
                  }}
                  className="font-semibold text-brand-primary hover:underline"
                >
                  Sign in
                </button>
              </>
            )}
          </p>

          <p className="mt-8 text-center text-xs text-brand-muted">
            <Link href="/" className="hover:text-brand-primary">
              ← Back to store
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-brand-primary" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
