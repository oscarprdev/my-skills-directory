// The steps of publishing a skill. The API decides what is safe: this only shows its answer, and never
// publishes a revision the person has not reviewed.

import { ApiError, type CheckReport, type Skill, type SkillDetail } from "@/lib/api";

export type PublishState =
  | { step: "checking" }
  | { step: "blocked"; report: CheckReport }
  | { step: "ready"; report: CheckReport; notice?: string }
  | { step: "publishing"; report: CheckReport }
  | { step: "done" }
  | { step: "failed"; message: string; retry: boolean; signIn: boolean };

export type PublishEvent =
  | { type: "check" }
  | { type: "checked"; report: CheckReport }
  | { type: "publish" }
  | { type: "published" }
  | { type: "failed"; error: unknown };

export const CHANGED_NOTICE = "The skill changed since the check. Review it again.";

function reviewed(report: CheckReport, notice?: string): PublishState {
  return report.ok ? { step: "ready", report, notice } : { step: "blocked", report };
}

function failed(message: string, retry = true, signIn = false): PublishState {
  return { step: "failed", message, retry, signIn };
}

function failure(error: unknown): PublishState {
  if (!(error instanceof ApiError)) return failed("Couldn't publish the skill. Try again.");
  if (error.code === "unsafe" && error.report) return { step: "blocked", report: error.report };
  if (error.code === "changed" && error.report) return reviewed(error.report, CHANGED_NOTICE);
  if (error.code === "limit") {
    return failed("You've reached the limit of published skills. Unpublish one, then try again.", false);
  }
  if (error.status === 401) return failed("Your session ended. Sign in to publish.", false, true);
  if (error.status === 404) return failed("This skill isn't in your account any more.", false);
  if (error.status === 502) return failed("The sign-in service didn't answer. Try again in a moment.");
  return failed(error.message);
}

export function publishReducer(state: PublishState, event: PublishEvent): PublishState {
  switch (event.type) {
    case "check":
      return { step: "checking" };
    case "checked":
      return reviewed(event.report);
    case "publish":
      // Only what was just reviewed can be published, and only once at a time.
      return state.step === "ready" ? { step: "publishing", report: state.report } : state;
    case "published":
      return { step: "done" };
    case "failed":
      return failure(event.error);
  }
}

/** What the publish action is called for a skill, or null when there is nothing new to publish. */
export function publishLabel(skill: Skill | SkillDetail): string | null {
  if (!skill.publication) return "Publish";
  // Only the detail endpoint says whether the published copy is behind.
  if (!("hasUnpublishedChanges" in skill)) return "Publish again";
  return skill.hasUnpublishedChanges ? "Publish changes" : null;
}
