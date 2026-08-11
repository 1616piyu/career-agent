import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  BrainCircuit,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  Download,
  FileText,
  Link as LinkIcon,
  Loader2,
  RefreshCw,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000";

interface AnalysisResult {
  id?: string;
  user_id?: string;
  job_id: string;
  parsed_resume_id?: string;
  match_score: number;
  matched_skills: string[];
  missing_skills: string[];
  required_skills: string[];
  recommendations: string[];
  created_at?: string;
}

interface ATSResult {
  job_id: string;
  original_ats_score: number;
  optimized_ats_score: number | null;
  improvement: number | null;
  matched_skills_before: string[];
  matched_skills_after: string[];
  missing_skills_before: string[];
  missing_skills_after: string[];
  evidence_skills_before?: string[];
  evidence_skills_after?: string[];
  skill_evidence_before?: string[];
  skill_evidence_after?: string[];
  recommendations: string[];
}

interface OptimizedResume {
  professional_summary?: string;
  skills?: string[];

  experience?: Array<{
    role?: string;
    company?: string;
    duration?: string;
    description?: string[];
  }>;

  projects?: Array<{
    name?: string;
    details?: string;
    achievements?: string[];
  }>;

  education?: Array<{
    degree?: string;
    institution?: string;
    duration?: string;
    gpa?: string;
  }>;

  certifications?: string[];

  unsupported_job_skills?: string[];
  supported_job_skills?: string[];
}

interface OptimizationResult {
  message: string;
  optimized_resume_id: string;
  job_id: string;
  parsed_resume_id: string;
  optimized_resume: OptimizedResume;
  created_at?: string;
}

interface CoverLetterResult {
  id: string;
  job_id: string;
  user_id: string;
  company: string;
  job_title: string;
  cover_letter: string;
  created_at?: string;
}

function getScoreLabel(score: number) {
  if (score >= 90) return "Excellent match";
  if (score >= 75) return "Strong match";
  if (score >= 60) return "Good potential";
  if (score >= 40) return "Partial match";
  return "Needs improvement";
}

function getScoreWidth(score: number) {
  return `${Math.min(Math.max(score, 0), 100)}%`;
}

function JobAnalysis() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [jobDescription, setJobDescription] = useState("");

  const [jobId, setJobId] = useState<string | null>(null);

  const [analysis, setAnalysis] =
    useState<AnalysisResult | null>(null);

  const [atsResult, setAtsResult] =
    useState<ATSResult | null>(null);

  const [optimizationResult, setOptimizationResult] =
    useState<OptimizationResult | null>(null);

  const [coverLetter, setCoverLetter] =
    useState<CoverLetterResult | null>(null);

  const [generatingCoverLetter, setGeneratingCoverLetter] =
    useState(false);

  const [coverLetterError, setCoverLetterError] =
    useState("");

  const [loading, setLoading] = useState(false);
  const [loadingATS, setLoadingATS] = useState(false);
  const [optimizing, setOptimizing] = useState(false);

  const [error, setError] = useState("");
  const [optimizationError, setOptimizationError] =
    useState("");

  const getToken = () => {
    return localStorage.getItem("career_agent_token");
  };

  const apiRequest = async (
    url: string,
    options: RequestInit = {}
  ) => {
    const token = getToken();

    if (!token) {
      navigate("/login", { replace: true });
      throw new Error("Please login again.");
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        Accept: "application/json",
        ...(options.body
          ? {
              "Content-Type": "application/json",
            }
          : {}),
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
    });

    const data = await response
      .json()
      .catch(() => null);

    if (response.status === 401) {
      localStorage.removeItem("career_agent_token");
      navigate("/login", {
        replace: true,
        state: {
          message:
            "Your session has expired. Please sign in again.",
        },
      });

      throw new Error(
        "Your session has expired. Please sign in again."
      );
    }

    if (!response.ok) {
      throw new Error(
        data?.detail ||
          data?.message ||
          `Request failed with status ${response.status}`
      );
    }

    return data;
  };

  useEffect(() => {
    const token = getToken();

    if (!token) {
      navigate("/login", { replace: true });
    }
  }, [navigate]);

  const handleAnalyze = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setOptimizationError("");
    setAnalysis(null);
    setAtsResult(null);
    setOptimizationResult(null);
    setCoverLetter(null);
    setCoverLetterError("");
    setJobId(null);

    if (!title.trim()) {
      setError("Please enter a job title.");
      return;
    }

    if (!company.trim()) {
      setError("Please enter the company name.");
      return;
    }

    if (!jobDescription.trim()) {
      setError("Please paste the job description.");
      return;
    }

    try {
      setLoading(true);

      /*
       * STEP 1
       * Create job
       */
      const job = await apiRequest(
        `${API_BASE_URL}/jobs?title=${encodeURIComponent(
          title.trim()
        )}&company=${encodeURIComponent(
          company.trim()
        )}&job_description=${encodeURIComponent(
          jobDescription.trim()
        )}${
          sourceUrl.trim()
            ? `&source_url=${encodeURIComponent(
                sourceUrl.trim()
              )}`
            : ""
        }`,
        {
          method: "POST",
        }
      );

      const createdJobId = job.id;

      if (!createdJobId) {
        throw new Error(
          "The job was created but no job ID was returned."
        );
      }

      setJobId(createdJobId);

      /*
       * STEP 2
       * Analyze job
       */
      const analysisData = await apiRequest(
        `${API_BASE_URL}/jobs/${createdJobId}/analyze`,
        {
          method: "POST",
        }
      );

      setAnalysis(analysisData);

      /*
       * STEP 3
       * Calculate ATS
       */
      setLoadingATS(true);

      const atsData = await apiRequest(
        `${API_BASE_URL}/resume/ats-score/${createdJobId}`,
        {
          method: "POST",
        }
      );

      setAtsResult(atsData);

      window.setTimeout(() => {
        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      }, 100);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
      setLoadingATS(false);
    }
  };

  const optimizeResume = async () => {
    if (!jobId) {
      setOptimizationError(
        "Job ID is missing. Please analyze the opportunity first."
      );
      return;
    }

    try {
      setOptimizing(true);
      setOptimizationError("");

      /*
       * STEP 4
       * Optimize resume
       */
      const data = await apiRequest(
        `${API_BASE_URL}/resume/optimize/${jobId}`,
        {
          method: "POST",
        }
      );

      setOptimizationResult(data);

      /*
       * Recalculate ATS using the SAME job ID.
       */
      const updatedATS = await apiRequest(
        `${API_BASE_URL}/resume/ats-score/${jobId}`,
        {
          method: "POST",
        }
      );

      setAtsResult(updatedATS);

      window.setTimeout(() => {
        document
          .getElementById("optimized-result")
          ?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
      }, 100);
    } catch (err) {
      setOptimizationError(
        err instanceof Error
          ? err.message
          : "Resume optimization failed."
      );
    } finally {
      setOptimizing(false);
    }
  };

  /*
   * ---------------------------------------------------------
   * COVER LETTER
   * ---------------------------------------------------------
   */
  const generateCoverLetter = async () => {
    if (!jobId) {
      setCoverLetterError(
        "Job ID is missing. Please analyze the opportunity first."
      );
      return;
    }

    try {
      setGeneratingCoverLetter(true);
      setCoverLetterError("");

      const data = await apiRequest(
        `${API_BASE_URL}/jobs/${jobId}/cover-letter`,
        { method: "POST" }
      );

      setCoverLetter(data as CoverLetterResult);
    } catch (err) {
      setCoverLetterError(
        err instanceof Error
          ? err.message
          : "Cover letter generation failed."
      );
    } finally {
      setGeneratingCoverLetter(false);
    }
  };

  const copyCoverLetter = async () => {
    if (!coverLetter?.cover_letter) return;

    try {
      await navigator.clipboard.writeText(coverLetter.cover_letter);
      setCoverLetterError("");
    } catch {
      setCoverLetterError(
        "Unable to copy the cover letter. Please copy it manually."
      );
    }
  };

  const downloadCoverLetterPDF = async () => {
    if (!jobId) {
      setCoverLetterError("Job ID is missing.");
      return;
    }

    try {
      const token = getToken();

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/jobs/${jobId}/cover-letter/download-pdf`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        localStorage.removeItem("career_agent_token");
        navigate("/login", {
          replace: true,
          state: {
            message:
              "Your session has expired. Please sign in again.",
          },
        });
        return;
      }

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(
          data?.detail || "Unable to download cover letter PDF."
        );
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const anchor = document.createElement("a");

      anchor.href = url;
      anchor.download = "cover_letter.pdf";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      setCoverLetterError(
        err instanceof Error
          ? err.message
          : "Unable to download cover letter PDF."
      );
    }
  };

  const startNewAnalysis = () => {
    setTitle("");
    setCompany("");
    setSourceUrl("");
    setJobDescription("");

    setJobId(null);
    setAnalysis(null);
    setAtsResult(null);
    setOptimizationResult(null);
    setCoverLetter(null);
    setCoverLetterError("");

    setError("");
    setOptimizationError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const downloadOptimizedResume = async () => {
    if (!jobId) {
      setOptimizationError("Job ID is missing.");
      return;
    }

    try {
      const token = getToken();

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/resume/optimized/${jobId}/download`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        localStorage.removeItem("career_agent_token");
        navigate("/login", {
          replace: true,
          state: {
            message:
              "Your session has expired. Please sign in again.",
          },
        });
        return;
      }

      if (!response.ok) {
        const data = await response
          .json()
          .catch(() => null);

        throw new Error(
          data?.detail ||
            "Unable to download optimized resume."
        );
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "optimized_resume.txt";

      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      setOptimizationError(
        err instanceof Error
          ? err.message
          : "Unable to download resume."
      );
    }
  };

  const downloadOptimizedPDF = async () => {
    if (!jobId) {
      setOptimizationError("Job ID is missing.");
      return;
    }

    try {
      const token = getToken();

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/resume/optimized/${jobId}/download-pdf`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        localStorage.removeItem("career_agent_token");
        navigate("/login", {
          replace: true,
          state: {
            message:
              "Your session has expired. Please sign in again.",
          },
        });
        return;
      }

      if (!response.ok) {
        const data = await response
          .json()
          .catch(() => null);

        throw new Error(
          data?.detail || "Unable to download PDF."
        );
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "optimized_resume.pdf";

      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      setOptimizationError(
        err instanceof Error
          ? err.message
          : "Unable to download PDF."
      );
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#050507] text-white">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-[-15%] top-[-10%] h-[500px] w-[500px] rounded-full bg-indigo-600/10 blur-[140px]" />
        <div className="absolute right-[-10%] top-[20%] h-[450px] w-[450px] rounded-full bg-violet-600/10 blur-[140px]" />
        <div className="absolute bottom-[-15%] left-[30%] h-[400px] w-[400px] rounded-full bg-cyan-600/5 blur-[140px]" />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 lg:px-10 lg:py-12">
        {/* Top brand / navigation */}
        <header className="mb-10 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="group flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-400 transition group-hover:border-indigo-400/40 group-hover:bg-indigo-500/15">
              <BrainCircuit size={21} />
            </div>

            <div className="hidden text-left sm:block">
              <p className="text-sm font-semibold text-white">
                Career Agent
              </p>
              <p className="text-xs text-zinc-600">
                AI Career Intelligence
              </p>
            </div>
          </button>

          {analysis && (
            <button
              type="button"
              onClick={startNewAnalysis}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-4 py-2.5 text-sm font-medium text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
            >
              <RefreshCw size={15} />
              <span className="hidden sm:inline">
                New analysis
              </span>
            </button>
          )}
        </header>

        {/* Hero */}
        <section className="mb-10 max-w-3xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-3.5 py-2 text-xs font-medium text-indigo-300">
            <Sparkles size={14} />
            Career Intelligence
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Analyze your next{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
              opportunity.
            </span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-7 text-zinc-500 sm:text-lg">
            Understand your fit, identify skill gaps, calculate
            ATS compatibility, and create a job-specific resume
            based on your real experience.
          </p>
        </section>

        {/* ================================================== */}
        {/* NEW ANALYSIS FORM                                  */}
        {/* ================================================== */}

        {!analysis && (
          <>
            <section className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035] shadow-2xl backdrop-blur-xl">
              <div className="border-b border-white/5 px-6 py-6 sm:px-8">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
                    <Target size={21} />
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-400">
                      Add an opportunity
                    </p>

                    <h2 className="mt-1 text-xl font-semibold text-white">
                      Tell us about the role
                    </h2>

                    <p className="mt-1.5 text-sm text-zinc-500">
                      Add the job details below and Career Agent
                      will do the rest.
                    </p>
                  </div>
                </div>
              </div>

              <form
                onSubmit={handleAnalyze}
                className="p-6 sm:p-8"
              >
                <div className="grid gap-5 md:grid-cols-2">
                  {/* Job title */}
                  <div>
                    <label
                      htmlFor="title"
                      className="mb-2 block text-sm font-medium text-zinc-300"
                    >
                      Job title
                    </label>

                    <input
                      id="title"
                      type="text"
                      value={title}
                      onChange={(event) =>
                        setTitle(event.target.value)
                      }
                      placeholder="e.g. AI/ML Engineer"
                      className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-700 focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/10"
                    />
                  </div>

                  {/* Company */}
                  <div>
                    <label
                      htmlFor="company"
                      className="mb-2 block text-sm font-medium text-zinc-300"
                    >
                      Company
                    </label>

                    <input
                      id="company"
                      type="text"
                      value={company}
                      onChange={(event) =>
                        setCompany(event.target.value)
                      }
                      placeholder="e.g. ABC Technologies"
                      className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-700 focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/10"
                    />
                  </div>
                </div>

                {/* Job URL */}
                <div className="mt-5">
                  <label
                    htmlFor="sourceUrl"
                    className="mb-2 flex items-center gap-2 text-sm font-medium text-zinc-300"
                  >
                    Job URL
                    <span className="rounded-md bg-white/5 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-zinc-600">
                      Optional
                    </span>
                  </label>

                  <div className="relative">
                    <LinkIcon
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600"
                    />

                    <input
                      id="sourceUrl"
                      type="url"
                      value={sourceUrl}
                      onChange={(event) =>
                        setSourceUrl(event.target.value)
                      }
                      placeholder="https://company.com/jobs/..."
                      className="w-full rounded-xl border border-white/10 bg-black/20 py-3.5 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-zinc-700 focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/10"
                    />
                  </div>
                </div>

                {/* JD */}
                <div className="mt-5">
                  <div className="mb-2 flex items-center justify-between">
                    <label
                      htmlFor="jobDescription"
                      className="text-sm font-medium text-zinc-300"
                    >
                      Job description
                    </label>

                    <span className="text-xs text-zinc-600">
                      {jobDescription.length.toLocaleString()}{" "}
                      characters
                    </span>
                  </div>

                  <textarea
                    id="jobDescription"
                    value={jobDescription}
                    onChange={(event) =>
                      setJobDescription(event.target.value)
                    }
                    rows={15}
                    placeholder={`Paste the complete job description here...

Example:
We are looking for an AI/ML Engineer to join our team.

Requirements:
• Python
• Machine Learning
• Deep Learning
• PyTorch
• NLP
• Generative AI
• RAG
• FastAPI
• SQL
• Docker
• Git`}
                    className="w-full resize-y rounded-2xl border border-white/10 bg-black/20 px-4 py-4 text-sm leading-6 text-white outline-none transition placeholder:text-zinc-700 focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/10"
                  />

                  <div className="mt-2 flex items-center gap-2 text-xs text-zinc-600">
                    <FileText size={13} />
                    <span>
                      Longer, complete job descriptions produce
                      better analysis.
                    </span>
                  </div>
                </div>

                {/* Error */}
                {error && (
                  <div className="mt-5 flex gap-3 rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3.5">
                    <CircleAlert
                      size={18}
                      className="mt-0.5 shrink-0 text-red-400"
                    />

                    <div>
                      <p className="text-sm font-semibold text-red-300">
                        Something needs attention
                      </p>

                      <p className="mt-1 text-sm leading-5 text-red-300/80">
                        {error}
                      </p>
                    </div>
                  </div>
                )}

                {/* Analyze */}
                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="hidden text-xs text-zinc-600 sm:block">
                    Your existing resume will be used for the
                    comparison.
                  </p>

                  <button
                    type="submit"
                    disabled={loading}
                    className="group inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-500 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-400 hover:shadow-xl hover:shadow-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <Loader2
                          size={17}
                          className="animate-spin"
                        />
                        Analyzing opportunity...
                      </>
                    ) : (
                      <>
                        Analyze opportunity
                        <ArrowRight
                          size={17}
                          className="transition-transform group-hover:translate-x-0.5"
                        />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </section>

            {/* How it works */}
            <section className="mt-8 grid overflow-hidden rounded-3xl border border-white/10 bg-white/[0.025] sm:grid-cols-4">
              {[
                {
                  number: "01",
                  title: "Understand",
                  text: "Extract role requirements.",
                },
                {
                  number: "02",
                  title: "Compare",
                  text: "Measure your current fit.",
                },
                {
                  number: "03",
                  title: "Score",
                  text: "Calculate ATS compatibility.",
                },
                {
                  number: "04",
                  title: "Optimize",
                  text: "Tailor your real experience.",
                },
              ].map((step, index) => (
                <div
                  key={step.number}
                  className={`p-5 ${
                    index > 0
                      ? "border-t border-white/5 sm:border-l sm:border-t-0"
                      : ""
                  }`}
                >
                  <span className="text-xs font-bold text-indigo-400">
                    {step.number}
                  </span>

                  <h3 className="mt-3 text-sm font-semibold text-white">
                    {step.title}
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-zinc-600">
                    {step.text}
                  </p>
                </div>
              ))}
            </section>

            {/* Truth */}
            <div className="mt-5 flex gap-3 rounded-2xl border border-indigo-400/10 bg-indigo-400/[0.04] p-5">
              <ShieldIcon />

              <div>
                <p className="text-sm font-semibold text-zinc-300">
                  Built for truthful optimization
                </p>

                <p className="mt-1 text-xs leading-5 text-zinc-600">
                  Career Agent improves how your real
                  experience is presented. It should never invent
                  skills, qualifications, or experience.
                </p>
              </div>
            </div>
          </>
        )}

        {/* ================================================== */}
        {/* ANALYSIS RESULTS                                   */}
        {/* ================================================== */}

        {analysis && (
          <div className="space-y-6">
            {/* Opportunity header */}
            <section className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035] shadow-2xl backdrop-blur-xl">
              <div className="p-6 sm:p-8">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-medium text-emerald-300">
                      <CheckCircle2 size={14} />
                      Analysis complete
                    </div>

                    <h2 className="text-2xl font-bold text-white sm:text-3xl">
                      {title}
                    </h2>

                    <p className="mt-2 text-sm text-zinc-500">
                      {company}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-black/20 px-5 py-4 lg:min-w-[190px]">
                    <p className="text-xs uppercase tracking-[0.15em] text-zinc-600">
                      Job opportunity
                    </p>

                    <p className="mt-2 truncate text-xs text-zinc-500">
                      ID: {jobId}
                    </p>
                  </div>
                </div>
              </div>

              {/* Score overview */}
              <div className="grid border-t border-white/5 sm:grid-cols-3">
                <ScoreCard
                  icon={<Target size={18} />}
                  label="Role fit"
                  value={`${analysis.match_score}%`}
                  description={getScoreLabel(
                    analysis.match_score
                  )}
                  accent="indigo"
                />

                <ScoreCard
                  icon={<BarChart3 size={18} />}
                  label="Original ATS"
                  value={
                    atsResult
                      ? `${atsResult.original_ats_score}/100`
                      : loadingATS
                      ? "..."
                      : "—"
                  }
                  description="Before optimization"
                  accent="violet"
                />

                <ScoreCard
                  icon={<TrendingUp size={18} />}
                  label="Optimized ATS"
                  value={
                    atsResult?.optimized_ats_score !==
                      null &&
                    atsResult?.optimized_ats_score !==
                      undefined
                      ? `${atsResult.optimized_ats_score}/100`
                      : "Ready"
                  }
                  description={
                    atsResult?.improvement !== null &&
                    atsResult?.improvement !== undefined
                      ? `+${
                          atsResult.improvement
                        } point${
                          Math.abs(
                            atsResult.improvement
                          ) === 1
                            ? ""
                            : "s"
                        }`
                      : "Optimize your resume"
                  }
                  accent="cyan"
                />
              </div>
            </section>

            {/* Role fit progress */}
            <section className="rounded-3xl border border-white/10 bg-white/[0.025] p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.15em] text-indigo-400">
                    Compatibility
                  </p>

                  <h3 className="mt-1 text-lg font-semibold text-white">
                    How well your profile fits
                  </h3>
                </div>

                <span className="text-2xl font-bold text-white">
                  {analysis.match_score}%
                </span>
              </div>

              <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400 transition-all duration-1000"
                  style={{
                    width: getScoreWidth(
                      analysis.match_score
                    ),
                  }}
                />
              </div>

              <p className="mt-3 text-sm text-zinc-600">
                {getScoreLabel(analysis.match_score)} based on
                the requirements detected in this opportunity.
              </p>
            </section>

            {/* Skills */}
            <div className="grid gap-6 lg:grid-cols-2">
              <SkillCard
                type="matched"
                title="Your strengths"
                subtitle="Skills detected in your resume"
                skills={analysis.matched_skills}
              />

              <SkillCard
                type="missing"
                title="Skills to improve"
                subtitle="Requirements not strongly evidenced"
                skills={analysis.missing_skills}
              />
            </div>

            {/* Recommendations */}
            <section className="rounded-3xl border border-white/10 bg-white/[0.025] p-6 sm:p-8">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                  <Sparkles size={19} />
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.15em] text-violet-400">
                    Career recommendations
                  </p>

                  <h3 className="mt-1 text-xl font-semibold text-white">
                    What you should improve
                  </h3>
                </div>
              </div>

              {analysis.recommendations.length > 0 ? (
                <div className="mt-6 space-y-3">
                  {analysis.recommendations.map(
                    (recommendation, index) => (
                      <div
                        key={`${recommendation}-${index}`}
                        className="flex gap-4 rounded-2xl border border-white/5 bg-black/15 p-4 transition hover:border-white/10 hover:bg-white/[0.025]"
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-xs font-bold text-indigo-400">
                          {index + 1}
                        </span>

                        <p className="text-sm leading-6 text-zinc-400">
                          {recommendation}
                        </p>
                      </div>
                    )
                  )}
                </div>
              ) : (
                <p className="mt-6 text-sm text-zinc-500">
                  No additional recommendations were generated.
                </p>
              )}
            </section>

            {/* ATS comparison */}
            {atsResult && (
              <section className="rounded-3xl border border-white/10 bg-white/[0.025] p-6 sm:p-8">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.15em] text-cyan-400">
                    ATS compatibility
                  </p>

                  <h3 className="mt-1 text-xl font-semibold text-white">
                    Your resume compatibility
                  </h3>

                  <p className="mt-2 text-sm text-zinc-600">
                    Compare your original resume with the
                    job-specific version.
                  </p>
                </div>

                <div className="mt-7 grid items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
                  <div className="rounded-2xl border border-white/5 bg-black/20 p-6 text-center">
                    <p className="text-xs uppercase tracking-[0.15em] text-zinc-600">
                      Before
                    </p>

                    <p className="mt-3 text-4xl font-bold text-white">
                      {atsResult.original_ats_score}
                    </p>

                    <p className="mt-1 text-xs text-zinc-600">
                      out of 100
                    </p>

                    <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/5">
                      <div
                        className="h-full rounded-full bg-zinc-500"
                        style={{
                          width: getScoreWidth(
                            atsResult.original_ats_score
                          ),
                        }}
                      />
                    </div>

                    <p className="mt-4 text-xs text-zinc-600">
                      Original resume
                    </p>
                  </div>

                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.035] text-zinc-500">
                    <ArrowRight size={18} />
                  </div>

                  <div className="rounded-2xl border border-indigo-400/20 bg-indigo-400/[0.04] p-6 text-center">
                    <p className="text-xs uppercase tracking-[0.15em] text-indigo-400">
                      After
                    </p>

                    <p className="mt-3 text-4xl font-bold text-white">
                      {atsResult.optimized_ats_score !==
                        null &&
                      atsResult.optimized_ats_score !==
                        undefined
                        ? atsResult.optimized_ats_score
                        : "—"}
                    </p>

                    <p className="mt-1 text-xs text-zinc-600">
                      out of 100
                    </p>

                    {atsResult.optimized_ats_score !==
                      null &&
                      atsResult.optimized_ats_score !==
                        undefined && (
                        <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/5">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
                            style={{
                              width: getScoreWidth(
                                atsResult.optimized_ats_score
                              ),
                            }}
                          />
                        </div>
                      )}

                    <p className="mt-4 text-xs font-medium text-indigo-300">
                      {atsResult.improvement !== null &&
                      atsResult.improvement !== undefined
                        ? `${
                            atsResult.improvement >= 0
                              ? "+"
                              : ""
                          }${
                            atsResult.improvement
                          } points`
                        : "Optimization ready"}
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* Truthful optimization */}
            <section
              id="optimized-result"
              className="overflow-hidden rounded-3xl border border-indigo-400/15 bg-gradient-to-br from-indigo-500/[0.07] via-white/[0.025] to-cyan-500/[0.04]"
            >
              <div className="p-6 sm:p-8">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-400">
                      <Sparkles size={22} />
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.15em] text-indigo-400">
                        Resume intelligence
                      </p>

                      <h3 className="mt-1 text-xl font-semibold text-white sm:text-2xl">
                        Make your resume specific to this
                        opportunity.
                      </h3>

                      <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-500">
                        Career Agent will tailor your existing
                        resume around the job requirements while
                        preserving your actual experience.
                      </p>
                    </div>
                  </div>

                  {!optimizationResult && (
                    <button
                      type="button"
                      onClick={optimizeResume}
                      disabled={optimizing || !jobId}
                      className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-500 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-400 hover:shadow-xl hover:shadow-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {optimizing ? (
                        <>
                          <Loader2
                            size={17}
                            className="animate-spin"
                          />
                          Optimizing...
                        </>
                      ) : (
                        <>
                          Optimize resume
                          <ChevronRight
                            size={17}
                            className="transition-transform group-hover:translate-x-0.5"
                          />
                        </>
                      )}
                    </button>
                  )}
                </div>

                {optimizationError && (
                  <div className="mt-6 flex gap-3 rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3.5">
                    <CircleAlert
                      size={18}
                      className="mt-0.5 shrink-0 text-red-400"
                    />

                    <div>
                      <p className="text-sm font-semibold text-red-300">
                        Something needs attention
                      </p>

                      <p className="mt-1 text-sm leading-5 text-red-300/80">
                        {optimizationError}
                      </p>
                    </div>
                  </div>
                )}

                {optimizationResult && (
                  <div className="mt-8 border-t border-white/5 pt-8">
                    {/* Success */}
                    <div className="flex flex-col gap-4 rounded-2xl border border-emerald-400/15 bg-emerald-400/[0.05] p-5 sm:flex-row sm:items-center">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400">
                        <CheckCircle2 size={20} />
                      </div>

                      <div>
                        <p className="font-semibold text-emerald-300">
                          Resume optimized successfully
                        </p>

                        <p className="mt-1 text-sm leading-5 text-emerald-300/60">
                          Your resume was tailored for this
                          opportunity while preserving truthful
                          experience.
                        </p>
                      </div>
                    </div>

                    {/* IDs - subtle */}
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <MetaItem
                        label="Job ID"
                        value={optimizationResult.job_id}
                      />

                      <MetaItem
                        label="Optimized resume ID"
                        value={
                          optimizationResult.optimized_resume_id
                        }
                      />
                    </div>

                    {/* Summary */}
                    {optimizationResult.optimized_resume
                      ?.professional_summary && (
                      <div className="mt-6 rounded-2xl border border-white/5 bg-black/15 p-5">
                        <SectionTitle>
                          Professional summary
                        </SectionTitle>

                        <p className="mt-3 text-sm leading-7 text-zinc-400">
                          {
                            optimizationResult
                              .optimized_resume
                              .professional_summary
                          }
                        </p>
                      </div>
                    )}

                    {/* Skills */}
                    {optimizationResult.optimized_resume
                      ?.skills &&
                      optimizationResult.optimized_resume
                        .skills.length > 0 && (
                        <div className="mt-4 rounded-2xl border border-white/5 bg-black/15 p-5">
                          <SectionTitle>
                            Optimized skills
                          </SectionTitle>

                          <div className="mt-4 flex flex-wrap gap-2">
                            {optimizationResult.optimized_resume.skills.map(
                              (skill) => (
                                <span
                                  key={skill}
                                  className="rounded-lg border border-indigo-400/15 bg-indigo-400/[0.06] px-3 py-1.5 text-xs font-medium text-indigo-300"
                                >
                                  {skill}
                                </span>
                              )
                            )}
                          </div>
                        </div>
                      )}

                    {/* Experience */}
                    {optimizationResult.optimized_resume
                      ?.experience &&
                      optimizationResult.optimized_resume
                        .experience.length > 0 && (
                        <div className="mt-4 rounded-2xl border border-white/5 bg-black/15 p-5">
                          <SectionTitle>
                            Experience
                          </SectionTitle>

                          <div className="mt-5 space-y-6">
                            {optimizationResult.optimized_resume.experience.map(
                              (experience, index) => (
                                <div
                                  key={index}
                                  className="border-l border-indigo-400/20 pl-4"
                                >
                                  <h4 className="font-semibold text-white">
                                    {experience.role ||
                                      "Experience"}
                                  </h4>

                                  <p className="mt-1 text-xs text-indigo-300">
                                    {experience.company}
                                    {experience.duration
                                      ? ` · ${experience.duration}`
                                      : ""}
                                  </p>

                                  <div className="mt-3 space-y-2">
                                    {experience.description?.map(
                                      (
                                        description,
                                        descriptionIndex
                                      ) => (
                                        <p
                                          key={
                                            descriptionIndex
                                          }
                                          className="text-sm leading-6 text-zinc-500"
                                        >
                                          • {description}
                                        </p>
                                      )
                                    )}
                                  </div>
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      )}

                    {/* Projects */}
                    {optimizationResult.optimized_resume
                      ?.projects &&
                      optimizationResult.optimized_resume
                        .projects.length > 0 && (
                        <div className="mt-4 rounded-2xl border border-white/5 bg-black/15 p-5">
                          <SectionTitle>
                            Projects
                          </SectionTitle>

                          <div className="mt-5 space-y-6">
                            {optimizationResult.optimized_resume.projects.map(
                              (project, index) => (
                                <div
                                  key={index}
                                  className="border-l border-violet-400/20 pl-4"
                                >
                                  <h4 className="font-semibold text-white">
                                    {project.name ||
                                      "Project"}
                                  </h4>

                                  {project.details && (
                                    <p className="mt-2 text-sm leading-6 text-zinc-500">
                                      {project.details}
                                    </p>
                                  )}

                                  <div className="mt-3 space-y-2">
                                    {project.achievements?.map(
                                      (
                                        achievement,
                                        achievementIndex
                                      ) => (
                                        <p
                                          key={
                                            achievementIndex
                                          }
                                          className="text-sm leading-6 text-zinc-500"
                                        >
                                          • {achievement}
                                        </p>
                                      )
                                    )}
                                  </div>
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      )}

                    {/* Education */}
                    {optimizationResult.optimized_resume
                      ?.education &&
                      optimizationResult.optimized_resume
                        .education.length > 0 && (
                        <div className="mt-4 rounded-2xl border border-white/5 bg-black/15 p-5">
                          <SectionTitle>
                            Education
                          </SectionTitle>

                          <div className="mt-4 space-y-4">
                            {optimizationResult.optimized_resume.education.map(
                              (education, index) => (
                                <div key={index}>
                                  <h4 className="font-semibold text-white">
                                    {education.degree}
                                  </h4>

                                  <p className="mt-1 text-sm text-zinc-500">
                                    {education.institution}
                                  </p>

                                  {education.duration && (
                                    <p className="mt-1 text-xs text-zinc-600">
                                      {education.duration}
                                    </p>
                                  )}

                                  {education.gpa && (
                                    <p className="mt-1 text-xs text-zinc-600">
                                      GPA/CGPA:{" "}
                                      {education.gpa}
                                    </p>
                                  )}
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      )}

                    {/* Certifications */}
                    {optimizationResult.optimized_resume
                      ?.certifications &&
                      optimizationResult.optimized_resume
                        .certifications.length > 0 && (
                        <div className="mt-4 rounded-2xl border border-white/5 bg-black/15 p-5">
                          <SectionTitle>
                            Certifications
                          </SectionTitle>

                          <div className="mt-4 space-y-2">
                            {optimizationResult.optimized_resume.certifications.map(
                              (certification) => (
                                <p
                                  key={certification}
                                  className="text-sm leading-6 text-zinc-500"
                                >
                                  • {certification}
                                </p>
                              )
                            )}
                          </div>
                        </div>
                      )}

                    {/* Downloads */}
                    <div className="mt-7 rounded-2xl border border-white/10 bg-black/20 p-5">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="font-semibold text-white">
                            Your optimized resume is ready
                          </p>

                          <p className="mt-1 text-xs text-zinc-600">
                            Choose your preferred format.
                          </p>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row">
                          <button
                            type="button"
                            onClick={
                              downloadOptimizedResume
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-5 py-3 text-sm font-medium text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.07] hover:text-white"
                          >
                            <Download size={16} />
                            Download resume
                          </button>

                          <button
                            type="button"
                            onClick={
                              downloadOptimizedPDF
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400 hover:shadow-lg hover:shadow-indigo-500/20"
                          >
                            <FileText size={16} />
                            Download PDF
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* =====================================================
                        COVER LETTER
                    ===================================================== */}
                    <div className="mt-8 border-t border-white/5 pt-8">
                      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                        <div className="max-w-2xl">
                          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-cyan-400">
                            Application ready
                          </p>

                          <h3 className="mt-1 text-xl font-semibold text-white sm:text-2xl">
                            Create your job-specific cover letter
                          </h3>

                          <p className="mt-2 text-sm leading-6 text-zinc-500">
                            Generate a professional cover letter using your
                            actual resume experience and this job description.
                            Career Agent will not invent qualifications.
                          </p>
                        </div>

                        {!coverLetter && (
                          <button
                            type="button"
                            onClick={generateCoverLetter}
                            disabled={generatingCoverLetter || !jobId}
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-black transition hover:bg-cyan-400 hover:shadow-lg hover:shadow-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {generatingCoverLetter ? (
                              <>
                                <Loader2 size={16} className="animate-spin" />
                                Generating...
                              </>
                            ) : (
                              <>
                                <Sparkles size={16} />
                                Generate cover letter
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      {coverLetterError && (
                        <div className="mt-5 flex gap-3 rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3.5">
                          <CircleAlert
                            size={18}
                            className="mt-0.5 shrink-0 text-red-400"
                          />
                          <div>
                            <p className="text-sm font-semibold text-red-300">
                              Cover letter needs attention
                            </p>
                            <p className="mt-1 text-sm leading-5 text-red-300/80">
                              {coverLetterError}
                            </p>
                          </div>
                        </div>
                      )}

                      {!coverLetter && !coverLetterError && (
                        <div className="mt-5 rounded-2xl border border-white/5 bg-black/15 p-5">
                          <div className="flex items-start gap-4">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-400">
                              <FileText size={18} />
                            </div>
                            <div>
                              <p className="font-medium text-zinc-300">
                                Complete your application
                              </p>
                              <p className="mt-1 text-sm leading-6 text-zinc-600">
                                After optimizing your resume, generate a
                                tailored cover letter for {company}.
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      {coverLetter && (
                        <div className="mt-6">
                          <div className="rounded-2xl border border-emerald-400/15 bg-emerald-400/[0.05] p-5">
                            <div className="flex items-start gap-4">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400">
                                <CheckCircle2 size={19} />
                              </div>
                              <div>
                                <p className="font-semibold text-emerald-300">
                                  Cover letter generated successfully
                                </p>
                                <p className="mt-1 text-sm leading-5 text-emerald-300/60">
                                  Tailored for {coverLetter.job_title} at{" "}
                                  {coverLetter.company}.
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]">
                            <div className="border-b border-white/5 bg-black/20 px-5 py-4">
                              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-zinc-600">
                                Cover letter
                              </p>
                              <h4 className="mt-1 text-lg font-semibold text-white">
                                {coverLetter.job_title}
                              </h4>
                              <p className="mt-1 text-sm text-cyan-300">
                                {coverLetter.company}
                              </p>
                            </div>

                            <div className="max-h-[650px] overflow-y-auto px-5 py-6 sm:px-7">
                              <div className="whitespace-pre-wrap text-sm leading-7 text-zinc-400">
                                {coverLetter.cover_letter}
                              </div>
                            </div>
                          </div>

                          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-xs text-zinc-700">
                              Review the letter before sending it to the employer.
                            </p>

                            <div className="flex flex-col gap-3 sm:flex-row">
                              <button
                                type="button"
                                onClick={copyCoverLetter}
                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-5 py-3 text-sm font-medium text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.07] hover:text-white"
                              >
                                <Check size={16} />
                                Copy letter
                              </button>

                              <button
                                type="button"
                                onClick={downloadCoverLetterPDF}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-black transition hover:bg-cyan-400 hover:shadow-lg hover:shadow-cyan-500/20"
                              >
                                <Download size={16} />
                                Download PDF
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Footer action */}
            <div className="flex flex-col items-center justify-center gap-3 py-6 text-center">
              <p className="text-xs text-zinc-700">
                Ready for another opportunity?
              </p>

              <button
                type="button"
                onClick={startNewAnalysis}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-5 py-3 text-sm font-medium text-zinc-400 transition hover:border-indigo-400/20 hover:bg-indigo-400/[0.04] hover:text-indigo-300"
              >
                <RefreshCw size={15} />
                Start a new analysis
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="py-8 text-center">
          <p className="text-xs text-zinc-800">
            Career Agent · Built for truthful, job-specific
            career intelligence.
          </p>
        </footer>
      </div>
    </main>
  );
}

/* ============================================================
   SMALL UI COMPONENTS
   ============================================================ */

function ScoreCard({
  icon,
  label,
  value,
  description,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  description: string;
  accent: "indigo" | "violet" | "cyan";
}) {
  const accentClasses = {
    indigo:
      "bg-indigo-500/10 text-indigo-400",
    violet:
      "bg-violet-500/10 text-violet-400",
    cyan:
      "bg-cyan-500/10 text-cyan-400",
  };

  return (
    <div className="border-t border-white/5 p-6 first:border-t-0 sm:border-l sm:border-t-0 sm:first:border-l-0">
      <div className="flex items-center gap-3">
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-xl ${accentClasses[accent]}`}
        >
          {icon}
        </div>

        <span className="text-xs font-medium uppercase tracking-[0.12em] text-zinc-600">
          {label}
        </span>
      </div>

      <p className="mt-5 text-3xl font-bold tracking-tight text-white">
        {value}
      </p>

      <p className="mt-1 text-xs text-zinc-600">
        {description}
      </p>
    </div>
  );
}

function SkillCard({
  type,
  title,
  subtitle,
  skills,
}: {
  type: "matched" | "missing";
  title: string;
  subtitle: string;
  skills: string[];
}) {
  const matched = type === "matched";

  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.025] p-6 sm:p-8">
      <div className="flex items-start gap-4">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
            matched
              ? "bg-emerald-400/10 text-emerald-400"
              : "bg-amber-400/10 text-amber-400"
          }`}
        >
          {matched ? (
            <Check size={19} />
          ) : (
            <CircleAlert size={19} />
          )}
        </div>

        <div>
          <p
            className={`text-xs font-semibold uppercase tracking-[0.15em] ${
              matched
                ? "text-emerald-400"
                : "text-amber-400"
            }`}
          >
            {matched ? "Your strengths" : "Skills to improve"}
          </p>

          <h3 className="mt-1 text-xl font-semibold text-white">
            {title}
          </h3>

          <p className="mt-1 text-sm text-zinc-600">
            {subtitle}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {skills.length > 0 ? (
          skills.map((skill) => (
            <span
              key={skill}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium ${
                matched
                  ? "border-emerald-400/15 bg-emerald-400/[0.05] text-emerald-300"
                  : "border-amber-400/15 bg-amber-400/[0.05] text-amber-300"
              }`}
            >
              {matched && <Check size={12} />}
              {skill}
            </span>
          ))
        ) : (
          <p className="text-sm text-zinc-600">
            {matched
              ? "No matching skills were detected."
              : "Excellent alignment with the detected requirements."}
          </p>
        )}
      </div>
    </section>
  );
}

function MetaItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-white/5 bg-black/15 px-4 py-3">
      <p className="text-[10px] uppercase tracking-[0.14em] text-zinc-700">
        {label}
      </p>

      <p
        className="mt-1 truncate font-mono text-[11px] text-zinc-600"
        title={value}
      >
        {value}
      </p>
    </div>
  );
}

function SectionTitle({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <h4 className="text-sm font-semibold text-white">
      {children}
    </h4>
  );
}

function ShieldIcon() {
  return (
    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
      <Check size={17} />
    </div>
  );
}

export default JobAnalysis;