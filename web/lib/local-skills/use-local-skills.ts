import { useSyncExternalStore } from "react";

import { IndexedDbSkillStore } from "./indexed-db";
import { LocalSkills, type LocalSkill } from "./local-skills";

export type LocalSkillsState =
  | { status: "loading" }
  | { status: "ready"; skills: LocalSkill[] }
  | { status: "error"; message: string };

const LOADING: LocalSkillsState = { status: "loading" };

let state: LocalSkillsState = LOADING;
let latest = 0;
let channel: BroadcastChannel | null = null;
const listeners = new Set<() => void>();

/** The skills of this browser. Every write through it updates this tab and the others. */
export const localSkills = new LocalSkills(new IndexedDbSkillStore(), () => {
  void reload();
  otherTabs()?.postMessage("changed");
});

function otherTabs(): BroadcastChannel | null {
  if (!channel && typeof BroadcastChannel !== "undefined") {
    channel = new BroadcastChannel("local-skills");
    channel.addEventListener("message", () => void reload());
  }
  return channel;
}

async function reload(): Promise<void> {
  const request = ++latest;
  const next = await localSkills.list().then(
    (skills): LocalSkillsState => ({ status: "ready", skills }),
    (error: Error): LocalSkillsState => ({ status: "error", message: error.message }),
  );
  // A slower, older read must not overwrite a newer one.
  if (request !== latest) return;
  state = next;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  otherTabs();
  if (listeners.size === 1) void reload();
  return () => {
    listeners.delete(listener);
  };
}

/** Loading on the server and on the first client render, so hydration matches. */
export function useLocalSkills(): LocalSkillsState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => LOADING,
  );
}
