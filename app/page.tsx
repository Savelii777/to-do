"use client";

import { useState, useEffect } from "react";
import TodoList from "@/components/TodoList";
import PomodoroList from "@/components/PomodoroList";
import Timer from "@/components/Timer";
import type { Todo } from "@/components/TodoList";

export default function Home() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [draggedTodo, setDraggedTodo] = useState<Todo | null>(null);
  const [syncTrigger, setSyncTrigger] = useState(0);

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      if (Notification.permission === "granted") {
        setNotificationsEnabled(true);
      } else if (Notification.permission !== "denied") {
        Notification.requestPermission().then((permission) => {
          if (permission === "granted") {
            setNotificationsEnabled(true);
          }
        });
      }
    }
  }, []);

  const handleDragStart = (todo: Todo) => {
    setDraggedTodo(todo);
  };

  const handleTodoToggle = (id: string, completed: boolean) => {
    // Update both lists when a todo is toggled from either list
    const allTodosRaw = localStorage.getItem("allTodos");
    const pomodoroTodosRaw = localStorage.getItem("pomodoroTodos");

    if (allTodosRaw) {
      const allTodos = JSON.parse(allTodosRaw);
      const updatedAllTodos = allTodos.map((todo: any) =>
        todo.id === id ? { ...todo, completed } : todo
      );
      localStorage.setItem("allTodos", JSON.stringify(updatedAllTodos));
    }

    if (pomodoroTodosRaw) {
      const pomodoroTodos = JSON.parse(pomodoroTodosRaw);
      const updatedPomodoroTodos = pomodoroTodos.map((todo: any) =>
        todo.id === id ? { ...todo, completed } : todo
      );
      localStorage.setItem("pomodoroTodos", JSON.stringify(updatedPomodoroTodos));
    }

    // Trigger re-render in both components
    setSyncTrigger(prev => prev + 1);
  };

  return (
    <div className="min-h-screen py-6 px-4 lg:px-8">
      {/* Декоративные элементы фона */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-48 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-48 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-[1800px] mx-auto">
        {/* Header */}
        <header className="text-center mb-8 animate-fade-in">
          <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 mb-3">
            Focus & Flow
          </h1>
          <p className="text-slate-400 text-lg">
            Управляйте задачами • Работайте продуктивно
          </p>

          {!notificationsEnabled && (
            <div className="mt-6 mx-auto max-w-md">
              <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl px-4 py-3
                            backdrop-blur-sm animate-fade-in-up">
                <p className="text-yellow-400 text-sm">
                  💡 Включите уведомления для напоминаний о таймере
                </p>
              </div>
            </div>
          )}
        </header>

        {/* Main Content - Split View */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* Left Panel - All Tasks */}
          <div className="bg-[#13131f]/60 backdrop-blur-xl rounded-2xl p-6 border border-[#2a2a3e]
                        shadow-2xl shadow-black/20 animate-fade-in-up"
               style={{ animationDelay: '0.1s' }}>
            <TodoList onDragStart={handleDragStart} onTodoToggle={handleTodoToggle} syncTrigger={syncTrigger} />
          </div>

          {/* Right Panel - Timer & Pomodoro Session */}
          <div className="space-y-6">
            {/* Timer */}
            <div className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              <Timer notificationsEnabled={notificationsEnabled} />
            </div>

            {/* Pomodoro List */}
            <div className="bg-[#13131f]/60 backdrop-blur-xl rounded-2xl p-6 border border-[#2a2a3e]
                          shadow-2xl shadow-black/20 animate-fade-in-up"
                 style={{ animationDelay: '0.3s' }}>
              <PomodoroList draggedTodo={draggedTodo} onTodoToggle={handleTodoToggle} syncTrigger={syncTrigger} />
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-12 text-center text-slate-600 text-sm animate-fade-in"
                style={{ animationDelay: '0.4s' }}>
          <p>Перетаскивайте задачи из общего списка в текущую сессию</p>
        </footer>
      </div>
    </div>
  );
}
