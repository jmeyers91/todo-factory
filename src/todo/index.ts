// Pure domain logic for the todo list. No I/O lives here: callers pass the current
// list and the clock in, and get a new list back. Persistence is src/storage's job.

export interface Todo {
  id: number;
  title: string;
  done: boolean;
  createdAt: string;
}

export class TodoError extends Error {
  override name = "TodoError";
}

function nextId(todos: readonly Todo[]): number {
  return todos.reduce((max, t) => Math.max(max, t.id), 0) + 1;
}

function indexOf(todos: readonly Todo[], id: number): number {
  const index = todos.findIndex((t) => t.id === id);
  if (index === -1) throw new TodoError(`no todo with id ${id}`);
  return index;
}

export function addTodo(todos: readonly Todo[], title: string, now: Date): Todo[] {
  const trimmed = title.trim();
  if (trimmed === "") throw new TodoError("title must not be empty");
  return [...todos, { id: nextId(todos), title: trimmed, done: false, createdAt: now.toISOString() }];
}

export function completeTodo(todos: readonly Todo[], id: number): Todo[] {
  const index = indexOf(todos, id);
  return todos.map((t, i) => (i === index ? { ...t, done: true } : t));
}

export function removeTodo(todos: readonly Todo[], id: number): Todo[] {
  const index = indexOf(todos, id);
  return todos.filter((_, i) => i !== index);
}

export type ListFilter = "all" | "open" | "done";

export function listTodos(todos: readonly Todo[], filter: ListFilter = "all"): Todo[] {
  switch (filter) {
    case "open":
      return todos.filter((t) => !t.done);
    case "done":
      return todos.filter((t) => t.done);
    case "all":
      return [...todos];
  }
}
