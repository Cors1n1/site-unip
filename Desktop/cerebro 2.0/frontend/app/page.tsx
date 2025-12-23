"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function Dashboard() {
  const [stats, setStats] = useState({
    notesCount: 0,
    balance: 0,
    habitsToday: 0,
    habitsTotal: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Agora buscamos também os HÁBITOS
        const [notesRes, financeRes, habitsRes] = await Promise.all([
          fetch("http://127.0.0.1:8000/notes/"),
          fetch("http://127.0.0.1:8000/finance/"),
          fetch("http://127.0.0.1:8000/habits/")
        ]);

        const notes = await notesRes.json();
        const transactions = await financeRes.json();
        const habits = await habitsRes.json();

        // 1. Saldo Financeiro
        const income = transactions
          .filter((t: any) => t.type === "entrada")
          .reduce((acc: number, t: any) => acc + t.amount, 0);
        const expense = transactions
          .filter((t: any) => t.type === "saida")
          .reduce((acc: number, t: any) => acc + t.amount, 0);

        // 2. Hábitos de Hoje
        const todayISO = new Date().toISOString().split('T')[0];
        const completedToday = habits.filter((h: any) => 
          h.logs.some((log: any) => log.date === todayISO && log.completed)
        ).length;

        setStats({
          notesCount: notes.length,
          balance: income - expense,
          habitsToday: completedToday,
          habitsTotal: habits.length
        });
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <main className="min-h-screen p-8 font-sans bg-[#0B0C15] text-slate-200">
      
      {/* Luz Ambiente de Fundo */}
      <div className="fixed top-0 left-0 w-full h-96 bg-blue-900/10 blur-[120px] pointer-events-none rounded-full -translate-y-1/2"></div>

      <div className="max-w-6xl mx-auto relative z-10">
        <header className="mb-10 border-b border-white/5 pb-6">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
            Olá, Usuário 👋
          </h1>
          <p className="text-slate-500 mt-2">Aqui está o resumo do seu Segundo Cérebro.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card de Notas */}
          <Link href="/notes" className="group">
            <div className="bg-slate-900/40 backdrop-blur-md p-6 rounded-2xl border border-white/5 group-hover:border-blue-500/30 transition-all hover:bg-slate-900/60 h-full relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 blur-[40px] rounded-full -mr-10 -mt-10 transition-opacity opacity-50 group-hover:opacity-100"></div>
              
              <div className="flex justify-between items-start mb-4 relative">
                <div>
                  <h3 className="text-slate-400 text-sm font-bold uppercase tracking-wider">Ideias & Notas</h3>
                  <p className="text-xs text-slate-600 mt-1">Base de conhecimento</p>
                </div>
                <span className="text-2xl bg-blue-500/10 p-2 rounded-lg border border-blue-500/20">📝</span>
              </div>
              
              <div className="mt-8">
                <p className="text-4xl font-bold text-white mb-1">
                  {loading ? "-" : stats.notesCount}
                </p>
                <p className="text-xs text-blue-400 group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                  Acessar anotações <span>→</span>
                </p>
              </div>
            </div>
          </Link>

          {/* Card Financeiro */}
          <Link href="/finance" className="group">
            <div className="bg-slate-900/40 backdrop-blur-md p-6 rounded-2xl border border-white/5 group-hover:border-emerald-500/30 transition-all hover:bg-slate-900/60 h-full relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 blur-[40px] rounded-full -mr-10 -mt-10 transition-opacity opacity-50 group-hover:opacity-100"></div>

              <div className="flex justify-between items-start mb-4 relative">
                <div>
                  <h3 className="text-slate-400 text-sm font-bold uppercase tracking-wider">Fluxo de Caixa</h3>
                  <p className="text-xs text-slate-600 mt-1">Saldo acumulado</p>
                </div>
                <span className="text-2xl bg-emerald-500/10 p-2 rounded-lg border border-emerald-500/20">💰</span>
              </div>
              
              <div className="mt-8">
                <p className={`text-3xl font-bold mb-1 ${stats.balance >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                  {loading ? "-" : `R$ ${stats.balance.toFixed(2)}`}
                </p>
                <p className="text-xs text-emerald-500 group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                  Gerenciar carteira <span>→</span>
                </p>
              </div>
            </div>
          </Link>

          {/* Card de Hábitos (NOVO VISUAL) */}
          <Link href="/habits" className="group">
            <div className="bg-slate-900/40 backdrop-blur-md p-6 rounded-2xl border border-white/5 group-hover:border-purple-500/30 transition-all hover:bg-slate-900/60 h-full relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 blur-[40px] rounded-full -mr-10 -mt-10 transition-opacity opacity-50 group-hover:opacity-100"></div>

              <div className="flex justify-between items-start mb-4 relative">
                <div>
                  <h3 className="text-slate-400 text-sm font-bold uppercase tracking-wider">Hábitos Diários</h3>
                  <p className="text-xs text-slate-600 mt-1">Desempenho hoje</p>
                </div>
                <span className="text-2xl bg-purple-500/10 p-2 rounded-lg border border-purple-500/20">🔥</span>
              </div>
              
              <div className="mt-8">
                <div className="flex items-baseline gap-2">
                  <p className="text-4xl font-bold text-white mb-1">
                    {loading ? "-" : stats.habitsToday}
                  </p>
                  <span className="text-sm text-slate-500">/ {stats.habitsTotal}</span>
                </div>
                
                {/* Barra de Progresso Mini */}
                <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 mb-2 overflow-hidden">
                  <div 
                    className="h-full bg-purple-500 transition-all duration-1000" 
                    style={{ width: `${stats.habitsTotal > 0 ? (stats.habitsToday / stats.habitsTotal) * 100 : 0}%` }}
                  ></div>
                </div>

                <p className="text-xs text-purple-400 group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                  Ver check-list <span>→</span>
                </p>
              </div>
            </div>
          </Link>

        </div>

        {/* Seção Extra: Acesso Rápido */}
        <div className="mt-12">
          <h2 className="text-lg font-semibold text-slate-300 mb-4">Acesso Rápido</h2>
          <div className="flex gap-4">
            <Link href="/notes" className="px-6 py-3 bg-slate-800/50 hover:bg-slate-700/50 border border-white/5 rounded-xl text-sm transition-colors text-slate-300">
              + Nova Nota
            </Link>
            <Link href="/finance" className="px-6 py-3 bg-slate-800/50 hover:bg-slate-700/50 border border-white/5 rounded-xl text-sm transition-colors text-slate-300">
              + Lançar Gasto
            </Link>
            <Link href="/automations" className="px-6 py-3 bg-slate-800/50 hover:bg-slate-700/50 border border-white/5 rounded-xl text-sm transition-colors text-slate-300">
              ⚡ Automações
            </Link>
          </div>
        </div>

      </div>
    </main>
  );
}