import { describe, expect, it } from "vitest";
import { addTodo, completeTodo, listTodos, removeTodo, TodoError, type Todo } from "../src/todo/index.js";

const now = new Date("2026-12-13T12:00:00.000Z");

describe("addTodo", () => {
  it("appends a trimmed, open todo with the next id", () => {
    const todos = addTodo(addTodo([], "first", now), "  second  ", now);
    expect(todos).toEqual([
      { id: 1, title: "first", done: false, createdAt: "2026-12-13T12:00:00.000Z" },
      { id: 2, title: "second", done: false, createdAt: "2026-12-13T12:00:00.000Z" },
    ]);
  });

  it("never reuses the id of a removed todo below the maximum", () => {
    const todos = removeTodo(addTodo(addTodo([], "a", now), "b", now), 1);
    expect(addTodo(todos, "c", now).map((t) => t.id)).toEqual([2, 3]);
  });

  it("rejects an empty title", () => {
    expect(() => addTodo([], "   ", now)).toThrow(TodoError);
  });

  it("does not mutate its input", () => {
    const original: Todo[] = [];
    addTodo(original, "x", now);
    expect(original).toEqual([]);
  });
});

describe("completeTodo", () => {
  it("marks only the matching todo done", () => {
    const todos = completeTodo(addTodo(addTodo([], "a", now), "b", now), 2);
    expect(todos.map((t) => t.done)).toEqual([false, true]);
  });

  it("throws for an unknown id", () => {
    expect(() => completeTodo([], 7)).toThrow(TodoError);
  });
});

describe("removeTodo", () => {
  it("removes the matching todo", () => {
    const todos = removeTodo(addTodo(addTodo([], "a", now), "b", now), 1);
    expect(todos.map((t) => t.title)).toEqual(["b"]);
  });

  it("throws for an unknown id", () => {
    expect(() => removeTodo([], 1)).toThrow(TodoError);
  });
});

describe("listTodos", () => {
  const todos = completeTodo(addTodo(addTodo([], "a", now), "b", now), 1);

  it("filters by state", () => {
    expect(listTodos(todos).map((t) => t.id)).toEqual([1, 2]);
    expect(listTodos(todos, "open").map((t) => t.id)).toEqual([2]);
    expect(listTodos(todos, "done").map((t) => t.id)).toEqual([1]);
  });
});
