"use client";

import { useState, useEffect, useRef } from "react";

interface TimerProps {
  notificationsEnabled: boolean;
}

type TimerMode = "work" | "rest" | "idle";

const WORK_TIME = 60 * 60; // 60 минут
const REST_TIME = 30 * 60; // 30 минут

export default function Timer({ notificationsEnabled }: TimerProps) {
  const [mode, setMode] = useState<TimerMode>("idle");
  const [timeLeft, setTimeLeft] = useState(WORK_TIME);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const sendNotification = (title: string, body: string) => {
    if (notificationsEnabled && "Notification" in window && Notification.permission === "granted") {
      new Notification(title, {
        body,
        icon: "/favicon.ico",
      });
    }
  };

  const startTimer = (newMode: "work" | "rest") => {
    setMode(newMode);
    setTimeLeft(newMode === "work" ? WORK_TIME : REST_TIME);
    setIsRunning(true);
  };

  const stopTimer = () => {
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  };

  const resetTimer = () => {
    stopTimer();
    setMode("idle");
    setTimeLeft(WORK_TIME);
  };

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);

            if (mode === "work") {
              sendNotification(
                "⏰ Время работы закончилось!",
                "Отличная работа! Время отдохнуть 30 минут."
              );
              setTimeout(() => startTimer("rest"), 1000);
            } else if (mode === "rest") {
              sendNotification(
                "☕ Время отдыха закончилось!",
                "Можно начать новую сессию работы."
              );
              setMode("idle");
              setTimeLeft(WORK_TIME);
            }

            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeLeft, mode]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return {
        main: `${hours}:${minutes.toString().padStart(2, "0")}`,
        sub: secs.toString().padStart(2, "0")
      };
    }
    return {
      main: minutes.toString().padStart(2, "0"),
      sub: secs.toString().padStart(2, "0")
    };
  };

  const getProgress = () => {
    const total = mode === "work" ? WORK_TIME : REST_TIME;
    return ((total - timeLeft) / total) * 100;
  };

  const time = formatTime(timeLeft);
  const progress = getProgress();

  return (
    <div className="relative">
      {/* Декоративный фон с градиентом */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 rounded-3xl blur-xl" />

      <div className="relative bg-[#1a1a2e]/80 backdrop-blur-xl rounded-3xl p-8 border border-[#2a2a3e]
                    shadow-2xl shadow-blue-500/10">
        {/* Статус бейдж */}
        <div className="flex justify-center mb-8">
          <div className={`px-6 py-2 rounded-full font-medium text-sm border transition-all duration-500
                        ${mode === "work"
                          ? "bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border-blue-500/50 text-blue-300"
                          : mode === "rest"
                          ? "bg-gradient-to-r from-green-500/20 to-emerald-500/20 border-green-500/50 text-green-300"
                          : "bg-gradient-to-r from-slate-700/20 to-slate-600/20 border-slate-600/50 text-slate-400"
                        }`}>
            {mode === "work" && "🎯 Режим работы"}
            {mode === "rest" && "☕ Режим отдыха"}
            {mode === "idle" && "💤 Готов к старту"}
          </div>
        </div>

        {/* Круговой таймер */}
        <div className="relative flex items-center justify-center mb-8">
          {/* SVG прогресс круг */}
          <svg className="w-72 h-72 transform -rotate-90" viewBox="0 0 288 288">
            {/* Фоновый круг */}
            <circle
              cx="144"
              cy="144"
              r="136"
              fill="none"
              stroke="rgba(30, 41, 59, 0.5)"
              strokeWidth="8"
            />
            {/* Прогресс круг */}
            <circle
              cx="144"
              cy="144"
              r="136"
              fill="none"
              stroke={mode === "work" ? "url(#gradientWork)" : mode === "rest" ? "url(#gradientRest)" : "rgba(100, 116, 139, 0.5)"}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 136}`}
              strokeDashoffset={`${2 * Math.PI * 136 * (1 - progress / 100)}`}
              className="transition-all duration-1000 ease-linear"
              style={{
                filter: mode !== "idle" ? "drop-shadow(0 0 10px rgba(59, 130, 246, 0.5))" : "none"
              }}
            />
            {/* Градиенты */}
            <defs>
              <linearGradient id="gradientWork" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
              <linearGradient id="gradientRest" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#34d399" />
              </linearGradient>
            </defs>
          </svg>

          {/* Время в центре */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="flex items-baseline gap-2">
              <span className="text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 tabular-nums">
                {time.main}
              </span>
              <span className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 tabular-nums">
                :{time.sub}
              </span>
            </div>
            <div className="mt-2 text-sm text-slate-500 font-medium">
              {mode === "work" && `${Math.ceil(timeLeft / 60)} минут осталось`}
              {mode === "rest" && `${Math.ceil(timeLeft / 60)} минут отдыха`}
              {mode === "idle" && "Нажмите для старта"}
            </div>
          </div>
        </div>

        {/* Кнопки управления */}
        <div className="space-y-3">
          {mode === "idle" ? (
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => startTimer("work")}
                className="group relative px-6 py-4 bg-gradient-to-r from-blue-600 to-cyan-600
                         text-white font-semibold rounded-xl overflow-hidden
                         hover:shadow-xl hover:shadow-blue-500/30
                         transition-all duration-300 transform hover:scale-105 active:scale-95"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-600 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="relative flex flex-col items-center gap-1">
                  <span className="text-lg">▶ Работа</span>
                  <span className="text-xs opacity-80">60 минут</span>
                </div>
              </button>

              <button
                onClick={() => startTimer("rest")}
                className="group relative px-6 py-4 bg-gradient-to-r from-green-600 to-emerald-600
                         text-white font-semibold rounded-xl overflow-hidden
                         hover:shadow-xl hover:shadow-green-500/30
                         transition-all duration-300 transform hover:scale-105 active:scale-95"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 to-green-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="relative flex flex-col items-center gap-1">
                  <span className="text-lg">☕ Отдых</span>
                  <span className="text-xs opacity-80">30 минут</span>
                </div>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setIsRunning(!isRunning)}
                className={`px-6 py-4 font-semibold rounded-xl
                         transition-all duration-300 transform hover:scale-105 active:scale-95
                         ${isRunning
                           ? "bg-gradient-to-r from-yellow-600 to-orange-600 text-white hover:shadow-xl hover:shadow-yellow-500/30"
                           : "bg-gradient-to-r from-blue-600 to-cyan-600 text-white hover:shadow-xl hover:shadow-blue-500/30"
                         }`}
              >
                {isRunning ? "⏸ Пауза" : "▶ Продолжить"}
              </button>

              <button
                onClick={resetTimer}
                className="px-6 py-4 bg-gradient-to-r from-red-600 to-rose-600
                         text-white font-semibold rounded-xl
                         hover:shadow-xl hover:shadow-red-500/30
                         transition-all duration-300 transform hover:scale-105 active:scale-95"
              >
                🔄 Сброс
              </button>
            </div>
          )}
        </div>

        {/* Подсказки */}
        <div className="mt-6 pt-6 border-t border-[#2a2a3e]">
          <div className="grid grid-cols-2 gap-4 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-500" />
              <span>60 мин работы</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span>30 мин отдыха</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
