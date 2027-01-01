"use client";

import { Alert02Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useEffect } from "react";

import { StateMessage } from "@/components/state-message";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-5">
      <StateMessage
        icon={Alert02Icon}
        title="Something went wrong"
        description="This page couldn't be shown. Try again, or go back to your skills."
        action={
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={() => retry()}>
              Try again
            </Button>
            <Button variant="ghost" render={<Link href="/" />}>
              Back to skills
            </Button>
          </div>
        }
      />
    </main>
  );
}
