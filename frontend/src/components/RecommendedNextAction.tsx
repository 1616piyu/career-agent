import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Sparkles,
  UserRound,
} from "lucide-react";
import { Link } from "react-router-dom";

type RecommendedNextActionProps = {
  hasProfile?: boolean;
  hasResume?: boolean;
  analyzedJobs?: number;
};

function RecommendedNextAction({
  hasProfile = true,
  hasResume = true,
  analyzedJobs = 0,
}: RecommendedNextActionProps) {
  let title = "Analyze your next opportunity";
  let description =
    "Paste a job description to understand your ATS compatibility, role fit, strengths, and skill gaps.";
  let buttonText = "Analyze a job";
  let buttonPath = "/jobs/analyze";
  let icon = <Sparkles size={20} />;

  /*
   * Decide the most useful action based on the user's
   * actual career workspace state.
   */

  if (!hasProfile) {
    title = "Complete your career profile";
    description =
      "Add your professional information so Career Agent can personalize your job analysis and applications.";
    buttonText = "Complete profile";
    buttonPath = "/profile";
    icon = <UserRound size={20} />;
  } else if (!hasResume) {
    title = "Upload your resume";
    description =
      "Upload your current resume so Career Agent can compare your real experience with job requirements.";
    buttonText = "Upload resume";
    buttonPath = "/resume";
    icon = <FileText size={20} />;
  } else if (analyzedJobs > 0) {
    title = "Analyze another opportunity";
    description =
      "Your profile and resume are ready. Compare another job to find your strongest opportunity.";
    buttonText = "Analyze a job";
    buttonPath = "/jobs/analyze";
    icon = <Sparkles size={20} />;
  }

  return (
    <section className="rounded-3xl border border-indigo-400/15 bg-indigo-500/[0.06] p-5 sm:p-6">

      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

        {/* LEFT */}

        <div className="flex items-start gap-4">

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-300">
            {icon}
          </div>

          <div>

            <div className="flex items-center gap-2">

              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-300">
                Recommended next step
              </span>

              {hasProfile && hasResume && (
                <CheckCircle2
                  size={14}
                  className="text-emerald-400"
                />
              )}

            </div>

            <h2 className="mt-1.5 text-base font-semibold text-white sm:text-lg">
              {title}
            </h2>

            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-zinc-500">
              {description}
            </p>

          </div>

        </div>


        {/* BUTTON */}

        <Link
          to={buttonPath}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400 hover:shadow-lg hover:shadow-indigo-500/10"
        >

          {buttonText}

          <ArrowRight size={16} />

        </Link>

      </div>

    </section>
  );
}

export default RecommendedNextAction;