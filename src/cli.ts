#!/usr/bin/env node
// Thin command-line wrapper: parse argv, load, apply one domain operation, save, print.

import { homedir } from "node:os";
import { join } from "node:path";
import { argv, env, exit, stderr, stdout } from "node:process";
import { loadTodos, saveTodos } from "./storage/index.js";
import { addTodo, completeTodo, listTodos, removeTodo, type ListFilter, type Todo } from "./todo/index.js";

const USAGE = `usage: todo <command>

  add <title...>     add a todo
  done <id>          mark a todo done
  rm <id>            remove a todo
  ls [open|done]     list todos (default: all)

The list is stored in $TODO_FILE (default: ~/.todo.json).`;

function storePath(): string {
  return env.TODO_FILE ?? join(homedir(), ".todo.json");
}

function parseId(arg: string | undefined): number {
  const id = Number(arg);
  if (!Number.isInteger(id) || id < 1) throw new Error(`invalid id: ${String(arg)}`);
  return id;
}

function format(todo: Todo): string {
  return `${String(todo.id).padStart(3)}  [${todo.done ? "x" : " "}]  ${todo.title}`;
}

async function run(args: readonly string[]): Promise<string> {
  const [command, ...rest] = args;
  const path = storePath();

  switch (command) {
    case "add": {
      const todos = addTodo(await loadTodos(path), rest.join(" "), new Date());
      await saveTodos(path, todos);
      const added = todos[todos.length - 1];
      return added ? `added ${format(added)}` : "";
    }
    case "done": {
      const id = parseId(rest[0]);
      await saveTodos(path, completeTodo(await loadTodos(path), id));
      return `done ${id}`;
    }
    case "rm": {
      const id = parseId(rest[0]);
      await saveTodos(path, removeTodo(await loadTodos(path), id));
      return `removed ${id}`;
    }
    case "ls": {
      const filter = (rest[0] ?? "all") as ListFilter;
      if (!["all", "open", "done"].includes(filter)) throw new Error(`invalid filter: ${filter}`);
      const todos = listTodos(await loadTodos(path), filter);
      return todos.length === 0 ? "no todos" : todos.map(format).join("\n");
    }
    default:
      return USAGE;
  }
}

run(argv.slice(2)).then(
  (out) => {
    if (out) stdout.write(`${out}\n`);
  },
  (err: unknown) => {
    stderr.write(`todo: ${err instanceof Error ? err.message : String(err)}\n`);
    exit(1);
  },
);
