import type { SkillFile } from "@/lib/api";

import type { LocalFile, LocalSkill, LocalSkillStore } from "./local-skills";

const DATABASE = "my-skills-directory";
const VERSION = 1;
const SKILLS = "skills";
const FILES = "files";

type FileRecord = LocalFile & { skill: string };

/** Every file key of one skill: arrays sort after strings, so `[name, []]` closes the range. */
const filesOf = (name: string) => IDBKeyRange.bound([name], [name, []]);

function unavailable(): Error {
  const error = new Error("This browser's storage isn't available.");
  error.name = "StorageUnavailableError";
  return error;
}

function open(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") return Promise.reject(unavailable());
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE, VERSION);
    request.addEventListener("upgradeneeded", () => {
      request.result.createObjectStore(SKILLS, { keyPath: "name" });
      request.result.createObjectStore(FILES, { keyPath: ["skill", "path"] });
    });
    request.addEventListener("success", () => {
      const database = request.result;
      database.addEventListener("versionchange", () => database.close());
      resolve(database);
    });
    request.addEventListener("error", () => reject(request.error ?? unavailable()));
  });
}

/**
 * One transaction over both stores. `run` queues its requests and returns how to read their results,
 * which happens once the transaction has completed: only then is a write really saved. Nothing may be
 * awaited inside `run`, or the transaction commits by itself.
 */
async function transaction<T>(mode: IDBTransactionMode, run: (tx: IDBTransaction) => () => T): Promise<T> {
  const database = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = database.transaction([SKILLS, FILES], mode);
      const result = run(tx);
      tx.addEventListener("complete", () => resolve(result()));
      tx.addEventListener("abort", () => reject(tx.error ?? unavailable()));
    });
  } finally {
    database.close();
  }
}

export class IndexedDbSkillStore implements LocalSkillStore {
  list(): Promise<LocalSkill[]> {
    return transaction("readonly", (tx) => {
      const request = tx.objectStore(SKILLS).getAll();
      return () => request.result as LocalSkill[];
    });
  }

  get(name: string): Promise<{ skill: LocalSkill; files: SkillFile[] } | null> {
    return transaction("readonly", (tx) => {
      const skill = tx.objectStore(SKILLS).get(name);
      const files = tx.objectStore(FILES).getAll(filesOf(name));
      return () =>
        skill.result
          ? {
              skill: skill.result as LocalSkill,
              files: (files.result as FileRecord[]).map(({ path, size }) => ({ path, size })),
            }
          : null;
    });
  }

  file(name: string, path: string): Promise<ArrayBuffer | null> {
    return transaction("readonly", (tx) => {
      const request = tx.objectStore(FILES).get([name, path]);
      return () => (request.result as FileRecord | undefined)?.data ?? null;
    });
  }

  put(skill: LocalSkill, files: LocalFile[]): Promise<void> {
    return transaction("readwrite", (tx) => {
      const store = tx.objectStore(FILES);
      store.delete(filesOf(skill.name));
      for (const file of files) store.put({ ...file, skill: skill.name } satisfies FileRecord);
      tx.objectStore(SKILLS).put(skill);
      return () => undefined;
    });
  }

  remove(name: string): Promise<void> {
    return transaction("readwrite", (tx) => {
      tx.objectStore(SKILLS).delete(name);
      tx.objectStore(FILES).delete(filesOf(name));
      return () => undefined;
    });
  }
}
