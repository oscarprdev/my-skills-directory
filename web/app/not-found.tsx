import { Search01Icon } from "@hugeicons/core-free-icons";
import type { Metadata } from "next";
import Link from "next/link";

import { StateMessage } from "@/components/state-message";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Not found" };

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-5">
      <StateMessage
        icon={Search01Icon}
        title="Nothing here"
        description="That page or skill doesn't exist. It may have been renamed or deleted."
        action={
          <Button variant="secondary" render={<Link href="/" />}>
            Back to skills
          </Button>
        }
      />
    </main>
  );
}
