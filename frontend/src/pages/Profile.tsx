import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Globe,
  Loader2,
  LockKeyhole,
  MapPin,
  Phone,
  Save,
  Sparkles,
  Target,
  UserRound,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";

interface ProfileData {
  id?: string;
  user_id?: string;
  full_name: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  portfolio: string;
  target_role: string;
  summary: string;
}

const emptyProfile: ProfileData = {
  full_name: "",
  phone: "",
  location: "",
  linkedin: "",
  github: "",
  portfolio: "",
  target_role: "",
  summary: "",
};

function Profile() {
  const navigate = useNavigate();

  const [profile, setProfile] =
    useState<ProfileData>(emptyProfile);

  const [accountEmail, setAccountEmail] =
    useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [exists, setExists] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ============================================================
  // LOAD ACCOUNT + PROFILE
  // ============================================================

  useEffect(() => {
    async function loadProfile() {
      const token =
        localStorage.getItem("career_agent_token") ||
        localStorage.getItem("token");

      if (!token) {
        navigate("/login", {
          replace: true,
        });
        return;
      }

      try {
        // --------------------------------------------------------
        // Load authenticated account
        // --------------------------------------------------------

        const userResponse =
          await api.get("/users/me");

        const userData = userResponse.data;

        setAccountEmail(
          userData?.email ?? "",
        );

        // --------------------------------------------------------
        // Load career profile
        // --------------------------------------------------------

        try {
          const response =
            await api.get("/profile/me");

          const data = response.data;

          setProfile({
            id: data.id,
            user_id: data.user_id,
            full_name: data.full_name ?? "",
            phone: data.phone ?? "",
            location: data.location ?? "",
            linkedin: data.linkedin ?? "",
            github: data.github ?? "",
            portfolio: data.portfolio ?? "",
            target_role: data.target_role ?? "",
            summary: data.summary ?? "",
          });

          setExists(true);
        } catch (profileError: any) {
          const status =
            profileError?.response?.status;

          // A new account may not have a profile yet.
          if (status === 404) {
            setExists(false);
          } else {
            console.error(profileError);

            setError(
              "Unable to load your career profile.",
            );
          }
        }
      } catch (err: any) {
        console.error(err);

        if (err?.response?.status === 401) {
          localStorage.removeItem(
            "career_agent_token",
          );

          localStorage.removeItem("token");

          navigate("/login", {
            replace: true,
          });

          return;
        }

        setError(
          "Unable to load your account information.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [navigate]);

  // ============================================================
  // UPDATE FIELD
  // ============================================================

  function updateField(
    field: keyof ProfileData,
    value: string,
  ) {
    setProfile((current) => ({
      ...current,
      [field]: value,
    }));

    setError("");
    setSuccess("");
  }

  // ============================================================
  // VALIDATION
  // ============================================================

  function validateProfile(): boolean {
    if (!profile.full_name.trim()) {
      setError(
        "Please enter your full name.",
      );

      return false;
    }

    if (
      profile.linkedin &&
      !profile.linkedin.startsWith("http")
    ) {
      setError(
        "LinkedIn URL should start with https://",
      );

      return false;
    }

    if (
      profile.github &&
      !profile.github.startsWith("http")
    ) {
      setError(
        "GitHub URL should start with https://",
      );

      return false;
    }

    if (
      profile.portfolio &&
      !profile.portfolio.startsWith("http")
    ) {
      setError(
        "Portfolio URL should start with https://",
      );

      return false;
    }

    return true;
  }

  // ============================================================
  // SAVE PROFILE
  // ============================================================

  async function handleSubmit(
    event: FormEvent,
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!validateProfile()) {
      return;
    }

    setSaving(true);

    /*
     * IMPORTANT:
     *
     * accountEmail is intentionally NOT included.
     *
     * The email belongs to the authenticated account.
     * The existing profile API remains unchanged.
     */

    const payload = {
      full_name:
        profile.full_name.trim(),

      phone:
        profile.phone.trim() || null,

      location:
        profile.location.trim() || null,

      linkedin:
        profile.linkedin.trim() || null,

      github:
        profile.github.trim() || null,

      portfolio:
        profile.portfolio.trim() || null,

      target_role:
        profile.target_role.trim() || null,

      summary:
        profile.summary.trim() || null,
    };

    try {
      let response;

      if (exists) {
        response = await api.put(
          "/profile/me",
          payload,
        );
      } else {
        response = await api.post(
          "/profile",
          payload,
        );
      }

      const data = response.data;

      setProfile({
        id: data.id,
        user_id: data.user_id,
        full_name: data.full_name ?? "",
        phone: data.phone ?? "",
        location: data.location ?? "",
        linkedin: data.linkedin ?? "",
        github: data.github ?? "",
        portfolio: data.portfolio ?? "",
        target_role: data.target_role ?? "",
        summary: data.summary ?? "",
      });

      setExists(true);

      setSuccess(
        "Your career profile has been saved successfully.",
      );
    } catch (err: any) {
      console.error(err);

      const detail =
        err?.response?.data?.detail;

      if (Array.isArray(detail)) {
        setError(
          detail
            .map(
              (item: any) => item.msg,
            )
            .join(", "),
        );
      } else {
        setError(
          detail ||
            "Unable to save your profile. Please try again.",
        );
      }
    } finally {
      setSaving(false);
    }
  }

  // ============================================================
  // LOADING SCREEN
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
            Loading your profile
          </h2>

          <p className="mt-2 text-sm text-zinc-600">
            Preparing your career workspace...
          </p>

        </div>

      </main>
    );
  }

  // ============================================================
  // MAIN UI
  // ============================================================

  return (
    <main className="min-h-screen bg-[#050507] text-white">

      {/* Background */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">

        <div className="absolute left-[-10%] top-[-10%] h-[500px] w-[500px] rounded-full bg-indigo-600/10 blur-[160px]" />

        <div className="absolute right-[-10%] top-[20%] h-[500px] w-[500px] rounded-full bg-violet-600/10 blur-[160px]" />

      </div>


      {/* Page */}

      <section className="relative z-10 mx-auto max-w-6xl px-5 py-8 sm:px-6 lg:py-12">

        {/* Header */}

        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">

          <div>

            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-3.5 py-2 text-xs font-medium text-indigo-300">

              <Sparkles size={14} />

              Career Profile

            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Build your career identity.
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-500 sm:text-base">
              Keep your professional information organized so
              Career Agent can personalize your job analysis and
              application documents.
            </p>

          </div>


          <button
            type="button"
            onClick={() =>
              navigate("/dashboard")
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-medium text-zinc-400 transition hover:bg-white/5 hover:text-white"
          >

            <ArrowLeft size={16} />

            Dashboard

          </button>

        </div>


        {/* Error */}

        {error && (
          <div className="mb-6 rounded-2xl border border-red-400/20 bg-red-400/5 px-5 py-4 text-sm text-red-300">
            {error}
          </div>
        )}


        {/* Success */}

        {success && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-400/5 px-5 py-4 text-sm text-emerald-300">

            <CheckCircle2 size={18} />

            {success}

          </div>
        )}


        <form
          onSubmit={handleSubmit}
          className="grid gap-6 lg:grid-cols-[1fr_340px]"
        >

          {/* ==================================================
              MAIN
             ================================================== */}

          <div className="space-y-6">

            {/* PERSONAL INFORMATION */}

            <section className="rounded-3xl border border-white/10 bg-white/[0.025] p-5 sm:p-6 md:p-8">

              <div className="mb-7">

                <div className="flex items-center gap-3">

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
                    <UserRound size={19} />
                  </div>

                  <div>

                    <h2 className="font-semibold">
                      Personal information
                    </h2>

                    <p className="mt-1 text-xs text-zinc-600">
                      Your account and basic professional information.
                    </p>

                  </div>

                </div>

              </div>


              <div className="grid gap-5 md:grid-cols-2">

                {/* FULL NAME */}

                <div className="md:col-span-2">

                  <label className="text-sm font-medium text-zinc-400">

                    Full name

                    <span className="ml-1 text-indigo-400">
                      *
                    </span>

                  </label>

                  <input
                    type="text"
                    required
                    value={profile.full_name}
                    onChange={(event) =>
                      updateField(
                        "full_name",
                        event.target.value,
                      )
                    }
                    placeholder="Your full name"
                    autoComplete="name"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-700 focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/10"
                  />

                </div>


                {/* ACCOUNT EMAIL */}

                <div className="md:col-span-2">

                  <label className="flex items-center gap-2 text-sm font-medium text-zinc-400">

                    <LockKeyhole size={14} />

                    Account email

                  </label>

                  <div className="relative mt-2">

                    <input
                      type="email"
                      value={accountEmail}
                      readOnly
                      aria-readonly="true"
                      placeholder="Your account email"
                      autoComplete="email"
                      className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3.5 pr-32 text-sm text-zinc-400 outline-none"
                    />

                    <span className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-emerald-400/15 bg-emerald-400/5 px-2 py-1 text-[10px] font-medium text-emerald-400">
                      Account email
                    </span>

                  </div>

                  <p className="mt-2 text-xs leading-5 text-zinc-700">
                    This is the email connected to your Career Agent
                    account. It is read-only here.
                  </p>

                </div>


                {/* PHONE */}

                <div>

                  <label className="flex items-center gap-2 text-sm font-medium text-zinc-400">

                    <Phone size={14} />

                    Phone

                  </label>

                  <input
                    type="tel"
                    value={profile.phone}
                    onChange={(event) =>
                      updateField(
                        "phone",
                        event.target.value,
                      )
                    }
                    placeholder="+91 98765 43210"
                    autoComplete="tel"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-700 focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/10"
                  />

                </div>


                {/* LOCATION */}

                <div>

                  <label className="flex items-center gap-2 text-sm font-medium text-zinc-400">

                    <MapPin size={14} />

                    Location

                  </label>

                  <input
                    type="text"
                    value={profile.location}
                    onChange={(event) =>
                      updateField(
                        "location",
                        event.target.value,
                      )
                    }
                    placeholder="Bengaluru, India"
                    autoComplete="address-level2"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-700 focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/10"
                  />

                </div>

              </div>

            </section>


            {/* PROFESSIONAL DIRECTION */}

            <section className="rounded-3xl border border-white/10 bg-white/[0.025] p-5 sm:p-6 md:p-8">

              <div className="mb-7 flex items-center gap-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                  <Target size={19} />
                </div>

                <div>

                  <h2 className="font-semibold">
                    Professional direction
                  </h2>

                  <p className="mt-1 text-xs text-zinc-600">
                    Tell Career Agent where you want your career to go.
                  </p>

                </div>

              </div>


              <div className="space-y-5">

                {/* TARGET ROLE */}

                <div>

                  <label className="text-sm font-medium text-zinc-400">
                    Target role
                  </label>

                  <input
                    type="text"
                    value={profile.target_role}
                    onChange={(event) =>
                      updateField(
                        "target_role",
                        event.target.value,
                      )
                    }
                    placeholder="e.g. AI/ML Engineer"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-700 focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/10"
                  />

                  <p className="mt-2 text-xs text-zinc-700">
                    You can enter multiple target roles, for example:
                    AI Engineer, ML Engineer, Data Scientist.
                  </p>

                </div>


                {/* SUMMARY */}

                <div>

                  <label className="text-sm font-medium text-zinc-400">
                    Professional summary
                  </label>

                  <textarea
                    rows={6}
                    value={profile.summary}
                    onChange={(event) =>
                      updateField(
                        "summary",
                        event.target.value,
                      )
                    }
                    placeholder="Briefly describe your background, strengths, interests and career goals..."
                    className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm leading-6 text-white outline-none transition placeholder:text-zinc-700 focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/10"
                  />

                  <div className="mt-2 flex justify-end text-xs text-zinc-700">
                    {profile.summary.length} characters
                  </div>

                </div>

              </div>

            </section>


            {/* PROFESSIONAL LINKS */}

            <section className="rounded-3xl border border-white/10 bg-white/[0.025] p-5 sm:p-6 md:p-8">

              <div className="mb-7 flex items-center gap-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
                  <Globe size={19} />
                </div>

                <div>

                  <h2 className="font-semibold">
                    Professional links
                  </h2>

                  <p className="mt-1 text-xs text-zinc-600">
                    Add links recruiters can use to learn more about you.
                  </p>

                </div>

              </div>


              <div className="space-y-5">

                {/* LINKEDIN */}

                <div>

                  <label className="text-sm font-medium text-zinc-400">
                    LinkedIn
                  </label>

                  <input
                    type="url"
                    value={profile.linkedin}
                    onChange={(event) =>
                      updateField(
                        "linkedin",
                        event.target.value,
                      )
                    }
                    placeholder="https://linkedin.com/in/your-profile"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-700 focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/10"
                  />

                </div>


                {/* GITHUB */}

                <div>

                  <label className="text-sm font-medium text-zinc-400">
                    GitHub
                  </label>

                  <input
                    type="url"
                    value={profile.github}
                    onChange={(event) =>
                      updateField(
                        "github",
                        event.target.value,
                      )
                    }
                    placeholder="https://github.com/your-username"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-700 focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/10"
                  />

                </div>


                {/* PORTFOLIO */}

                <div>

                  <label className="text-sm font-medium text-zinc-400">
                    Portfolio
                  </label>

                  <input
                    type="url"
                    value={profile.portfolio}
                    onChange={(event) =>
                      updateField(
                        "portfolio",
                        event.target.value,
                      )
                    }
                    placeholder="https://yourportfolio.com"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-700 focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/10"
                  />

                </div>

              </div>

            </section>


            {/* ACTIONS */}

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

              <button
                type="button"
                onClick={() =>
                  navigate("/dashboard")
                }
                className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-5 py-3.5 text-sm font-medium text-zinc-400 transition hover:bg-white/5 hover:text-white"
              >

                <ArrowLeft size={16} />

                Back to dashboard

              </button>


              <button
                type="submit"
                disabled={saving}
                className="flex items-center justify-center gap-2 rounded-xl bg-indigo-500 px-7 py-3.5 text-sm font-semibold transition hover:bg-indigo-400 hover:shadow-xl hover:shadow-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-60"
              >

                {saving ? (
                  <>
                    <Loader2
                      size={17}
                      className="animate-spin"
                    />

                    Saving profile...
                  </>
                ) : (
                  <>
                    <Save size={17} />

                    {exists
                      ? "Update profile"
                      : "Save profile"}

                    <ArrowRight size={16} />
                  </>
                )}

              </button>

            </div>

          </div>


          {/* ==================================================
              RIGHT SIDEBAR
             ================================================== */}

          <aside className="space-y-6">

            {/* WHY PROFILE MATTERS */}

            <div className="rounded-3xl border border-indigo-400/20 bg-indigo-500/[0.06] p-6">

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
                <BrainCircuit size={21} />
              </div>

              <h3 className="mt-5 font-semibold">
                Why your profile matters
              </h3>

              <p className="mt-3 text-sm leading-6 text-zinc-500">
                Career Agent combines your profile with your resume
                and job descriptions to build a more complete picture
                of your career fit.
              </p>

              <div className="mt-6 space-y-3">

                {[
                  "Personalized role matching",
                  "Better resume optimization",
                  "Relevant skill-gap analysis",
                  "Job-specific recommendations",
                ].map((item) => (

                  <div
                    key={item}
                    className="flex items-center gap-2 text-xs text-zinc-500"
                  >

                    <CheckCircle2
                      size={14}
                      className="shrink-0 text-emerald-400"
                    />

                    {item}

                  </div>

                ))}

              </div>

            </div>


            {/* ACCOUNT EMAIL */}

            <div className="rounded-3xl border border-white/10 bg-white/[0.025] p-6">

              <div className="flex items-center gap-3">

                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                  <LockKeyhole size={17} />
                </div>

                <div>

                  <h3 className="text-sm font-semibold">
                    Account email
                  </h3>

                  <p className="mt-1 text-[11px] text-zinc-600">
                    Used for your Career Agent account
                  </p>

                </div>

              </div>

              <p className="mt-4 break-all text-sm text-zinc-400">
                {accountEmail ||
                  "Account email unavailable"}
              </p>

              <p className="mt-3 text-xs leading-5 text-zinc-700">
                Your account email is protected and cannot be
                changed from this profile screen.
              </p>

            </div>


            {/* PRIVACY */}

            <div className="rounded-3xl border border-white/5 bg-white/[0.02] p-6">

              <h3 className="text-sm font-semibold">
                Your information
              </h3>

              <p className="mt-3 text-xs leading-6 text-zinc-600">
                Your profile is linked to your authenticated Career
                Agent account. Other users cannot access your career
                information.
              </p>

            </div>

          </aside>

        </form>

      </section>

    </main>
  );
}

export default Profile;