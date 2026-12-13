import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { loadTodos, saveTodos, StorageError, STORE_VERSION } from "../src/storage/index.js";
import type { Todo } from "../src/todo/index.js";

let dir: string;

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "todo-storage-"));
});

afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

const sample: Todo[] = [{ id: 1, title: "a", done: false, createdAt: "2026-12-13T12:00:00.000Z" }];

describe("storage", () => {
  it("returns an empty list when the file does not exist", async () => {
    expect(await loadTodos(join(dir, "missing.json"))).toEqual([]);
  });

  it("round-trips todos through a versioned file, creating parent directories", async () => {
    const path = join(dir, "nested", "todos.json");
    await saveTodos(path, sample);
    expect(await loadTodos(path)).toEqual(sample);
    expect(JSON.parse(await readFile(path, "utf8"))).toEqual({ version: STORE_VERSION, todos: sample });
  });

  it("rejects invalid JSON", async () => {
    const path = join(dir, "bad.json");
    await writeFile(path, "{not json");
    await expect(loadTodos(path)).rejects.toThrow(StorageError);
  });

  it("rejects an unknown store version", async () => {
    const path = join(dir, "future.json");
    await writeFile(path, JSON.stringify({ version: 99, todos: [] }));
    await expect(loadTodos(path)).rejects.toThrow(/unsupported store version/);
  });

  it("rejects malformed todos", async () => {
    const path = join(dir, "malformed.json");
    await writeFile(path, JSON.stringify({ version: STORE_VERSION, todos: [{ id: "1" }] }));
    await expect(loadTodos(path)).rejects.toThrow(/malformed/);
  });
});
