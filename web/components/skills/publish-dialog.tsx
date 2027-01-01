"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useReducer, useRef, type RefObject } from "react";
import { toast } from "sonner";

import { FindingList } from "@/components/skills/finding-list";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { browserApi, type CheckReport, type Skill } from "@/lib/api";
import { pluralize } from "@/lib/format";
import { publishReducer } from "@/lib/publish-flow";
import { categoryOf } from "@/lib/skills-query";

type Props = {
  skill: Skill;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function PublishDialog({ skill, open, onOpenChange }: Props) {
  // Closing mid-publish would hide the outcome.
  const publishingRef = useRef(false);

  return (
    <Dialog open={open} onOpenChange={(next) => !publishingRef.current && onOpenChange(next)}>
      <DialogContent showCloseButton={false} className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
        {/* A child component so the check runs every time the dialog opens. */}
        <PublishFlow skill={skill} publishingRef={publishingRef} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function PublishFlow({
  skill,
  publishingRef,
  onDone,
}: {
  skill: Skill;
  publishingRef: RefObject<boolean>;
  onDone: () => void;
}) {
  const router = useRouter();
  const [state, dispatch] = useReducer(publishReducer, { step: "checking" });
  const checking = state.step === "checking";

  // Runs when the dialog opens and again on each new check.
  useEffect(() => {
    if (!checking) return;
    // Set when the dialog closes meanwhile, so a late answer is ignored.
    let stale = false;
    browserApi.checkPublish(skill.name).then(
      (report) => !stale && dispatch({ type: "checked", report }),
      (error: unknown) => !stale && dispatch({ type: "failed", error }),
    );
    return () => {
      stale = true;
    };
  }, [skill.name, checking]);

  function check() {
    dispatch({ type: "check" });
  }

  async function publish(report: CheckReport) {
    publishingRef.current = true;
    dispatch({ type: "publish" });
    try {
      await browserApi.publish(skill.name, report.revision);
    } catch (error) {
      dispatch({ type: "failed", error });
      return;
    } finally {
      publishingRef.current = false;
    }
    dispatch({ type: "published" });
    toast.success(`Published “${skill.name}”`);
    onDone();
    router.refresh();
  }

  const title = state.step === "blocked" ? `“${skill.name}” can't be published` : `Publish “${skill.name}”`;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <DialogHeader>
        <DialogTitle className="leading-snug break-all">{title}</DialogTitle>
        <DialogDescription className="text-pretty">
          {state.step === "blocked"
            ? "The safety check found problems. Fix them in the skill, import it again, then check again."
            : "Anyone can view and install a published skill, signed in or not."}
        </DialogDescription>
      </DialogHeader>

      {state.step === "checking" && (
        <p role="status" className="flex items-center gap-2 text-muted-foreground">
          <Spinner />
          Checking the skill
        </p>
      )}

      {state.step === "blocked" && <Blocked report={state.report} />}

      {(state.step === "ready" || state.step === "publishing") && (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
          {state.step === "ready" && state.notice && (
            <p role="alert" className="text-pretty text-warning">
              {state.notice}
            </p>
          )}
          {state.report.findings.length > 0 && (
            <section className="flex flex-col gap-2">
              <h3 className="font-medium">Everyone will see these</h3>
              <FindingList findings={state.report.findings} truncated={state.report.truncated} />
            </section>
          )}
          <section className="flex flex-col gap-2">
            <h3 className="font-medium">What becomes public</h3>
            <ul className="flex list-disc flex-col gap-1 ps-5 text-muted-foreground">
              <li className="break-all">Name: {skill.name}</li>
              <li className="break-words">Description: {skill.description || "none"}</li>
              <li className="break-words">Category: {categoryOf(skill)}</li>
              <li>All files ({pluralize(skill.fileCount, "file")})</li>
              <li>Your display name</li>
            </ul>
          </section>
        </div>
      )}

      {state.step === "failed" && (
        <p role="alert" className="text-pretty text-destructive">
          {state.message}
        </p>
      )}

      <DialogFooter>
        <DialogClose render={<Button variant="ghost" />} disabled={state.step === "publishing"}>
          {state.step === "ready" || state.step === "publishing" || state.step === "checking" ? "Cancel" : "Close"}
        </DialogClose>
        {state.step === "blocked" && (
          <Button variant="secondary" onClick={check}>
            Check again
          </Button>
        )}
        {state.step === "failed" && state.retry && (
          <Button variant="secondary" onClick={check}>
            Try again
          </Button>
        )}
        {state.step === "failed" && state.signIn && <Button render={<Link href="/login" />}>Sign in</Button>}
        {(state.step === "ready" || state.step === "publishing") && (
          <Button disabled={state.step === "publishing"} onClick={() => void publish(state.report)}>
            {state.step === "publishing" && <Spinner data-icon="inline-start" />}
            Publish
          </Button>
        )}
      </DialogFooter>
    </div>
  );
}

/** What stops the publication first, then the flags. */
function Blocked({ report }: { report: CheckReport }) {
  const blocking = report.findings.filter((finding) => finding.severity === "block");
  const flags = report.findings.filter((finding) => finding.severity !== "block");

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <FindingList findings={blocking} truncated={report.truncated && flags.length === 0} />
      {flags.length > 0 && (
        <section className="flex flex-col gap-2">
          <h3 className="font-medium">Flags</h3>
          <FindingList findings={flags} truncated={report.truncated} />
        </section>
      )}
    </div>
  );
}
