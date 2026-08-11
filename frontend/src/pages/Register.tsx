import { useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/client";

function Register() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const passwordValid = password.length >= 8;

  const passwordsMatch =
    confirmPassword.length > 0 &&
    password === confirmPassword;

  const formValid =
    email.trim().length > 0 &&
    passwordValid &&
    passwordsMatch;

  async function handleRegister(event: FormEvent) {
    event.preventDefault();

    setError("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (password.length < 8) {
      setError(
        "Password must contain at least 8 characters.",
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await api.post("/auth/register", {
        email: email.trim(),
        password,
      });

      navigate("/login", {
        replace: true,
        state: {
          message:
            "Account created successfully. Please sign in.",
        },
      });
    } catch (err: any) {
      const detail = err?.response?.data?.detail;

      if (Array.isArray(detail)) {
        setError(
          detail
            .map((item: any) => item.msg)
            .join(", "),
        );
      } else if (
        typeof detail === "string"
      ) {
        setError(detail);
      } else {
        setError(
          "We couldn't create your account. Please try again.",
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen overflow-hidden bg-[#050507] text-white">

      {/* =====================================================
          BACKGROUND
      ====================================================== */}

      <div className="pointer-events-none absolute inset-0 overflow-hidden">

        <div className="absolute left-[-10%] top-[-10%] h-[550px] w-[550px] rounded-full bg-indigo-600/10 blur-[150px]" />

        <div className="absolute bottom-[-10%] right-[-5%] h-[500px] w-[500px] rounded-full bg-violet-600/10 blur-[150px]" />

      </div>

      {/* =====================================================
          LEFT PRODUCT PANEL
      ====================================================== */}

      <section className="relative hidden w-[48%] flex-col justify-between border-r border-white/5 p-12 lg:flex">

        {/* Logo */}

        <Link
          to="/"
          className="flex w-fit items-center gap-3"
        >

          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-400">

            <BrainCircuit size={22} />

          </div>

          <span className="text-lg font-bold">
            Career Agent
          </span>

        </Link>

        {/* Main content */}

        <div className="max-w-xl">

          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-4 py-2 text-sm text-indigo-300">

            <BrainCircuit size={15} />

            AI Career Intelligence

          </div>

          <h1 className="text-5xl font-bold leading-tight">

            Build a career profile that

            <span className="block bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">

              works for every opportunity.

            </span>

          </h1>

          <p className="mt-6 max-w-lg text-lg leading-8 text-zinc-500">

            Create your profile once. Career Agent uses your
            resume and professional information to understand
            your skills and help you prepare stronger,
            job-specific applications.

          </p>

          {/* Features */}

          <div className="mt-10 space-y-4">

            {[
              "Structured resume intelligence",
              "Job-specific ATS analysis",
              "Skill gap detection",
              "AI-powered resume optimization",
              "Personal career workspace",
            ].map((item) => (

              <div
                key={item}
                className="flex items-center gap-3 text-sm text-zinc-400"
              >

                <CheckCircle2
                  size={17}
                  className="text-emerald-400"
                />

                {item}

              </div>

            ))}

          </div>

        </div>

        {/* Footer */}

        <p className="text-xs text-zinc-700">

          Your career information stays associated with your
          personal account.

        </p>

      </section>

      {/* =====================================================
          REGISTER FORM
      ====================================================== */}

      <section className="relative flex flex-1 items-center justify-center px-6 py-12">

        <div className="w-full max-w-md">

          {/* Mobile logo */}

          <div className="mb-10 flex justify-center lg:hidden">

            <Link
              to="/"
              className="flex items-center gap-3"
            >

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">

                <BrainCircuit size={22} />

              </div>

              <span className="text-lg font-bold">
                Career Agent
              </span>

            </Link>

          </div>

          {/* Heading */}

          <div className="mb-8">

            <h2 className="text-3xl font-bold tracking-tight">
              Create your account
            </h2>

            <p className="mt-3 text-sm leading-6 text-zinc-500">

              Start building your personalized career
              workspace.

            </p>

          </div>

          {/* Form */}

          <form
            onSubmit={handleRegister}
            className="rounded-3xl border border-white/10 bg-white/[0.035] p-7 shadow-2xl backdrop-blur-xl"
          >

            {/* Error */}

            {error && (

              <div className="mb-5 rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm leading-5 text-red-300">

                {error}

              </div>

            )}

            {/* =================================================
                EMAIL
            ================================================== */}

            <label className="text-sm font-medium text-zinc-400">

              Email address

            </label>

            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError("");
              }}
              placeholder="you@example.com"
              className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-700 focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/10"
            />

            {/* =================================================
                PASSWORD
            ================================================== */}

            <label className="mt-5 block text-sm font-medium text-zinc-400">

              Password

            </label>

            <input
              type="password"
              required
              autoComplete="new-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError("");
              }}
              placeholder="Create a password"
              className={`mt-2 w-full rounded-xl border bg-black/20 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-700 focus:ring-2 ${
                password.length === 0
                  ? "border-white/10 focus:border-indigo-400/50 focus:ring-indigo-400/10"
                  : passwordValid
                    ? "border-emerald-400/30 focus:border-emerald-400/50 focus:ring-emerald-400/10"
                    : "border-red-400/30 focus:border-red-400/50 focus:ring-red-400/10"
              }`}
            />

            {/* Password requirement */}

            <div className="mt-2 flex items-center gap-2 text-xs">

              <span
                className={
                  passwordValid
                    ? "text-emerald-400"
                    : "text-zinc-600"
                }
              >
                {passwordValid ? "✓" : "○"}
              </span>

              <span
                className={
                  passwordValid
                    ? "text-emerald-400"
                    : "text-zinc-500"
                }
              >
                At least 8 characters
              </span>

            </div>

            {/* =================================================
                CONFIRM PASSWORD
            ================================================== */}

            <label className="mt-5 block text-sm font-medium text-zinc-400">

              Confirm password

            </label>

            <input
              type="password"
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                setError("");
              }}
              placeholder="Confirm your password"
              className={`mt-2 w-full rounded-xl border bg-black/20 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-700 focus:ring-2 ${
                confirmPassword.length === 0
                  ? "border-white/10 focus:border-indigo-400/50 focus:ring-indigo-400/10"
                  : passwordsMatch
                    ? "border-emerald-400/30 focus:border-emerald-400/50 focus:ring-emerald-400/10"
                    : "border-red-400/30 focus:border-red-400/50 focus:ring-red-400/10"
              }`}
            />

            {/* Match status */}

            {confirmPassword.length > 0 && (

              <div className="mt-2 flex items-center gap-2 text-xs">

                <span
                  className={
                    passwordsMatch
                      ? "text-emerald-400"
                      : "text-red-400"
                  }
                >
                  {passwordsMatch ? "✓" : "!"}
                </span>

                <span
                  className={
                    passwordsMatch
                      ? "text-emerald-400"
                      : "text-red-400"
                  }
                >
                  {passwordsMatch
                    ? "Passwords match"
                    : "Passwords do not match"}
                </span>

              </div>

            )}

            {/* =================================================
                SECURITY INFORMATION
            ================================================== */}

            <div className="mt-5 flex gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3.5">

              <ShieldCheck
                size={18}
                className="mt-0.5 shrink-0 text-indigo-400"
              />

              <p className="text-xs leading-5 text-zinc-500">

                Your account is protected by Career Agent's
                secure authentication system.

              </p>

            </div>

            {/* =================================================
                SUBMIT
            ================================================== */}

            <button
              type="submit"
              disabled={
                loading || !formValid
              }
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 px-5 py-3.5 text-sm font-semibold transition hover:bg-indigo-400 hover:shadow-xl hover:shadow-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-indigo-500 disabled:hover:shadow-none"
            >

              {loading ? (

                <>
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />

                  Creating account...

                </>

              ) : (

                <>
                  Create account

                  <ArrowRight size={17} />

                </>

              )}

            </button>

            {/* Login link */}

            <p className="mt-6 text-center text-sm text-zinc-500">

              Already have an account?{" "}

              <Link
                to="/login"
                className="font-medium text-indigo-400 transition hover:text-indigo-300"
              >
                Sign in
              </Link>

            </p>

          </form>

        </div>

      </section>

    </main>
  );
}

export default Register;