import { Search01Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";

import { StateMessage } from "@/components/state-message";
import { Button } from "@/components/ui/button";

export default function PublishedSkillNotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-5">
      <StateMessage
        icon={Search01Icon}
        title="This skill isn't published"
        description="It doesn't exist, or its author removed it."
        action={
          <Button variant="secondary" render={<Link href="/" />}>
            Back to skills
          </Button>
        }
      />
    </main>
  );
}
