import { describe, expect, it } from "vitest";

import { ApiError, type CheckReport } from "./api";
import { CHANGED_NOTICE, publishReducer, type PublishState } from "./publish-flow";

const report = (revision: string, ok = true): CheckReport => ({ ok, revision, findings: [], truncated: false });
const publishing: PublishState = { step: "publishing", report: report("r1") };

describe("publishReducer", () => {
  it("asks for a new review when the skill changed since the check", () => {
    const error = new ApiError(409, "changed", "changed", report("r2"));
    expect(publishReducer(publishing, { type: "failed", error })).toEqual({
      step: "ready",
      report: report("r2"),
      notice: CHANGED_NOTICE,
    });
  });

  it("blocks an unsafe skill with the new report", () => {
    const error = new ApiError(422, "blocked", "unsafe", report("", false));
    expect(publishReducer(publishing, { type: "failed", error })).toEqual({
      step: "blocked",
      report: report("", false),
    });
  });

  it("shows what a 502 says: the API or the sign-in service may be down", () => {
    const error = new ApiError(502, "Can't reach the API.");
    expect(publishReducer(publishing, { type: "failed", error })).toMatchObject({
      step: "failed",
      message: "Can't reach the API.",
      retry: true,
    });
  });
});
