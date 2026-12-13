// JSON-file persistence. This is the only module allowed to touch the filesystem
// (enforced by the architecture gate), and it is a load-bearing path in the factory
// charter because the file format holds user data.

import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import type { Todo } from "../todo/index.js";

export const STORE_VERSION = 1;

interface StoreFile {
  version: number;
  todos: Todo[];
}

export class StorageError extends Error {
  override name = "StorageError";
}

function isTodo(value: unknown): value is Todo {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "number" &&
    typeof v.title === "string" &&
    typeof v.done === "boolean" &&
    typeof v.createdAt === "string"
  );
}

export async function loadTodos(path: string): Promise<Todo[]> {
  let raw: string;
  try {
    raw = await readFile(path, "utf8");
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw err;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new StorageError(`${path} is not valid JSON`);
  }

  const file = parsed as Partial<StoreFile> | null;
  if (file?.version !== STORE_VERSION) {
    throw new StorageError(`${path} has unsupported store version ${String(file?.version)}`);
  }
  if (!Array.isArray(file.todos) || !file.todos.every(isTodo)) {
    throw new StorageError(`${path} contains malformed todos`);
  }
  return file.todos;
}

export async function saveTodos(path: string, todos: readonly Todo[]): Promise<void> {
  const file: StoreFile = { version: STORE_VERSION, todos: [...todos] };
  await mkdir(dirname(path), { recursive: true });
  // Write to a sibling temp file and rename, so a crash never leaves a half-written store.
  const tmp = `${path}.${process.pid}.tmp`;
  await writeFile(tmp, `${JSON.stringify(file, null, 2)}\n`, "utf8");
  await rename(tmp, path);
}
