"use client";

import { FormEvent, useEffect, useState } from "react";

type Task = {
  id: string;
  title: string;
  done: boolean;
};

const STORAGE_KEY = "todo-app:tasks";

// 保存データが壊れていても画面が落ちないように、正しい形のタスクだけを使う
function isTask(value: unknown): value is Task {
  if (typeof value !== "object" || value === null) return false;
  const t = value as Record<string, unknown>;
  return typeof t.id === "string" && typeof t.title === "string" && typeof t.done === "boolean";
}

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [input, setInput] = useState("");
  const [loaded, setLoaded] = useState(false);

  // ブラウザに保存したタスクを読み込む
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed: unknown = saved ? JSON.parse(saved) : [];
      if (Array.isArray(parsed)) setTasks(parsed.filter(isTask));
    } catch {}
    setLoaded(true);
  }, []);

  // 変更があるたびに保存する
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {}
  }, [tasks, loaded]);

  const addTask = (e: FormEvent) => {
    e.preventDefault();
    const title = input.trim();
    if (!title) return;
    setTasks((prev) => [{ id: crypto.randomUUID(), title, done: false }, ...prev]);
    setInput("");
  };

  const toggleTask = (id: string) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const deleteTask = (id: string) => setTasks((prev) => prev.filter((t) => t.id !== id));

  const remaining = tasks.filter((t) => !t.done).length;

  return (
    <main className="container">
      <header className="header">
        <h1>To Do</h1>
        <p className="count">
          {tasks.length === 0 ? "タスクはありません" : `残り ${remaining} 件`}
        </p>
      </header>

      <form className="add" onSubmit={addTask}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="新しいタスク"
          aria-label="新しいタスク"
          enterKeyHint="done"
        />
        <button type="submit" disabled={!input.trim()} aria-label="追加">
          追加
        </button>
      </form>

      {tasks.length > 0 && (
        <ul className="list">
          {tasks.map((task) => (
            <li key={task.id} className={task.done ? "item done" : "item"}>
              <button
                className="check"
                onClick={() => toggleTask(task.id)}
                aria-label={task.done ? "未完了に戻す" : "完了にする"}
              >
                {task.done && (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M6 12.5l4 4 8-9" />
                  </svg>
                )}
              </button>
              <span className="title">{task.title}</span>
              <button
                className="delete"
                onClick={() => deleteTask(task.id)}
                aria-label="削除"
              >
                削除
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
