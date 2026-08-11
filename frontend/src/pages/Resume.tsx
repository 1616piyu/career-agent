import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  FileText,
  Loader2,
  RefreshCw,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";

interface ResumeData {
  id: string;
  user_id: string;
  original_filename: string;
  stored_filename: string;
  file_path: string;
  file_size: number;
  file_type: string;
  uploaded_at: string;
}

interface ParsedResume {
  id: string;
  user_id: string;
  raw_text: string;
  parsed_data: {
    name?: string;
    email?: string;
    phone?: string;
    location?: string;
    summary?: string;

    skills?: string[];

    education?: Array<{
      degree?: string;
      institution?: string;
      duration?: string;
      gpa?: string;
    }>;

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

    certifications?: string[];
  };
}

function Resume() {
  const navigate = useNavigate();

  const [resume, setResume] =
    useState<ResumeData | null>(null);

  const [parsedResume, setParsedResume] =
    useState<ParsedResume | null>(null);

  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [uploading, setUploading] =
    useState(false);

  const [parsing, setParsing] =
    useState(false);

  const [deleting, setDeleting] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  // ============================================================
  // LOAD RESUME
  // ============================================================

  useEffect(() => {
    loadResume();
  }, []);

  async function loadResume() {
    const token =
      localStorage.getItem(
        "career_agent_token",
      );

    if (!token) {
      navigate("/login", {
        replace: true,
      });

      return;
    }

    setLoading(true);
    setError("");

    try {
      // --------------------------------------------------------
      // CHECK UPLOADED RESUME
      // --------------------------------------------------------

      try {
        const resumeResponse =
          await api.get("/resume/me");

        setResume(
          resumeResponse.data,
        );
      } catch (err: any) {
        if (
          err?.response?.status !==
          404
        ) {
          throw err;
        }

        setResume(null);
      }

      // --------------------------------------------------------
      // CHECK PARSED RESUME
      // --------------------------------------------------------

      try {
        const parsedResponse =
          await api.get(
            "/resume/parsed",
          );

        setParsedResume(
          parsedResponse.data,
        );
      } catch (err: any) {
        if (
          err?.response?.status !==
          404
        ) {
          throw err;
        }

        setParsedResume(null);
      }
    } catch (err: any) {
      console.error(err);

      setError(
        err?.response?.data?.detail ||
          "Unable to load your resume.",
      );
    } finally {
      setLoading(false);
    }
  }

  // ============================================================
  // SELECT FILE
  // ============================================================

  function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    setError("");
    setSuccess("");

    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    const extension =
      "." +
      file.name
        .split(".")
        .pop()
        ?.toLowerCase();

    if (
      extension !== ".pdf" &&
      extension !== ".docx"
    ) {
      setError(
        "Only PDF and DOCX files are allowed.",
      );

      return;
    }

    if (
      file.size >
      10 * 1024 * 1024
    ) {
      setError(
        "File size must be 10 MB or smaller.",
      );

      return;
    }

    setSelectedFile(file);
  }

  // ============================================================
  // UPLOAD
  // ============================================================

  async function handleUpload() {
    if (!selectedFile) {
      setError(
        "Please select a resume first.",
      );

      return;
    }

    setUploading(true);
    setError("");
    setSuccess("");

    const formData =
      new FormData();

    formData.append(
      "file",
      selectedFile,
    );

    try {
      const response =
        await api.post(
          "/resume/upload",
          formData,
          {
            headers: {
              "Content-Type":
                "multipart/form-data",
            },
          },
        );

      setResume(
        response.data,
      );

      setSelectedFile(null);

      setSuccess(
        "Resume uploaded successfully. You can now parse it.",
      );
    } catch (err: any) {
      console.error(err);

      setError(
        err?.response?.data?.detail ||
          "Resume upload failed.",
      );
    } finally {
      setUploading(false);
    }
  }

  // ============================================================
  // PARSE RESUME
  // ============================================================

  async function handleParse() {
    if (!resume) {
      setError(
        "Upload a resume before parsing.",
      );

      return;
    }

    setParsing(true);
    setError("");
    setSuccess("");

    try {
      const response =
        await api.post(
          "/resume/parse",
        );

      const parsedData =
        response.data;

      setSuccess(
        "Resume parsed successfully. Your career information is ready.",
      );

      // Fetch complete parsed resume
      const parsedResponse =
        await api.get(
          "/resume/parsed",
        );

      setParsedResume(
        parsedResponse.data,
      );

      console.log(
        "Resume parsing result:",
        parsedData,
      );
    } catch (err: any) {
      console.error(err);

      setError(
        err?.response?.data?.detail ||
          "Resume parsing failed.",
      );
    } finally {
      setParsing(false);
    }
  }

  // ============================================================
  // DELETE RESUME
  // ============================================================

  async function handleDelete() {
    const confirmed =
      window.confirm(
        "Delete your uploaded resume? Your parsed resume may remain stored in the system.",
      );

    if (!confirmed) {
      return;
    }

    setDeleting(true);
    setError("");
    setSuccess("");

    try {
      await api.delete(
        "/resume/me",
      );

      setResume(null);
      setSelectedFile(null);

      setSuccess(
        "Uploaded resume deleted successfully.",
      );
    } catch (err: any) {
      console.error(err);

      setError(
        err?.response?.data?.detail ||
          "Unable to delete resume.",
      );
    } finally {
      setDeleting(false);
    }
  }

  // ============================================================
  // FORMAT FILE SIZE
  // ============================================================

  function formatFileSize(
    bytes: number,
  ) {
    if (bytes < 1024) {
      return `${bytes} B`;
    }

    if (
      bytes <
      1024 * 1024
    ) {
      return `${(
        bytes / 1024
      ).toFixed(1)} KB`;
    }

    return `${(
      bytes /
      (1024 * 1024)
    ).toFixed(1)} MB`;
  }

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#050507] text-white">

        <div className="text-center">

          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-400">

            <BrainCircuit
              size={27}
              className="animate-pulse"
            />

          </div>

          <h2 className="text-lg font-semibold">
            Loading resume workspace
          </h2>

          <p className="mt-2 text-sm text-zinc-600">
            Checking your resume...
          </p>

        </div>

      </main>
    );
  }

  // ============================================================
  // MAIN
  // ============================================================

  return (
    <main className="min-h-screen bg-[#050507] text-white">

      {/* ========================================================
          BACKGROUND
      ========================================================= */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">

        <div className="absolute left-[-10%] top-[-10%] h-[500px] w-[500px] rounded-full bg-indigo-600/10 blur-[160px]" />

        <div className="absolute right-[-10%] top-[20%] h-[500px] w-[500px] rounded-full bg-violet-600/10 blur-[160px]" />

        <div className="absolute bottom-[-10%] left-[30%] h-[400px] w-[400px] rounded-full bg-cyan-500/5 blur-[150px]" />

      </div>

      {/* ========================================================
          NAVBAR
      ========================================================= */}

      <header className="relative z-10 border-b border-white/5 bg-[#050507]/80 backdrop-blur-xl">

        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">

          <button
            type="button"
            onClick={() =>
              navigate("/dashboard")
            }
            className="flex items-center gap-3"
          >

            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-400">

              <BrainCircuit
                size={21}
              />

            </div>

            <div className="text-left">

              <p className="font-bold">
                Career Agent
              </p>

              <p className="text-[10px] uppercase tracking-[0.18em] text-zinc-600">
                Career Intelligence
              </p>

            </div>

          </button>

          <button
            type="button"
            onClick={() =>
              navigate("/dashboard")
            }
            className="flex items-center gap-2 text-sm text-zinc-500 transition hover:text-white"
          >

            <ArrowLeft
              size={16}
            />

            Dashboard

          </button>

        </div>

      </header>

      {/* ========================================================
          CONTENT
      ========================================================= */}

      <section className="relative z-10 mx-auto max-w-6xl px-6 py-10 lg:py-14">

        {/* HEADER */}

        <div className="mb-10">

          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-3.5 py-2 text-xs font-medium text-indigo-300">

            <Sparkles
              size={14}
            />

            Resume Intelligence

          </div>

          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
            Turn your resume into intelligence.
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-500 md:text-base">
            Upload your existing resume and Career Agent
            will extract your professional information,
            skills, experience, projects, education and
            certifications.
          </p>

        </div>

        {/* ======================================================
            STATUS
        ======================================================= */}

        {error && (
          <div className="mb-6 rounded-2xl border border-red-400/20 bg-red-400/5 px-5 py-4 text-sm leading-6 text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-400/5 px-5 py-4 text-sm text-emerald-300">

            <CheckCircle2
              size={18}
            />

            {success}

          </div>
        )}

        {/* ======================================================
            UPLOAD AREA
        ======================================================= */}

        {!resume && (
          <section className="rounded-3xl border border-white/10 bg-white/[0.025] p-6 md:p-10">

            <div className="mx-auto max-w-3xl">

              <div className="mb-8 text-center">

                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-400">

                  <FileText
                    size={29}
                  />

                </div>

                <h2 className="mt-6 text-xl font-semibold">
                  Upload your resume
                </h2>

                <p className="mt-2 text-sm text-zinc-600">
                  PDF or DOCX files up to 10 MB.
                </p>

              </div>

              {/* Drop zone */}

              <label className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-black/20 px-6 py-14 transition hover:border-indigo-400/30 hover:bg-indigo-500/[0.03]">

                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/5 text-zinc-500 transition group-hover:text-indigo-400">

                  <Upload
                    size={23}
                  />

                </div>

                <p className="mt-4 text-sm font-medium text-zinc-300">
                  Choose your resume
                </p>

                <p className="mt-2 text-xs text-zinc-700">
                  PDF or DOCX · Maximum 10 MB
                </p>

                <input
                  type="file"
                  accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={
                    handleFileChange
                  }
                  className="hidden"
                />

              </label>

              {/* Selected file */}

              {selectedFile && (
                <div className="mt-5 rounded-2xl border border-indigo-400/20 bg-indigo-500/5 p-5">

                  <div className="flex items-center justify-between gap-4">

                    <div className="flex min-w-0 items-center gap-4">

                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">

                        <FileText
                          size={20}
                        />

                      </div>

                      <div className="min-w-0">

                        <p className="truncate text-sm font-medium text-zinc-300">
                          {selectedFile.name}
                        </p>

                        <p className="mt-1 text-xs text-zinc-600">
                          {formatFileSize(
                            selectedFile.size,
                          )}
                        </p>

                      </div>

                    </div>

                    <CheckCircle2
                      size={19}
                      className="shrink-0 text-emerald-400"
                    />

                  </div>

                </div>
              )}

              {/* Upload */}

              <button
                type="button"
                onClick={
                  handleUpload
                }
                disabled={
                  uploading ||
                  !selectedFile
                }
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 px-6 py-3.5 text-sm font-semibold transition hover:bg-indigo-400 hover:shadow-xl hover:shadow-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-40"
              >

                {uploading ? (
                  <>
                    <Loader2
                      size={17}
                      className="animate-spin"
                    />

                    Uploading resume...
                  </>
                ) : (
                  <>
                    <Upload
                      size={17}
                    />

                    Upload resume

                    <ArrowRight
                      size={16}
                    />
                  </>
                )}

              </button>

            </div>

          </section>
        )}

        {/* ======================================================
            UPLOADED RESUME
        ======================================================= */}

        {resume && (
          <section className="rounded-3xl border border-white/10 bg-white/[0.025] p-6 md:p-8">

            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">

              <div className="flex min-w-0 items-center gap-4">

                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-400">

                  <FileText
                    size={25}
                  />

                </div>

                <div className="min-w-0">

                  <p className="truncate font-semibold">
                    {resume.original_filename}
                  </p>

                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-600">

                    <span>
                      {resume.file_type
                        .replace(
                          ".",
                          "",
                        )
                        .toUpperCase()}
                    </span>

                    <span>
                      {formatFileSize(
                        resume.file_size,
                      )}
                    </span>

                    <span>
                      Uploaded{" "}
                      {new Date(
                        resume.uploaded_at,
                      ).toLocaleDateString()}
                    </span>

                  </div>

                </div>

              </div>

              <div className="flex flex-wrap gap-3">

                {!parsedResume && (
                  <button
                    type="button"
                    onClick={
                      handleParse
                    }
                    disabled={parsing}
                    className="flex items-center justify-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-50"
                  >

                    {parsing ? (
                      <>
                        <Loader2
                          size={16}
                          className="animate-spin"
                        />

                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Sparkles
                          size={16}
                        />

                        Parse with AI
                      </>
                    )}

                  </button>
                )}

                <button
                  type="button"
                  onClick={
                    handleDelete
                  }
                  disabled={deleting}
                  className="flex items-center justify-center gap-2 rounded-xl border border-red-400/20 px-5 py-3 text-sm font-medium text-red-300 transition hover:bg-red-400/5 disabled:opacity-50"
                >

                  {deleting ? (
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                  ) : (
                    <Trash2
                      size={16}
                    />
                  )}

                  Delete

                </button>

              </div>

            </div>

          </section>
        )}

        {/* ======================================================
            PARSED RESUME
        ======================================================= */}

        {parsedResume && (
          <section className="mt-6 space-y-6">

            {/* Parsed header */}

            <div className="rounded-3xl border border-emerald-400/20 bg-emerald-400/[0.04] p-6 md:p-8">

              <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

                <div>

                  <div className="flex items-center gap-2 text-emerald-400">

                    <CheckCircle2
                      size={19}
                    />

                    <span className="text-sm font-semibold">
                      Resume intelligence ready
                    </span>

                  </div>

                  <h2 className="mt-3 text-2xl font-semibold">
                    Your resume has been understood.
                  </h2>

                  <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600">
                    Career Agent extracted structured
                    information from your resume. This
                    information will be used for job-specific
                    analysis later.
                  </p>

                </div>

                <button
                  type="button"
                  onClick={
                    loadResume
                  }
                  className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm text-zinc-400 transition hover:bg-white/5 hover:text-white"
                >

                  <RefreshCw
                    size={15}
                  />

                  Refresh

                </button>

              </div>

            </div>

            {/* ==================================================
                SUMMARY
            =================================================== */}

            {parsedResume.parsed_data
              .summary && (
              <div className="rounded-3xl border border-white/10 bg-white/[0.025] p-6 md:p-8">

                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-600">
                  Professional summary
                </p>

                <p className="mt-4 text-sm leading-7 text-zinc-400">
                  {
                    parsedResume
                      .parsed_data
                      .summary
                  }
                </p>

              </div>
            )}

            {/* ==================================================
                SKILLS
            =================================================== */}

            {parsedResume.parsed_data
              .skills &&
              parsedResume.parsed_data
                .skills.length > 0 && (
                <div className="rounded-3xl border border-white/10 bg-white/[0.025] p-6 md:p-8">

                  <div className="flex items-center gap-3">

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">

                      <Sparkles
                        size={18}
                      />

                    </div>

                    <div>

                      <h2 className="font-semibold">
                        Skills detected
                      </h2>

                      <p className="mt-1 text-xs text-zinc-600">
                        Technologies and competencies found in your resume.
                      </p>

                    </div>

                  </div>

                  <div className="mt-6 flex flex-wrap gap-2">

                    {parsedResume.parsed_data
                      .skills.map(
                        (skill) => (
                          <span
                            key={skill}
                            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-zinc-400"
                          >
                            {skill}
                          </span>
                        ),
                      )}

                  </div>

                </div>
              )}

            {/* ==================================================
                EXPERIENCE
            =================================================== */}

            {parsedResume.parsed_data
              .experience &&
              parsedResume.parsed_data
                .experience.length > 0 && (
                <div className="rounded-3xl border border-white/10 bg-white/[0.025] p-6 md:p-8">

                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-600">
                    Experience
                  </p>

                  <div className="mt-6 space-y-6">

                    {parsedResume.parsed_data
                      .experience.map(
                        (
                          experience,
                          index,
                        ) => (

                          <div
                            key={`${experience.company}-${index}`}
                            className="border-l border-indigo-400/20 pl-5"
                          >

                            <h3 className="font-semibold">
                              {
                                experience.role ||
                                "Experience"
                              }
                            </h3>

                            <p className="mt-1 text-sm text-indigo-400">
                              {
                                experience.company ||
                                ""
                              }
                            </p>

                            {experience.duration && (
                              <p className="mt-1 text-xs text-zinc-700">
                                {
                                  experience.duration
                                }
                              </p>
                            )}

                            {experience.description &&
                              experience.description
                                .length > 0 && (
                                <ul className="mt-3 space-y-2">

                                  {experience.description.map(
                                    (
                                      item,
                                      itemIndex,
                                    ) => (
                                      <li
                                        key={
                                          itemIndex
                                        }
                                        className="text-sm leading-6 text-zinc-500"
                                      >
                                        {item}
                                      </li>
                                    ),
                                  )}

                                </ul>
                              )}

                          </div>

                        ),
                      )}

                  </div>

                </div>
              )}

            {/* ==================================================
                PROJECTS
            =================================================== */}

            {parsedResume.parsed_data
              .projects &&
              parsedResume.parsed_data
                .projects.length > 0 && (
                <div className="rounded-3xl border border-white/10 bg-white/[0.025] p-6 md:p-8">

                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-600">
                    Projects
                  </p>

                  <div className="mt-6 grid gap-4 md:grid-cols-2">

                    {parsedResume.parsed_data
                      .projects.map(
                        (
                          project,
                          index,
                        ) => (

                          <div
                            key={`${project.name}-${index}`}
                            className="rounded-2xl border border-white/5 bg-black/20 p-5"
                          >

                            <h3 className="font-semibold">
                              {
                                project.name ||
                                "Project"
                              }
                            </h3>

                            {project.details && (
                              <p className="mt-2 text-sm leading-6 text-zinc-600">
                                {
                                  project.details
                                }
                              </p>
                            )}

                            {project.achievements &&
                              project.achievements
                                .length > 0 && (
                                <div className="mt-4 space-y-2">

                                  {project.achievements.map(
                                    (
                                      achievement,
                                      achievementIndex,
                                    ) => (

                                      <p
                                        key={
                                          achievementIndex
                                        }
                                        className="text-xs leading-5 text-zinc-500"
                                      >
                                        •{" "}
                                        {
                                          achievement
                                        }
                                      </p>

                                    ),
                                  )}

                                </div>
                              )}

                          </div>

                        ),
                      )}

                  </div>

                </div>
              )}

            {/* ==================================================
                EDUCATION
            =================================================== */}

            {parsedResume.parsed_data
              .education &&
              parsedResume.parsed_data
                .education.length > 0 && (
                <div className="rounded-3xl border border-white/10 bg-white/[0.025] p-6 md:p-8">

                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-600">
                    Education
                  </p>

                  <div className="mt-6 space-y-4">

                    {parsedResume.parsed_data
                      .education.map(
                        (
                          education,
                          index,
                        ) => (

                          <div
                            key={index}
                            className="rounded-2xl border border-white/5 bg-black/20 p-5"
                          >

                            <h3 className="font-semibold">
                              {
                                education.degree ||
                                "Education"
                              }
                            </h3>

                            <p className="mt-2 text-sm text-zinc-500">
                              {
                                education.institution ||
                                ""
                              }
                            </p>

                            <div className="mt-2 flex flex-wrap gap-4 text-xs text-zinc-700">

                              {education.duration && (
                                <span>
                                  {
                                    education.duration
                                  }
                                </span>
                              )}

                              {education.gpa && (
                                <span>
                                  GPA/CGPA:{" "}
                                  {
                                    education.gpa
                                  }
                                </span>
                              )}

                            </div>

                          </div>

                        ),
                      )}

                  </div>

                </div>
              )}

            {/* ==================================================
                CERTIFICATIONS
            =================================================== */}

            {parsedResume.parsed_data
              .certifications &&
              parsedResume.parsed_data
                .certifications.length >
                0 && (
                <div className="rounded-3xl border border-white/10 bg-white/[0.025] p-6 md:p-8">

                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-600">
                    Certifications
                  </p>

                  <div className="mt-6 grid gap-3 md:grid-cols-2">

                    {parsedResume.parsed_data
                      .certifications.map(
                        (
                          certification,
                          index,
                        ) => (

                          <div
                            key={index}
                            className="flex items-start gap-3 rounded-xl border border-white/5 bg-black/20 p-4"
                          >

                            <CheckCircle2
                              size={16}
                              className="mt-0.5 shrink-0 text-emerald-400"
                            />

                            <p className="text-sm text-zinc-500">
                              {
                                certification
                              }
                            </p>

                          </div>

                        ),
                      )}

                  </div>

                </div>
              )}

            {/* ==================================================
                NEXT STEP
            =================================================== */}

            <div className="rounded-3xl border border-indigo-400/20 bg-indigo-500/[0.05] p-6 md:p-8">

              <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">

                <div>

                  <div className="flex items-center gap-2 text-indigo-400">

                    <Sparkles
                      size={17}
                    />

                    <span className="text-xs font-semibold uppercase tracking-[0.15em]">
                      Next step
                    </span>

                  </div>

                  <h2 className="mt-3 text-xl font-semibold">
                    Ready to analyze an opportunity?
                  </h2>

                  <p className="mt-2 max-w-xl text-sm leading-6 text-zinc-600">
                    Add a job description and Career Agent
                    will compare it with your profile and
                    resume.
                  </p>

                </div>

                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      "/jobs/analyze",
                    )
                  }
                  className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-500 px-6 py-3.5 text-sm font-semibold transition hover:bg-indigo-400 hover:shadow-xl hover:shadow-indigo-500/20"
                >

                  Analyze a job

                  <ArrowRight
                    size={17}
                  />

                </button>

              </div>

            </div>

          </section>
        )}

        {/* ======================================================
            EMPTY STATE HELP
        ======================================================= */}

        {!resume && (
          <div className="mt-6 grid gap-4 md:grid-cols-3">

            {[
              {
                title:
                  "Structured extraction",
                description:
                  "Skills, experience, projects, education and certifications.",
              },
              {
                title:
                  "AI understanding",
                description:
                  "Your resume becomes structured career information.",
              },
              {
                title:
                  "Job-ready intelligence",
                description:
                  "Use the parsed information for future JD analysis.",
              },
            ].map(
              (item) => (

                <div
                  key={item.title}
                  className="rounded-2xl border border-white/5 bg-white/[0.015] p-5"
                >

                  <h3 className="text-sm font-semibold">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-xs leading-5 text-zinc-700">
                    {item.description}
                  </p>

                </div>

              ),
            )}

          </div>
        )}

        {/* FOOTER */}

        <div className="mt-8 flex flex-col gap-3 text-xs text-zinc-700 sm:flex-row sm:items-center sm:justify-between">

          <p>
            Your resume belongs to your authenticated Career Agent workspace.
          </p>

          <button
            type="button"
            onClick={() =>
              navigate("/dashboard")
            }
            className="flex items-center gap-2 transition hover:text-zinc-400"
          >

            Return to dashboard

            <ArrowRight
              size={13}
            />

          </button>

        </div>

      </section>

    </main>
  );
}

export default Resume;