import { useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowRight,
  BrainCircuit,
  Loader2,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";
import api from "../api/client";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const successMessage =
    location.state?.message || "";

  async function handleLogin(event: FormEvent) {
    event.preventDefault();

    setError("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);

    try {
      const formData = new URLSearchParams();

      formData.append(
        "username",
        email.trim(),
      );

      formData.append(
        "password",
        password,
      );

      const response = await api.post(
        "/auth/login",
        formData,
        {
          headers: {
            "Content-Type":
              "application/x-www-form-urlencoded",
          },
        },
      );

      const accessToken =
        response.data?.access_token;

      if (!accessToken) {
        throw new Error(
          "Login succeeded but no authentication token was returned.",
        );
      }

      localStorage.setItem(
        "career_agent_token",
        accessToken,
      );

      navigate("/dashboard", {
        replace: true,
      });
    } catch (err: any) {
      const detail =
        err?.response?.data?.detail;

      if (Array.isArray(detail)) {
        setError(
          detail
            .map(
              (item: any) =>
                item.msg,
            )
            .join(", "),
        );
      } else if (
        typeof detail === "string"
      ) {
        setError(
          "The email or password is incorrect.",
        );
      } else {
        setError(
          "Unable to sign in right now. Please try again.",
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen overflow-hidden bg-[#050507] text-white">

      {/* Background */}

      <div className="pointer-events-none absolute inset-0 overflow-hidden">

        <div className="absolute left-[-10%] top-[-10%] h-[550px] w-[550px] rounded-full bg-indigo-600/10 blur-[150px]" />

        <div className="absolute bottom-[-10%] right-[-5%] h-[500px] w-[500px] rounded-full bg-violet-600/10 blur-[150px]" />

      </div>

      {/* Left panel */}

      <section className="relative hidden w-[48%] flex-col justify-between border-r border-white/5 p-12 lg:flex">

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

        <div className="max-w-xl">

          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-4 py-2 text-sm text-indigo-300">

            <BrainCircuit size={15} />

            AI Career Intelligence

          </div>

          <h1 className="text-5xl font-bold leading-tight">

            Your career intelligence,

            <span className="block bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
              all in one workspace.
            </span>

          </h1>

          <p className="mt-6 max-w-lg text-lg leading-8 text-zinc-500">

            Analyze opportunities, understand your
            strengths, identify skill gaps and build
            stronger job applications from one
            personalized workspace.

          </p>

          <div className="mt-10 space-y-4">

            {[
              "Resume intelligence",
              "ATS compatibility analysis",
              "Role fit & skill gap detection",
              "Job-specific resume optimization",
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

        <p className="text-xs text-zinc-700">
          Your career workspace is private to your account.
        </p>

      </section>

      {/* Login */}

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

          <div className="mb-8">

            <h2 className="text-3xl font-bold tracking-tight">
              Welcome back
            </h2>

            <p className="mt-3 text-sm leading-6 text-zinc-500">
              Sign in to continue to your career workspace.
            </p>

          </div>

          <form
            onSubmit={handleLogin}
            className="rounded-3xl border border-white/10 bg-white/[0.035] p-7 shadow-2xl backdrop-blur-xl"
          >

            {/* Success message */}

            {successMessage && (

              <div className="mb-5 flex gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm leading-5 text-emerald-300">

                <CheckCircle2
                  size={18}
                  className="mt-0.5 shrink-0"
                />

                <span>
                  {successMessage}
                </span>

              </div>

            )}

            {/* Error */}

            {error && (

              <div className="mb-5 rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm leading-5 text-red-300">

                {error}

              </div>

            )}

            {/* Email */}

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

            {/* Password */}

            <label className="mt-5 block text-sm font-medium text-zinc-400">
              Password
            </label>

            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError("");
              }}
              placeholder="Enter your password"
              className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-700 focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/10"
            />

            {/* Security */}

            <div className="mt-5 flex gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3.5">

              <ShieldCheck
                size={18}
                className="mt-0.5 shrink-0 text-indigo-400"
              />

              <p className="text-xs leading-5 text-zinc-500">
                Your session is protected by Career Agent's
                authentication system.
              </p>

            </div>

            {/* Submit */}

            <button
              type="submit"
              disabled={
                loading ||
                !email.trim() ||
                !password
              }
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 px-5 py-3.5 text-sm font-semibold transition hover:bg-indigo-400 hover:shadow-xl hover:shadow-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-indigo-500 disabled:hover:shadow-none"
            >

              {loading ? (

                <>
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />

                  Signing in...
                </>

              ) : (

                <>
                  Sign in
                  <ArrowRight size={17} />
                </>

              )}

            </button>

            {/* Register */}

            <p className="mt-6 text-center text-sm text-zinc-500">

              Don't have an account?{" "}

              <Link
                to="/register"
                className="font-medium text-indigo-400 transition hover:text-indigo-300"
              >
                Create account
              </Link>

            </p>

          </form>

        </div>

      </section>

    </main>
  );
}

export default Login;