"use client";

import { useEffect, useState } from "react";

interface HabitLog {
  date: string;
  completed: boolean;
}

interface Habit {
  id: number;
  name: string;
  frequency: string;
  logs: HabitLog[];
  created_at: string;
}

const WEEKDAYS = [
  { id: 0, label: "D", title: "Domingo" },
  { id: 1, label: "S", title: "Segunda" },
  { id: 2, label: "T", title: "Terça" },
  { id: 3, label: "Q", title: "Quarta" },
  { id: 4, label: "Q", title: "Quinta" },
  { id: 5, label: "S", title: "Sexta" },
  { id: 6, label: "S", title: "Sábado" },
];

export default function HabitsPage() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [newHabitName, setNewHabitName] = useState("");
  const [selectedDays, setSelectedDays] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);

  // --- LÓGICA: APENAS SEMANA ATUAL ---
  const getCurrentWeek = () => {
    const today = new Date();
    const currentDay = today.getDay(); 
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - currentDay);

    const weekDates = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      const isToday = d.toLocaleDateString() === new Date().toLocaleDateString();

      weekDates.push({
        full: d.toISOString().split('T')[0],
        day: d.getDate(),
        weekdayIndex: d.getDay(),
        weekdayLabel: d.toLocaleDateString('pt-BR', { weekday: 'narrow' }).toUpperCase(),
        isToday: isToday
      });
    }
    return weekDates;
  };
  
  const days = getCurrentWeek();
  const todayISO = new Date().toISOString().split('T')[0];

  // --- CÁLCULOS DE GAMIFICATION ---
  const calculateStats = (habit: Habit) => {
    const logs = habit.logs.map(l => l.date);
    const totalXP = habit.logs.length;
    
    // Nível baseado em raiz quadrada (ex: lvl 1=1xp, lvl 2=4xp, lvl 3=9xp...)
    const level = Math.floor(Math.sqrt(totalXP)) || 1;
    const nextLevelXP = Math.pow(level + 1, 2);
    const prevLevelXP = Math.pow(level, 2);
    const progress = ((totalXP - prevLevelXP) / (nextLevelXP - prevLevelXP)) * 100;

    // Cálculo simples de streak (sequência)
    let streak = 0;
    // (Lógica simplificada para visualização)
    if (logs.includes(todayISO)) streak = 1; 
    
    return { level, totalXP, progress, streak, nextLevelXP };
  };

  // --- API ---
  const fetchHabits = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/habits/");
      const data = await res.json();
      setHabits(data);
    } catch (error) { console.error(error); }
  };

  useEffect(() => { fetchHabits(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitName || selectedDays.length === 0) return;
    setLoading(true);
    const frequencyStr = selectedDays.sort().join(",");
    await fetch("http://127.0.0.1:8000/habits/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newHabitName, frequency: frequencyStr }),
    });
    setNewHabitName("");
    setSelectedDays([]);
    setLoading(false);
    fetchHabits();
  };

  const toggleDay = async (habitId: number, dateStr: string, isToday: boolean) => {
    if (!isToday) return alert("⏳ Concentre-se no dia de hoje!");
    
    // Otimistic UI Update
    const updatedHabits = habits.map(h => {
      if (h.id === habitId) {
        const exists = h.logs.some(l => l.date === dateStr);
        const newLogs = exists ? h.logs.filter(l => l.date !== dateStr) : [...h.logs, { date: dateStr, completed: true }];
        return { ...h, logs: newLogs };
      }
      return h;
    });
    setHabits(updatedHabits);

    try {
      await fetch(`http://127.0.0.1:8000/habits/${habitId}/toggle?date_req=${dateStr}`, { method: "POST" });
    } catch (error) { fetchHabits(); }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Deletar hábito?")) {
      await fetch(`http://127.0.0.1:8000/habits/${id}`, { method: "DELETE" });
      fetchHabits();
    }
  };

  const toggleSelectionDay = (id: number) => {
    setSelectedDays(prev => prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id]);
  };

  return (
    <main className="min-h-screen p-8 bg-[#0B0C15] text-slate-200 selection:bg-indigo-500/30">
      
      {/* HEADER AMBIENT LIGHT */}
      <div className="fixed top-0 left-0 w-full h-96 bg-indigo-600/10 blur-[120px] pointer-events-none rounded-full -translate-y-1/2"></div>

      <div className="max-w-6xl mx-auto relative z-10">
        
        {/* CABEÇALHO */}
        <header className="mb-10 flex flex-col md:flex-row justify-between items-end gap-4 border-b border-white/5 pb-6">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-indigo-100 to-indigo-300 bg-clip-text text-transparent">
              Rastreador de Hábitos
            </h1>
            <p className="text-slate-500 text-sm mt-1">Construa sua disciplina, um dia de cada vez.</p>
          </div>
          <div className="text-right hidden md:block">
            <p className="text-xs text-slate-500 font-mono uppercase tracking-widest mb-1">Hoje</p>
            <p className="text-xl font-medium text-indigo-400">
              {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
          </div>
        </header>

        {/* FORMULÁRIO DE CRIAÇÃO (ESTILO GLASS) */}
        <section className="mb-12 bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl ring-1 ring-white/5">
          <form onSubmit={handleCreate} className="flex flex-col xl:flex-row gap-6 items-center">
            
            <div className="w-full xl:flex-1">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 ml-1">Novo Objetivo</label>
              <input
                type="text"
                value={newHabitName}
                onChange={(e) => setNewHabitName(e.target.value)}
                placeholder="Ex: Ler 10 páginas, Beber 2L de água..."
                className="w-full bg-slate-950/50 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 transition-all placeholder:text-slate-600"
              />
            </div>

            <div className="w-full xl:w-auto">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 ml-1">Frequência Semanal</label>
              <div className="flex justify-between gap-2 bg-slate-950/50 p-1.5 rounded-xl border border-slate-800">
                {WEEKDAYS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => toggleSelectionDay(d.id)}
                    className={`w-9 h-9 rounded-lg text-xs font-bold transition-all duration-200 ${
                      selectedDays.includes(d.id) 
                        ? "bg-indigo-600 text-white shadow-lg shadow-indigo-900/50" 
                        : "text-slate-500 hover:bg-white/5 hover:text-slate-300"
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              disabled={loading}
              className="w-full xl:w-auto px-8 py-3.5 bg-white text-black font-bold rounded-xl hover:bg-slate-200 active:scale-95 transition-all shadow-lg shadow-white/5 disabled:opacity-50 mt-6 xl:mt-0"
            >
              {loading ? "Criando..." : "Criar Hábito"}
            </button>
          </form>
        </section>

        {/* LISTA DE HÁBITOS */}
        <div className="grid gap-6">
          {habits.map((habit) => {
            const { level, totalXP, progress, nextLevelXP } = calculateStats(habit);
            const isCompletedToday = habit.logs.some(l => l.date === todayISO);

            return (
              <div 
                key={habit.id} 
                className="group relative bg-slate-900/40 backdrop-blur-md border border-white/5 rounded-2xl p-6 transition-all hover:border-indigo-500/30 overflow-hidden"
              >
                {/* Background Glow se completou hoje */}
                {isCompletedToday && (
                  <div className="absolute -top-20 -right-20 w-64 h-64 bg-emerald-500/10 blur-[80px] rounded-full pointer-events-none"></div>
                )}

                <div className="flex flex-col lg:flex-row gap-8 items-start">
                  
                  {/* COLUNA 1: INFO E PROGRESSO */}
                  <div className="flex-1 w-full lg:max-w-xs">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-xl font-semibold text-slate-100">{habit.name}</h3>
                      <button onClick={() => handleDelete(habit.id)} className="text-slate-600 hover:text-red-400 transition-colors">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                      </button>
                    </div>

                    <div className="flex gap-1 mb-6">
                        {WEEKDAYS.map(w => (
                          <div key={w.id} className={`h-1 flex-1 rounded-full transition-colors ${habit.frequency.includes(String(w.id)) ? 'bg-indigo-500/50' : 'bg-slate-800'}`}></div>
                        ))}
                    </div>

                    {/* Barra de Level */}
                    <div className="bg-slate-950/50 p-4 rounded-xl border border-white/5">
                      <div className="flex justify-between text-xs font-medium mb-2">
                        <span className="text-indigo-300">Nível {level}</span>
                        <span className="text-slate-500">{totalXP} / {nextLevelXP} XP</span>
                      </div>
                      <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden shadow-inner">
                        <div 
                          className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 shadow-[0_0_15px_rgba(99,102,241,0.6)] transition-all duration-1000 ease-out" 
                          style={{ width: `${progress}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>

                  {/* SEPARADOR VERTICAL */}
                  <div className="hidden lg:block w-px self-stretch bg-gradient-to-b from-transparent via-white/10 to-transparent"></div>

                  {/* COLUNA 2: DIAS DA SEMANA */}
                  <div className="flex-1 w-full overflow-hidden">
                    {/* Container com scroll escondido */}
                    <div className="flex justify-between gap-3 overflow-x-auto pb-2 scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                      {days.map((day) => {
                        const isScheduled = habit.frequency.includes(String(day.weekdayIndex));
                        const isCompleted = habit.logs.some(l => l.date === day.full);
                        
                        return (
                          <div key={day.full} className="flex flex-col items-center gap-3 min-w-[3.5rem]">
                            <span className={`text-[10px] font-bold uppercase tracking-wider ${day.isToday ? 'text-indigo-400' : 'text-slate-600'}`}>
                              {day.weekdayLabel}
                            </span>
                            
                            <button
                              disabled={!day.isToday || !isScheduled}
                              onClick={() => toggleDay(habit.id, day.full, day.isToday)}
                              className={`
                                w-12 h-14 rounded-xl flex items-center justify-center border transition-all duration-300 relative group/btn
                                ${!isScheduled 
                                  ? 'border-transparent bg-transparent opacity-20 cursor-default' 
                                  : isCompleted
                                    ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                                    : day.isToday
                                      ? 'bg-slate-800 border-indigo-500/30 text-indigo-500 hover:bg-indigo-500 hover:text-white cursor-pointer hover:shadow-[0_0_20px_rgba(99,102,241,0.4)]'
                                      : 'bg-slate-900 border-slate-800 text-slate-600 cursor-default'
                                }
                              `}
                            >
                              {!isScheduled ? (
                                <span className="w-1 h-1 bg-slate-500 rounded-full"></span>
                              ) : isCompleted ? (
                                <svg className="w-6 h-6 drop-shadow-md" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"></path></svg>
                              ) : (
                                <span className="text-sm font-semibold">{day.day}</span>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>
              </div>
            );
          })}

          {habits.length === 0 && !loading && (
            <div className="text-center py-20 opacity-50">
              <p className="text-4xl mb-4">🌱</p>
              <p className="text-slate-400">Nenhum hábito criado ainda.</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}