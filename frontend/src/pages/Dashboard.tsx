import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import RecommendedNextAction from "../components/RecommendedNextAction";
import {
  ArrowRight,
  BarChart3,
  BriefcaseBusiness,
  CheckCircle2,
  ChevronRight,
  FileText,
  Loader2,
  Plus,
  Sparkles,
  Target,
  UserRound,
} from "lucide-react";

import api from "../api/client";

type Job = {
  id: string;
  title?: string;
  company?: string;
  source_url?: string;
  created_at?: string;
  updated_at?: string;
  job_description?: string;
};

type User = {
  id?: string;
  email?: string;
  full_name?: string;
  name?: string;
};

type Profile = {
  full_name?: string;
  target_role?: string;
};

type Analysis = {
  job_id?: string;
  role_fit?: number;
  role_fit_score?: number;
  original_ats_score?: number;
  optimized_ats_score?: number;
  improvement?: number;
};

type JobWithAnalysis = Job & {
  analysis?: Analysis | null;
};

function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] =
    useState<User | null>(null);

  const [profile, setProfile] =
    useState<Profile | null>(null);

  const [jobs, setJobs] =
    useState<JobWithAnalysis[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const token =
    localStorage.getItem("career_agent_token") ||
    localStorage.getItem("token");

  // ============================================================
  // LOAD DASHBOARD
  // ============================================================

  useEffect(() => {
    if (!token) {
      navigate("/login", {
        replace: true,
      });

      return;
    }

    loadDashboard();
  }, [token, navigate]);

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      // --------------------------------------------------------
      // AUTHENTICATED USER
      // --------------------------------------------------------

      const userResponse =
        await api.get("/users/me");

      setUser(userResponse.data);

      // --------------------------------------------------------
      // CAREER PROFILE
      // --------------------------------------------------------

      try {
        const profileResponse =
          await api.get("/profile/me");

        setProfile(
          profileResponse.data,
        );
      } catch (profileError: any) {
        if (
          profileError?.response?.status !==
          404
        ) {
          console.error(
            "Profile loading error:",
            profileError,
          );
        }

        setProfile(null);
      }

      // --------------------------------------------------------
      // USER JOBS
      // --------------------------------------------------------

      const jobsResponse =
        await api.get("/jobs");

      const rawJobs =
        Array.isArray(jobsResponse.data)
          ? jobsResponse.data
          : Array.isArray(
                jobsResponse.data?.items,
              )
            ? jobsResponse.data.items
            : [];

      // --------------------------------------------------------
      // GET ATS DATA FOR JOBS
      // --------------------------------------------------------

      const enrichedJobs =
        await Promise.all(
          rawJobs.map(
            async (job: Job) => {
              try {
                const response =
                  await api.post(
                    `/resume/ats-score/${job.id}`,
                  );

                return {
                  ...job,
                  analysis:
                    response.data,
                };
              } catch {
                return {
                  ...job,
                  analysis: null,
                };
              }
            },
          ),
        );

      setJobs(enrichedJobs);
    } catch (err: any) {
      console.error(
        "Dashboard loading error:",
        err,
      );

      if (
        err?.response?.status === 401
      ) {
        localStorage.removeItem(
          "career_agent_token",
        );

        localStorage.removeItem(
          "token",
        );

        navigate("/login", {
          replace: true,
        });

        return;
      }

      setError(
        "We couldn't load your career workspace right now.",
      );
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // DISPLAY NAME
  // ============================================================

  const displayName =
    useMemo(() => {
      const name =
        profile?.full_name?.trim() ||
        user?.full_name?.trim() ||
        user?.name?.trim() ||
        "";

      return name || "there";
    }, [profile, user]);

  // ============================================================
  // ANALYZED JOBS
  // ============================================================

  const analyzedJobs =
    jobs.filter(
      (job) => job.analysis,
    );

  // ============================================================
  // AVERAGE ATS
  // ============================================================

  const averageAts =
    useMemo(() => {
      if (
        analyzedJobs.length === 0
      ) {
        return null;
      }

      const scores =
        analyzedJobs
          .map(
            (job) =>
              job.analysis
                ?.optimized_ats_score ??
              job.analysis
                ?.original_ats_score,
          )
          .filter(
            (
              score,
            ): score is number =>
              typeof score ===
              "number",
          );

      if (
        scores.length === 0
      ) {
        return null;
      }

      return Math.round(
        scores.reduce(
          (sum, score) =>
            sum + score,
          0,
        ) / scores.length,
      );
    }, [analyzedJobs]);

  // ============================================================
  // BEST ROLE FIT
  // ============================================================

  const bestFit =
    useMemo(() => {
      const fits =
        analyzedJobs
          .map(
            (job) =>
              job.analysis
                ?.role_fit ??
              job.analysis
                ?.role_fit_score,
          )
          .filter(
            (
              score,
            ): score is number =>
              typeof score ===
              "number",
          );

      if (
        fits.length === 0
      ) {
        return null;
      }

      return Math.round(
        Math.max(...fits),
      );
    }, [analyzedJobs]);

  // ============================================================
  // DATE
  // ============================================================

  const formatDate = (
    date?: string,
  ) => {
    if (!date) {
      return "";
    }

    const parsed =
      new Date(date);

    if (
      Number.isNaN(
        parsed.getTime(),
      )
    ) {
      return "";
    }

    return parsed.toLocaleDateString(
      undefined,
      {
        month: "short",
        day: "numeric",
        year: "numeric",
      },
    );
  };

  // ============================================================
  // ATS SCORE
  // ============================================================

  const getAtsScore = (
    job: JobWithAnalysis,
  ) => {
    return (
      job.analysis
        ?.optimized_ats_score ??
      job.analysis
        ?.original_ats_score ??
      null
    );
  };

  // ============================================================
  // ROLE FIT
  // ============================================================

  const getRoleFit = (
    job: JobWithAnalysis,
  ) => {
    return (
      job.analysis
        ?.role_fit ??
      job.analysis
        ?.role_fit_score ??
      null
    );
  };

  if (!token) {
    return null;
  }

  return (
    <main className="min-h-screen bg-[#050507] text-white">

      {/* ======================================================
          BACKGROUND
         ====================================================== */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">

        <div className="absolute left-[-10%] top-[-10%] h-[450px] w-[450px] rounded-full bg-indigo-600/[0.07] blur-[140px]" />

        <div className="absolute right-[-10%] top-[25%] h-[400px] w-[400px] rounded-full bg-violet-600/[0.05] blur-[140px]" />

      </div>

      <div className="relative mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 lg:px-10">

        {/* ====================================================
            HEADER
           ==================================================== */}

        <section className="mb-8">

          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">

            <div>

              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/[0.08] px-3 py-1.5 text-xs font-medium text-indigo-300">

                <Sparkles size={13} />

                AI Career Intelligence

              </div>

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">

                Welcome back,{" "}

                {displayName}.

              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-500 sm:text-base">

                Your career workspace is ready.
                Analyze your next opportunity
                and build a stronger application.

              </p>

            </div>

            <button
              type="button"
              onClick={() =>
                navigate(
                  "/jobs/analyze",
                )
              }
              className="inline-flex w-fit items-center justify-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/10 transition hover:bg-indigo-400"
            >

              <Plus size={17} />

              Analyze a job

            </button>

          </div>

        </section>

        {/* ====================================================
            ERROR
           ==================================================== */}

        {error && (

          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-red-400/15 bg-red-400/[0.05] px-5 py-4 text-sm text-red-300">

            <span>
              {error}
            </span>

            <button
              type="button"
              onClick={
                loadDashboard
              }
              className="ml-auto rounded-lg border border-red-400/20 px-3 py-1.5 text-xs hover:bg-red-400/10"
            >
              Retry
            </button>

          </div>

        )}

        {/* ====================================================
            STATS
           ==================================================== */}

        <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <StatCard
            icon={
              <BriefcaseBusiness
                size={20}
              />
            }
            label="Jobs analyzed"
            value={
              loading
                ? "..."
                : String(
                    analyzedJobs.length,
                  )
            }
            description="Career opportunities"
          />

          <StatCard
            icon={
              <BarChart3
                size={20}
              />
            }
            label="Average ATS"
            value={
              loading
                ? "..."
                : averageAts !== null
                  ? `${averageAts}/100`
                  : "—"
            }
            description="Across analyzed jobs"
          />

          <StatCard
            icon={
              <Target
                size={20}
              />
            }
            label="Best role fit"
            value={
              loading
                ? "..."
                : bestFit !== null
                  ? `${bestFit}%`
                  : "—"
            }
            description="Highest opportunity match"
          />

          <StatCard
            icon={
              <FileText
                size={20}
              />
            }
            label="Resume"
            value={
              loading
                ? "..."
                : "Ready"
            }
            description="Current career profile"
          />

        </section>

        {/* ====================================================
            RECOMMENDED NEXT ACTION
            IMPORTANT:
            This is OUTSIDE the main two-column grid.
           ==================================================== */}

        <div className="mb-8">

          <RecommendedNextAction
            hasProfile={Boolean(
              profile?.full_name,
            )}
            hasResume={true}
            analyzedJobs={
              analyzedJobs.length
            }
          />

        </div>

        {/* ====================================================
            MAIN GRID
            Recent opportunities + Career workspace
           ==================================================== */}

        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">

          {/* ==================================================
              RECENT OPPORTUNITIES
             ================================================== */}

          <section className="rounded-3xl border border-white/10 bg-white/[0.025]">

            <div className="flex items-center justify-between border-b border-white/10 px-5 py-5 sm:px-6">

              <div>

                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-600">
                  Your activity
                </p>

                <h2 className="mt-1 text-lg font-semibold">
                  Recent opportunities
                </h2>

              </div>

              <Link
                to="/jobs/analyze"
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-300 hover:text-indigo-200"
              >

                New analysis

                <ArrowRight
                  size={14}
                />

              </Link>

            </div>

            {loading ? (

              <div className="flex min-h-[280px] items-center justify-center">

                <div className="flex items-center gap-3 text-sm text-zinc-500">

                  <Loader2
                    size={18}
                    className="animate-spin"
                  />

                  Loading your opportunities...

                </div>

              </div>

            ) : jobs.length === 0 ? (

              <EmptyJobs />

            ) : (

              <div className="divide-y divide-white/10">

                {jobs
                  .slice(0, 6)
                  .map(
                    (job) => {

                      const ats =
                        getAtsScore(
                          job,
                        );

                      const fit =
                        getRoleFit(
                          job,
                        );

                      return (

                        <div
                          key={job.id}
                          className="group px-5 py-5 transition hover:bg-white/[0.025] sm:px-6"
                        >

                          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

                            <div className="min-w-0">

                              <div className="flex items-center gap-2">

                                <h3 className="truncate text-sm font-semibold text-zinc-100">

                                  {job.title ||
                                    "Untitled opportunity"}

                                </h3>

                                {job.analysis && (

                                  <CheckCircle2
                                    size={15}
                                    className="shrink-0 text-emerald-400"
                                  />

                                )}

                              </div>

                              <p className="mt-1 text-xs text-zinc-600">

                                {job.company ||
                                  "Company not specified"}

                                {formatDate(
                                  job.created_at ||
                                    job.updated_at,
                                ) && (
                                  <>
                                    {" · "}
                                    {formatDate(
                                      job.created_at ||
                                        job.updated_at,
                                    )}
                                  </>
                                )}

                              </p>

                            </div>

                            <div className="flex items-center gap-3">

                              {fit !== null && (

                                <Score
                                  label="Fit"
                                  value={`${Math.round(
                                    fit,
                                  )}%`}
                                />

                              )}

                              {ats !== null && (

                                <Score
                                  label="ATS"
                                  value={`${Math.round(
                                    ats,
                                  )}`}
                                />

                              )}

                              <Link
                                to="/jobs/analyze"
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-zinc-600 transition hover:border-indigo-400/20 hover:bg-indigo-400/[0.06] hover:text-indigo-300"
                                title="Analyze another opportunity"
                              >

                                <ChevronRight
                                  size={17}
                                />

                              </Link>

                            </div>

                          </div>

                        </div>

                      );
                    },
                  )}

              </div>

            )}

          </section>

          {/* ==================================================
              CAREER WORKSPACE
             ================================================== */}

          <aside className="space-y-4">

            <div className="rounded-3xl border border-white/10 bg-white/[0.025] p-6">

              <h2 className="text-sm font-semibold">
                Career workspace
              </h2>

              <div className="mt-4 space-y-2">

                <WorkspaceLink
                  icon={
                    <FileText
                      size={17}
                    />
                  }
                  title="Manage resume"
                  description="Upload or review your resume"
                  to="/resume"
                />

                <WorkspaceLink
                  icon={
                    <UserRound
                      size={17}
                    />
                  }
                  title="Your profile"
                  description="Keep your career information updated"
                  to="/profile"
                />

              </div>

            </div>

          </aside>

        </div>

        {/* ====================================================
            WORKFLOW
           ==================================================== */}

        <section className="mt-8">

          <div className="mb-5">

            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-600">
              Workflow
            </p>

            <h2 className="mt-1 text-lg font-semibold">
              From opportunity to application
            </h2>

          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">

            {[
              [
                "01",
                "Add opportunity",
                "Paste the job description.",
              ],
              [
                "02",
                "Analyze fit",
                "Understand your strengths and gaps.",
              ],
              [
                "03",
                "Optimize",
                "Tailor your real experience.",
              ],
              [
                "04",
                "Apply",
                "Download your application.",
              ],
            ].map(
              ([
                number,
                title,
                description,
              ]) => (

                <div
                  key={number}
                  className="rounded-2xl border border-white/10 bg-white/[0.02] p-5"
                >

                  <span className="text-xs font-semibold text-indigo-300">
                    {number}
                  </span>

                  <h3 className="mt-4 text-sm font-semibold">
                    {title}
                  </h3>

                  <p className="mt-2 text-xs leading-5 text-zinc-600">
                    {description}
                  </p>

                </div>

              ),
            )}

          </div>

        </section>

        <footer className="py-10 text-center text-xs text-zinc-700">
          Career Agent · AI Career Intelligence
        </footer>

      </div>

    </main>
  );
}

// ===============================================================
// STAT CARD
// ===============================================================

function StatCard({
  icon,
  label,
  value,
  description,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">

      <div className="flex items-center justify-between">

        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-indigo-300">
          {icon}
        </div>

      </div>

      <p className="mt-5 text-xs text-zinc-600">
        {label}
      </p>

      <p className="mt-1 text-2xl font-bold tracking-tight">
        {value}
      </p>

      <p className="mt-1 text-xs text-zinc-700">
        {description}
      </p>

    </div>
  );
}

// ===============================================================
// SCORE
// ===============================================================

function Score({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-[55px] rounded-lg border border-white/10 bg-white/[0.025] px-3 py-2 text-center">

      <p className="text-[10px] uppercase tracking-wider text-zinc-600">
        {label}
      </p>

      <p className="mt-0.5 text-sm font-bold text-indigo-300">
        {value}
      </p>

    </div>
  );
}

// ===============================================================
// EMPTY JOBS
// ===============================================================

function EmptyJobs() {
  return (
    <div className="flex min-h-[300px] flex-col items-center justify-center px-6 text-center">

      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-500/[0.08] text-indigo-300">

        <BriefcaseBusiness
          size={24}
        />

      </div>

      <h3 className="mt-5 text-base font-semibold">
        No opportunities yet
      </h3>

      <p className="mt-2 max-w-sm text-sm leading-6 text-zinc-600">
        Your analyzed jobs will appear here.
        Start by adding your first opportunity.
      </p>

      <Link
        to="/jobs/analyze"
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-400"
      >

        Analyze your first job

        <ArrowRight
          size={15}
        />

      </Link>

    </div>
  );
}

// ===============================================================
// WORKSPACE LINK
// ===============================================================

function WorkspaceLink({
  icon,
  title,
  description,
  to,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  to: string;
}) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-3 rounded-xl border border-transparent p-3 transition hover:border-white/10 hover:bg-white/[0.03]"
    >

      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] text-indigo-300">
        {icon}
      </div>

      <div className="min-w-0 flex-1">

        <p className="text-sm font-medium">
          {title}
        </p>

        <p className="mt-0.5 truncate text-xs text-zinc-600">
          {description}
        </p>

      </div>

      <ChevronRight
        size={16}
        className="text-zinc-700 transition group-hover:translate-x-0.5 group-hover:text-indigo-300"
      />

    </Link>
  );
}

export default Dashboard;