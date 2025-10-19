"use client";

import { useState, useEffect } from "react";

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: Date;
}

interface TodoListProps {
  onDragStart: (todo: Todo) => void;
  onTodoToggle: (id: string, completed: boolean) => void;
  syncTrigger: number;
}

export default function TodoList({ onDragStart, onTodoToggle, syncTrigger }: TodoListProps) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputText, setInputText] = useState("");
  const [draggedItem, setDraggedItem] = useState<string | null>(null);

  // Загрузка задач из localStorage
  useEffect(() => {
    const saved = localStorage.getItem("allTodos");
    if (saved) {
      const parsed = JSON.parse(saved);
      const todosWithDates = parsed.map((todo: any) => ({
        ...todo,
        createdAt: new Date(todo.createdAt),
      }));
      setTodos(todosWithDates);
    }
  }, [syncTrigger]);

  // Сохранение задач в localStorage
  useEffect(() => {
    localStorage.setItem("allTodos", JSON.stringify(todos));
  }, [todos]);

  const addTodo = () => {
    if (inputText.trim() === "") return;

    const newTodo: Todo = {
      id: Date.now().toString(),
      text: inputText,
      completed: false,
      createdAt: new Date(),
    };

    setTodos([newTodo, ...todos]);
    setInputText("");
  };

  const toggleTodo = (id: string) => {
    const todo = todos.find(t => t.id === id);
    if (todo) {
      onTodoToggle(id, !todo.completed);
    }
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter((todo) => todo.id !== id));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      addTodo();
    }
  };

  const handleDragStart = (e: React.DragEvent, todo: Todo) => {
    setDraggedItem(todo.id);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/html", e.currentTarget.innerHTML);
    onDragStart(todo);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
  };

  const activeTodos = todos.filter(t => !t.completed);
  const completedTodos = todos.filter(t => t.completed);

  return (
    <div className="h-full flex flex-col">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 mb-4">
          📋 Все задачи
        </h2>

        <div className="relative group">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Новая задача..."
            className="w-full px-4 py-3 bg-[#1a1a2e] border border-[#2a2a3e] rounded-xl
                     text-slate-200 placeholder-slate-500
                     focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20
                     transition-all duration-300"
          />
          <button
            onClick={addTodo}
            className="absolute right-2 top-1/2 -translate-y-1/2
                     px-4 py-1.5 bg-gradient-to-r from-cyan-500 to-blue-500
                     text-white text-sm font-medium rounded-lg
                     hover:shadow-lg hover:shadow-cyan-500/30
                     transition-all duration-300 transform hover:scale-105"
          >
            Добавить
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2" style={{ maxHeight: 'calc(100vh - 280px)' }}>
        {/* Active Todos */}
        {activeTodos.length > 0 && (
          <div className="space-y-2">
            {activeTodos.map((todo, index) => (
              <div
                key={todo.id}
                draggable
                onDragStart={(e) => handleDragStart(e, todo)}
                onDragEnd={handleDragEnd}
                className={`group relative bg-[#1a1a2e] border border-[#2a2a3e] rounded-xl p-4
                          hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-500/10
                          transition-all duration-300 cursor-grab active:cursor-grabbing
                          animate-fade-in-up ${draggedItem === todo.id ? 'opacity-50' : ''}`}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => toggleTodo(todo.id)}
                    className="mt-0.5 w-5 h-5 rounded-md border-2 border-slate-500
                             hover:border-cyan-400 transition-all duration-300
                             flex items-center justify-center group-hover:scale-110"
                  >
                    {todo.completed && (
                      <svg className="w-4 h-4 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <p className="text-slate-200 leading-relaxed break-words">
                      {todo.text}
                    </p>
                  </div>

                  <button
                    onClick={() => deleteTodo(todo.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity duration-300
                             text-red-400 hover:text-red-300 p-1"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {/* Drag indicator */}
                <div className="absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-30 transition-opacity">
                  <svg className="w-4 h-4 text-slate-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M7 2a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 2zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 8zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 14zm6-8a2 2 0 1 0-.001-4.001A2 2 0 0 0 13 6zm0 2a2 2 0 1 0 .001 4.001A2 2 0 0 0 13 8zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 13 14z"/>
                  </svg>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Completed Todos */}
        {completedTodos.length > 0 && (
          <div className="mt-6 pt-6 border-t border-[#2a2a3e]">
            <h3 className="text-sm font-medium text-slate-500 mb-3 flex items-center gap-2">
              <span>✓ Выполнено</span>
              <span className="text-xs bg-slate-700/50 px-2 py-0.5 rounded-full">{completedTodos.length}</span>
            </h3>
            <div className="space-y-2">
              {completedTodos.map((todo, index) => (
                <div
                  key={todo.id}
                  className="group relative bg-[#1a1a2e]/50 border border-[#2a2a3e] rounded-xl p-4
                           hover:border-slate-600 transition-all duration-300
                           animate-fade-in"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => toggleTodo(todo.id)}
                      className="mt-0.5 w-5 h-5 rounded-md bg-cyan-500/20 border-2 border-cyan-500
                               hover:bg-cyan-500/30 transition-all duration-300
                               flex items-center justify-center"
                    >
                      <svg className="w-4 h-4 text-cyan-400 animate-scale-in" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </button>

                    <p className="flex-1 text-slate-500 line-through leading-relaxed break-words">
                      {todo.text}
                    </p>

                    <button
                      onClick={() => deleteTodo(todo.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity duration-300
                               text-red-400/70 hover:text-red-300 p-1"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {todos.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-20 h-20 mb-4 rounded-full bg-gradient-to-br from-cyan-500/20 to-blue-500/20
                          flex items-center justify-center">
              <svg className="w-10 h-10 text-cyan-400/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <p className="text-slate-500">Нет задач</p>
            <p className="text-slate-600 text-sm mt-1">Добавьте первую задачу</p>
          </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-[#2a2a3e]">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500">Всего: {todos.length}</span>
          <span className="text-slate-500">Активно: {activeTodos.length}</span>
        </div>
      </div>
    </div>
  );
}
