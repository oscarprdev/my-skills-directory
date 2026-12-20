import { Alert02Icon } from "@hugeicons/core-free-icons";

import { RetryButton } from "@/components/retry-button";
import { StateMessage } from "@/components/state-message";

/** Shown when the skills API can't be reached or answers with an error. */
export function ApiUnavailable({ message }: { message: string }) {
  return (
    <StateMessage icon={Alert02Icon} title="Can't load your skills" description={message} action={<RetryButton />} />
  );
}
