import {
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  FileSearch,
  FileText,
  Sparkles,
  Target,
  TrendingUp,
  Upload,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";

function Landing() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#050507] text-white">

      {/* Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-[10%] top-[-10%] h-[500px] w-[500px] rounded-full bg-indigo-600/10 blur-[150px]" />
        <div className="absolute right-[5%] top-[20%] h-[450px] w-[450px] rounded-full bg-violet-600/10 blur-[150px]" />
      </div>

      {/* NAVBAR */}
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-8">

        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-400">
            <BrainCircuit size={22} />
          </div>

          <span className="text-lg font-bold tracking-tight">
            Career Agent
          </span>
        </Link>

        <div className="hidden items-center gap-8 text-sm text-zinc-400 md:flex">
          <a
            href="#features"
            className="transition hover:text-white"
          >
            Features
          </a>

          <a
            href="#workflow"
            className="transition hover:text-white"
          >
            How it works
          </a>

          <a
            href="#technology"
            className="transition hover:text-white"
          >
            Technology
          </a>
        </div>

        <div className="flex items-center gap-2">

          <Link
            to="/login"
            className="hidden rounded-xl px-4 py-2.5 text-sm font-medium text-zinc-400 transition hover:bg-white/5 hover:text-white sm:block"
          >
            Sign in
          </Link>

          <Link
            to="/register"
            className="flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-semibold transition hover:bg-indigo-400 hover:shadow-xl hover:shadow-indigo-500/20"
          >
            Get started
            <ArrowRight size={16} />
          </Link>

        </div>
      </nav>

      {/* HERO */}
      <section className="relative mx-auto max-w-7xl px-6 pb-28 pt-20 lg:px-8">

        <div className="grid items-center gap-16 lg:grid-cols-2">

          {/* HERO LEFT */}
          <div>

            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-4 py-2 text-sm text-indigo-300">
              <Sparkles size={15} />
              AI-powered career intelligence
            </div>

            <h1 className="max-w-4xl text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">

              Turn your resume into a

              <span className="block bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
                job-winning strategy.
              </span>

            </h1>

            <p className="mt-7 max-w-xl text-lg leading-8 text-zinc-400">
              Career Agent analyzes your resume against any job
              description, identifies your strengths and skill gaps,
              calculates your ATS compatibility, and creates a
              personalized application strategy.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">

              <Link
                to="/register"
                className="flex items-center gap-2 rounded-xl bg-indigo-500 px-6 py-3.5 text-sm font-semibold transition hover:bg-indigo-400 hover:shadow-xl hover:shadow-indigo-500/20"
              >
                Build my career profile
                <ArrowRight size={18} />
              </Link>

              <a
                href="#workflow"
                className="rounded-xl border border-white/10 bg-white/5 px-6 py-3.5 text-sm font-semibold transition hover:bg-white/10"
              >
                See how it works
              </a>

            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-zinc-500">

              <span className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-emerald-400" />
                Resume Intelligence
              </span>

              <span className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-emerald-400" />
                ATS Analysis
              </span>

              <span className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-emerald-400" />
                JD Optimization
              </span>

            </div>

          </div>

          {/* PRODUCT PREVIEW */}
          <div className="relative">

            <div className="absolute -inset-5 rounded-[40px] bg-indigo-500/10 blur-3xl" />

            <div className="relative rounded-3xl border border-white/10 bg-[#0b0b10]/90 p-5 shadow-2xl backdrop-blur-xl">

              {/* Header */}
              <div className="mb-5 flex items-center justify-between">

                <div>
                  <p className="text-xs font-medium tracking-widest text-zinc-500">
                    CAREER ANALYSIS
                  </p>

                  <h3 className="mt-1 text-xl font-semibold">
                    AI/ML Engineer
                  </h3>
                </div>

                <span className="rounded-full border border-emerald-400/10 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-400">
                  Strong Match
                </span>

              </div>

              {/* Scores */}
              <div className="grid grid-cols-2 gap-4">

                <div className="rounded-2xl border border-white/10 bg-black/20 p-5">

                  <div className="flex items-center justify-between">
                    <p className="text-xs text-zinc-500">
                      ATS SCORE
                    </p>

                    <TrendingUp
                      size={16}
                      className="text-indigo-400"
                    />
                  </div>

                  <p className="mt-3 text-4xl font-bold">
                    87
                    <span className="text-lg text-zinc-600">
                      /100
                    </span>
                  </p>

                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full w-[87%] rounded-full bg-indigo-500" />
                  </div>

                </div>

                <div className="rounded-2xl border border-white/10 bg-black/20 p-5">

                  <div className="flex items-center justify-between">
                    <p className="text-xs text-zinc-500">
                      ROLE FIT
                    </p>

                    <Target
                      size={16}
                      className="text-emerald-400"
                    />
                  </div>

                  <p className="mt-3 text-4xl font-bold">
                    92%
                  </p>

                  <p className="mt-2 text-xs text-emerald-400">
                    Excellent alignment
                  </p>

                </div>

              </div>

              {/* Matching skills */}
              <div className="mt-4 rounded-2xl border border-white/10 bg-black/20 p-5">

                <div className="flex items-center gap-2">
                  <CheckCircle2
                    size={17}
                    className="text-emerald-400"
                  />

                  <p className="text-sm font-medium">
                    Matching skills
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">

                  {[
                    "Python",
                    "FastAPI",
                    "Machine Learning",
                    "SQL",
                    "PyTorch",
                    "NLP",
                  ].map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-emerald-400/10 bg-emerald-400/5 px-3 py-1.5 text-xs text-emerald-300"
                    >
                      ✓ {skill}
                    </span>
                  ))}

                </div>

              </div>

              {/* Skill gaps */}
              <div className="mt-4 rounded-2xl border border-amber-400/10 bg-amber-400/5 p-5">

                <div className="flex items-center gap-2">

                  <Zap
                    size={17}
                    className="text-amber-400"
                  />

                  <p className="text-sm font-medium text-amber-300">
                    Skills to improve
                  </p>

                </div>

                <div className="mt-3 flex flex-wrap gap-2">

                  <span className="rounded-lg bg-amber-400/10 px-3 py-1.5 text-xs text-amber-300">
                    Docker
                  </span>

                  <span className="rounded-lg bg-amber-400/10 px-3 py-1.5 text-xs text-amber-300">
                    Kubernetes
                  </span>

                </div>

              </div>

            </div>
          </div>

        </div>
      </section>

      {/* TRUST / VALUE */}
      <section className="border-y border-white/5 bg-white/[0.015] px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-10 gap-y-4 text-sm text-zinc-500">

          <span>Resume Parsing</span>
          <span className="hidden text-zinc-800 sm:block">•</span>

          <span>Job Description Analysis</span>
          <span className="hidden text-zinc-800 sm:block">•</span>

          <span>ATS Scoring</span>
          <span className="hidden text-zinc-800 sm:block">•</span>

          <span>Skill Gap Detection</span>
          <span className="hidden text-zinc-800 sm:block">•</span>

          <span>AI Resume Optimization</span>

        </div>
      </section>

      {/* FEATURES */}
      <section
        id="features"
        className="border-b border-white/5 px-6 py-24 lg:px-8"
      >

        <div className="mx-auto max-w-7xl">

          <div className="max-w-2xl">

            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-400">
              Career Intelligence
            </p>

            <h2 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
              Everything you need to understand your fit.
            </h2>

            <p className="mt-5 text-lg leading-8 text-zinc-500">
              Instead of guessing whether your resume fits a role,
              Career Agent gives you an evidence-based analysis.
            </p>

          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">

            {[
              {
                icon: FileText,
                title: "Resume Intelligence",
                description:
                  "Parse your resume into structured skills, experience, projects, education and certifications.",
              },
              {
                icon: Target,
                title: "Role Fit",
                description:
                  "Understand whether your current profile aligns with the requirements of a specific role.",
              },
              {
                icon: FileSearch,
                title: "ATS Analysis",
                description:
                  "Compare your resume against the job description and identify relevant keywords and gaps.",
              },
              {
                icon: Sparkles,
                title: "AI Optimization",
                description:
                  "Generate a truthful, job-specific resume and cover letter using your actual experience.",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="group rounded-2xl border border-white/10 bg-white/[0.025] p-6 transition duration-300 hover:-translate-y-1 hover:border-indigo-400/20 hover:bg-white/[0.05]"
              >

                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 transition group-hover:bg-indigo-500/20">
                  <feature.icon size={21} />
                </div>

                <h3 className="mt-5 font-semibold">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-zinc-500">
                  {feature.description}
                </p>

              </div>
            ))}

          </div>

        </div>
      </section>

      {/* WORKFLOW */}
      <section
        id="workflow"
        className="border-b border-white/5 px-6 py-24 lg:px-8"
      >

        <div className="mx-auto max-w-7xl">

          <div className="text-center">

            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-400">
              How it works
            </p>

            <h2 className="mt-4 text-4xl font-bold sm:text-5xl">
              From resume to application-ready.
            </h2>

            <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-zinc-500">
              A simple workflow designed around the way real
              candidates prepare for opportunities.
            </p>

          </div>

          <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-4">

            {[
              {
                number: "01",
                icon: Upload,
                title: "Create your profile",
                description:
                  "Add your career information and create your personalized profile.",
              },
              {
                number: "02",
                icon: FileText,
                title: "Upload your resume",
                description:
                  "Career Agent parses your resume and extracts your professional information.",
              },
              {
                number: "03",
                icon: FileSearch,
                title: "Add a job description",
                description:
                  "Paste the JD of the opportunity you want to target.",
              },
              {
                number: "04",
                icon: Sparkles,
                title: "Get your strategy",
                description:
                  "See ATS score, role fit, skill gaps, recommendations and optimized documents.",
              },
            ].map((step) => (
              <div
                key={step.number}
                className="relative rounded-2xl border border-white/10 bg-white/[0.025] p-6"
              >

                <div className="flex items-center justify-between">

                  <span className="text-sm font-bold text-indigo-400">
                    {step.number}
                  </span>

                  <step.icon
                    size={20}
                    className="text-zinc-600"
                  />

                </div>

                <h3 className="mt-7 font-semibold">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-zinc-500">
                  {step.description}
                </p>

              </div>
            ))}

          </div>

        </div>
      </section>

      {/* PRODUCT VISION */}
      <section className="px-6 py-24 lg:px-8">

        <div className="mx-auto max-w-7xl">

          <div className="overflow-hidden rounded-3xl border border-indigo-400/10 bg-gradient-to-br from-indigo-500/[0.08] via-white/[0.025] to-cyan-500/[0.05] p-8 sm:p-12">

            <div className="max-w-3xl">

              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-400">
                Your career workspace
              </p>

              <h2 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
                One profile.
                <br />
                Every opportunity.
              </h2>

              <p className="mt-5 text-lg leading-8 text-zinc-400">
                Your profile, parsed resume, job analyses, ATS
                scores, optimized resumes, cover letters and
                application activity stay organized in one
                personalized career workspace.
              </p>

              <Link
                to="/register"
                className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-black transition hover:bg-zinc-200"
              >
                Create your career profile
                <ArrowRight size={17} />
              </Link>

            </div>

          </div>

        </div>
      </section>

      {/* TECHNOLOGY */}
      <section
        id="technology"
        className="border-t border-white/5 px-6 py-20 lg:px-8"
      >

        <div className="mx-auto max-w-7xl">

          <div className="rounded-3xl border border-white/10 bg-white/[0.025] p-8 sm:p-12">

            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-400">
              Engineering
            </p>

            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
              Built as a real full-stack AI platform.
            </h2>

            <div className="mt-8 flex flex-wrap gap-3">

              {[
                "React",
                "TypeScript",
                "Tailwind CSS",
                "FastAPI",
                "PostgreSQL",
                "Supabase",
                "SQLAlchemy",
                "Mistral AI",
                "JWT Authentication",
                "REST APIs",
                "AI Resume Analysis",
              ].map((technology) => (
                <span
                  key={technology}
                  className="rounded-xl border border-white/10 bg-black/20 px-4 py-2 text-sm text-zinc-300"
                >
                  {technology}
                </span>
              ))}

            </div>

          </div>

        </div>

      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/5 px-6 py-8 lg:px-8">

        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 text-sm text-zinc-600 sm:flex-row">

          <span>
            © 2026 Career Agent
          </span>

          <span>
            AI Career Intelligence Platform
          </span>

        </div>

      </footer>

    </main>
  );
}

export default Landing;