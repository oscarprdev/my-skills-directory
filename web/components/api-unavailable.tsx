import { Alert02Icon } from "@hugeicons/core-free-icons";

import { RetryButton } from "@/components/retry-button";
import { StateMessage } from "@/components/state-message";

/** Shown when the skills API can't be reached or answers with an error. */
export function ApiUnavailable({ message, title = "Can't load your skills" }: { message: string; title?: string }) {
  return <StateMessage icon={Alert02Icon} title={title} description={message} action={<RetryButton />} />;
}
