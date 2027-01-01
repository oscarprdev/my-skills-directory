import { ApiUnavailable } from "@/components/api-unavailable";

/** Shown when Auth Manager can't be asked who is signed in. The cookie is kept, so retrying is enough. */
export function SessionUnavailable() {
  return (
    <ApiUnavailable
      title="Can't check your sign-in"
      message="The sign-in service didn't answer. You haven't been signed out. Try again in a moment."
    />
  );
}
