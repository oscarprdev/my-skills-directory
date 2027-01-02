import { Search01Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";

import { StateMessage } from "@/components/state-message";
import { Button } from "@/components/ui/button";

export default function UserNotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-5">
      <StateMessage
        icon={Search01Icon}
        title="Nothing here"
        description="This user doesn't exist or hasn't published anything."
        action={
          <Button variant="secondary" render={<Link href="/users" />}>
            Back to users
          </Button>
        }
      />
    </main>
  );
}
