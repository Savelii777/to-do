"use client";

import { useState, useEffect } from "react";
import type { Todo } from "./TodoList";

interface PomodoroListProps {
  draggedTodo: Todo | null;
  onTodoToggle: (id: string, completed: boolean) => void;
  syncTrigger: number;
}

export default function PomodoroList({ draggedTodo, onTodoToggle, syncTrigger }: PomodoroListProps) {
  const [pomodoroTodos, setPomodoroTodos] = useState<Todo[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [celebratingId, setCelebratingId] = useState<string | null>(null);

  // Загрузка Pomodoro задач из localStorage
  useEffect(() => {
    const saved = localStorage.getItem("pomodoroTodos");
    if (saved) {
      const parsed = JSON.parse(saved);
      const todosWithDates = parsed.map((todo: any) => ({
        ...todo,
        createdAt: new Date(todo.createdAt),
      }));
      setPomodoroTodos(todosWithDates);
    }
  }, [syncTrigger]);

  // Сохранение Pomodoro задач в localStorage
  useEffect(() => {
    localStorage.setItem("pomodoroTodos", JSON.stringify(pomodoroTodos));
  }, [pomodoroTodos]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    if (draggedTodo) {
      // Проверяем, нет ли уже этой задачи в списке
      const exists = pomodoroTodos.some(todo => todo.id === draggedTodo.id);
      if (!exists) {
        setPomodoroTodos([...pomodoroTodos, draggedTodo]);
      }
    }
  };

  const toggleTodo = (id: string) => {
    const todo = pomodoroTodos.find(t => t.id === id);
    if (todo && !todo.completed) {
      // Celebrate when completing a task
      setCelebratingId(id);
      playVictorySound();

      // Call parent handler to sync both lists
      onTodoToggle(id, true);

      // Clear celebration after animation
      setTimeout(() => setCelebratingId(null), 2000);
    } else if (todo && todo.completed) {
      // Uncompleting a task
      onTodoToggle(id, false);
    }
  };

  const playVictorySound = () => {
    try {
      // Create victory sound using Web Audio API
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

      // Success sound: ascending notes
      const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
      let time = audioContext.currentTime;

      notes.forEach((freq) => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = freq;
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0.3, time);
        gainNode.gain.exponentialRampToValueAtTime(0.01, time + 0.3);

        oscillator.start(time);
        oscillator.stop(time + 0.3);

        time += 0.15;
      });
    } catch (error) {
      console.log('Audio playback not available');
    }
  };

  const createConfetti = (element: HTMLElement) => {
    const colors = ['#10b981', '#34d399', '#6ee7b7', '#a7f3d0', '#fbbf24', '#fcd34d'];
    const confettiCount = 20;

    for (let i = 0; i < confettiCount; i++) {
      const confetti = document.createElement('div');
      confetti.style.position = 'absolute';
      confetti.style.width = '8px';
      confetti.style.height = '8px';
      confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
      confetti.style.left = `${Math.random() * 100}%`;
      confetti.style.top = '50%';
      confetti.style.pointerEvents = 'none';
      confetti.style.zIndex = '1000';
      confetti.className = 'confetti-animation';
      confetti.style.animationDelay = `${Math.random() * 0.2}s`;

      element.appendChild(confetti);

      setTimeout(() => confetti.remove(), 1200);
    }
  };

  const removeTodo = (id: string) => {
    setPomodoroTodos(pomodoroTodos.filter((todo) => todo.id !== id));
  };

  const activeTodos = pomodoroTodos.filter(t => !t.completed);
  const completedTodos = pomodoroTodos.filter(t => t.completed);

  return (
    <div className="h-full flex flex-col">
      <div className="mb-6">
        <h3 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 mb-2">
          ⏱ Текущая сессия
        </h3>
        <p className="text-sm text-slate-500">
          Перетащите задачи сюда для работы
        </p>
      </div>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`flex-1 rounded-xl border-2 border-dashed transition-all duration-300
                   ${isDragOver
                     ? 'border-purple-500 bg-purple-500/10 scale-[1.02]'
                     : 'border-[#2a2a3e] bg-[#1a1a2e]/30'
                   }`}
        style={{ minHeight: '300px' }}
      >
        <div className="h-full overflow-y-auto p-4 space-y-2">
          {activeTodos.length === 0 && completedTodos.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-16 h-16 mb-4 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20
                            flex items-center justify-center animate-pulse">
                <svg className="w-8 h-8 text-purple-400/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </div>
              <p className="text-slate-600 text-sm">Перетащите задачи для</p>
              <p className="text-slate-600 text-sm">ближайшего часа работы</p>
            </div>
          ) : (
            <>
              {activeTodos.map((todo, index) => (
                <div
                  key={todo.id}
                  className={`group relative bg-[#1a1a2e] border border-[#2a2a3e] rounded-lg p-3
                           hover:border-purple-500/50 hover:shadow-lg hover:shadow-purple-500/10
                           transition-all duration-300 animate-fade-in-up
                           ${celebratingId === todo.id ? 'celebrate-animation' : ''}`}
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="flex items-start gap-3">
                    <button
                      onClick={(e) => {
                        toggleTodo(todo.id);
                        if (!todo.completed) {
                          createConfetti(e.currentTarget.parentElement?.parentElement || e.currentTarget);
                        }
                      }}
                      className="mt-0.5 w-5 h-5 rounded-md border-2 border-purple-500
                               hover:bg-purple-500/20 transition-all duration-300
                               flex items-center justify-center group-hover:scale-110"
                    >
                      {todo.completed && (
                        <svg className="w-4 h-4 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </button>

                    <p className="flex-1 text-slate-200 text-sm leading-relaxed break-words">
                      {todo.text}
                    </p>

                    <button
                      onClick={() => removeTodo(todo.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity duration-300
                               text-slate-500 hover:text-red-400 p-1"
                      title="Убрать из сессии"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}

              {completedTodos.length > 0 && (
                <div className="mt-4 pt-4 border-t border-[#2a2a3e]">
                  <h4 className="text-xs font-medium text-slate-600 mb-2">Выполнено в этой сессии</h4>
                  <div className="space-y-2">
                    {completedTodos.map((todo, index) => (
                      <div
                        key={todo.id}
                        className="group relative bg-[#1a1a2e]/50 border border-[#2a2a3e] rounded-lg p-3
                                 transition-all duration-300 animate-fade-in"
                        style={{ animationDelay: `${index * 0.05}s` }}
                      >
                        <div className="flex items-start gap-3">
                          <button
                            onClick={() => toggleTodo(todo.id)}
                            className="mt-0.5 w-5 h-5 rounded-md bg-purple-500/20 border-2 border-purple-500
                                     hover:bg-purple-500/30 transition-all duration-300
                                     flex items-center justify-center"
                          >
                            <svg className="w-4 h-4 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          </button>

                          <p className="flex-1 text-slate-500 line-through text-sm leading-relaxed break-words">
                            {todo.text}
                          </p>

                          <button
                            onClick={() => removeTodo(todo.id)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity duration-300
                                     text-slate-600 hover:text-red-400 p-1"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {pomodoroTodos.length > 0 && (
        <div className="mt-4 pt-4 border-t border-[#2a2a3e]">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Задач в сессии: {pomodoroTodos.length}</span>
            <span>Выполнено: {completedTodos.length}</span>
          </div>
        </div>
      )}
    </div>
  );
}
