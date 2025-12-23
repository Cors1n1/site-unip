"use client";

import { useEffect, useState } from "react";
import { 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts';

interface Transaction {
  id: number;
  description: string;
  amount: number;
  type: "entrada" | "saida";
  category: string;
  created_at: string;
}

// Configuração de Cores Neon para Categorias
const CATEGORY_COLORS: { [key: string]: string } = {
  "Alimentação": "#f97316", // Laranja
  "Lazer": "#a855f7",       // Roxo
  "Casa": "#0ea5e9",        // Azul
  "Transporte": "#eab308",  // Amarelo
  "Saúde": "#ef4444",       // Vermelho
  "Outros": "#64748b",      // Cinza
  "Salário": "#10b981",     // Verde
  "Investimento": "#14b8a6" // Teal
};

const CATEGORIES_OPTIONS = ["Alimentação", "Lazer", "Casa", "Transporte", "Saúde", "Outros"];

export default function FinancePage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  
  // Form States
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<"entrada" | "saida">("saida");
  const [category, setCategory] = useState("Outros");
  
  const [loading, setLoading] = useState(false);

  // Busca dados
  const fetchTransactions = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/finance/");
      const data = await res.json();
      setTransactions(data);
    } catch (error) { console.error(error); }
  };

  useEffect(() => { fetchTransactions(); }, []);

  // --- CÁLCULOS ---
  const income = transactions.filter(t => t.type === "entrada").reduce((acc, t) => acc + t.amount, 0);
  const expense = transactions.filter(t => t.type === "saida").reduce((acc, t) => acc + t.amount, 0);
  const balance = income - expense;

  // --- DADOS DO GRÁFICO (Agrupamento por Categoria) ---
  const expensesByCategory = transactions
    .filter(t => t.type === "saida")
    .reduce((acc: { [key: string]: number }, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});

  const chartData = Object.keys(expensesByCategory).map(cat => ({
    name: cat,
    value: expensesByCategory[cat]
  }));

  // --- AÇÕES ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount) return;

    setLoading(true);
    const finalCategory = type === "entrada" ? (category === "Outros" ? "Salário" : category) : category;

    try {
      await fetch("http://127.0.0.1:8000/finance/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          description, 
          amount: parseFloat(amount), 
          type,
          category: finalCategory
        }),
      });
      setDescription("");
      setAmount("");
      setCategory("Outros");
      fetchTransactions();
    } catch (error) { console.error(error); } 
    finally { setLoading(false); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Apagar esta transação?")) return;
    await fetch(`http://127.0.0.1:8000/finance/${id}`, { method: "DELETE" });
    fetchTransactions();
  };

  return (
    <main className="min-h-screen p-8 font-sans bg-[#0B0C15] text-slate-200 selection:bg-emerald-500/30">
      
      {/* Luz de Fundo */}
      <div className="fixed bottom-0 right-0 w-full h-96 bg-emerald-900/10 blur-[120px] pointer-events-none rounded-full translate-y-1/2"></div>

      <div className="max-w-6xl mx-auto relative z-10">
        
        {/* HEADER */}
        <header className="mb-10 border-b border-white/5 pb-6">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-200 via-teal-200 to-slate-200 bg-clip-text text-transparent">
            Gestão Financeira
          </h1>
          <p className="text-slate-500 text-sm mt-2">Monitore seu fluxo de caixa e categorias.</p>
        </header>

        {/* CARDS DE RESUMO */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-slate-900/40 backdrop-blur-md border border-white/5 rounded-2xl p-6 relative overflow-hidden group">
            <div className={`absolute top-0 right-0 w-24 h-24 blur-[50px] rounded-full -mr-10 -mt-10 opacity-40 ${balance >= 0 ? 'bg-blue-500' : 'bg-red-500'}`}></div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">Saldo Atual</p>
            <p className={`text-3xl font-mono font-bold ${balance >= 0 ? "text-blue-400" : "text-red-400"}`}>R$ {balance.toFixed(2)}</p>
          </div>
          <div className="bg-slate-900/40 backdrop-blur-md border border-white/5 rounded-2xl p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500 blur-[50px] rounded-full -mr-10 -mt-10 opacity-20"></div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">Receitas</p>
            <p className="text-3xl font-mono font-bold text-emerald-400">R$ {income.toFixed(2)}</p>
          </div>
          <div className="bg-slate-900/40 backdrop-blur-md border border-white/5 rounded-2xl p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-red-500 blur-[50px] rounded-full -mr-10 -mt-10 opacity-20"></div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">Despesas</p>
            <p className="text-3xl font-mono font-bold text-red-400">R$ {expense.toFixed(2)}</p>
          </div>
        </section>

        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* COLUNA ESQUERDA: FORMULÁRIO + GRÁFICO */}
          <section className="h-fit space-y-8">
            
            {/* Form */}
            <div className="bg-slate-900/40 backdrop-blur-xl p-6 rounded-3xl border border-white/10 shadow-2xl">
              <h2 className="text-lg font-bold text-slate-200 mb-6 flex items-center gap-2">
                <span className="bg-white/10 p-2 rounded-lg text-base">➕</span> Nova Transação
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold ml-1">Descrição</label>
                  <input
                    type="text"
                    placeholder="Ex: Mercado, Cinema..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full mt-2 bg-black/20 border border-white/10 rounded-xl p-3 text-slate-200 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all placeholder:text-slate-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold ml-1">Valor</label>
                    <input
                      type="number"
                      placeholder="0.00"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full mt-2 bg-black/20 border border-white/10 rounded-xl p-3 text-slate-200 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all placeholder:text-slate-600"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold ml-1">Tipo</label>
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value as "entrada" | "saida")}
                      className="w-full mt-2 bg-black/20 border border-white/10 rounded-xl p-3 text-slate-200 focus:outline-none focus:border-emerald-500/50 cursor-pointer appearance-none"
                    >
                      <option value="saida" className="bg-slate-900">Saída (-)</option>
                      <option value="entrada" className="bg-slate-900">Entrada (+)</option>
                    </select>
                  </div>
                </div>

                {type === 'saida' && (
                  <div>
                    <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold ml-1">Categoria</label>
                    <div className="grid grid-cols-3 gap-2 mt-2">
                      {CATEGORIES_OPTIONS.map(cat => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCategory(cat)}
                          className={`text-xs p-2 rounded-lg border transition-all ${
                            category === cat 
                              ? "bg-slate-700 border-emerald-500 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.2)]" 
                              : "bg-slate-800/50 border-white/5 text-slate-400 hover:bg-slate-800"
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full py-4 font-bold rounded-xl transition-all shadow-lg active:scale-95 disabled:opacity-50 text-sm tracking-wide uppercase ${
                    type === "entrada" 
                      ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/20" 
                      : "bg-red-600 hover:bg-red-500 text-white shadow-red-900/20"
                  }`}
                >
                  {loading ? "Registrando..." : "Confirmar"}
                </button>
              </form>
            </div>

            {/* GRÁFICO DONUT (Categorias) */}
            <div className="bg-slate-900/40 backdrop-blur-md border border-white/5 rounded-3xl p-6 flex flex-col items-center">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 w-full">Gastos por Categoria</h3>
              
              {chartData.length > 0 ? (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.name] || '#64748b'} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#f1f5f9' }}
                        itemStyle={{ color: '#f1f5f9' }}
                        formatter={(value: number) => [`R$ ${value.toFixed(2)}`, '']}
                      />
                      <Legend 
                        layout="vertical" 
                        verticalAlign="middle" 
                        align="right"
                        iconType="circle"
                        iconSize={8}
                        wrapperStyle={{ fontSize: '10px', color: '#94a3b8' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-32 flex items-center justify-center text-slate-600 text-sm italic">
                  Sem dados de despesas.
                </div>
              )}
            </div>

          </section>

          {/* COLUNA DIREITA: LISTA */}
          <section className="lg:col-span-2 space-y-4">
            <h2 className="text-lg font-bold text-slate-200">Últimas Transações</h2>
            
            {transactions.map((t) => (
              <div 
                key={t.id} 
                className="group flex items-center justify-between p-4 bg-slate-900/40 border border-white/5 hover:border-white/10 hover:bg-slate-800/40 rounded-2xl transition-all"
              >
                <div className="flex items-center gap-4">
                  {/* Ícone da Categoria */}
                  <div className={`
                    w-12 h-12 rounded-2xl flex items-center justify-center text-xl border
                    ${t.type === "entrada" 
                      ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
                      : "bg-slate-800/50 border-white/5"
                    }
                  `}
                  style={{ color: t.type === 'saida' ? CATEGORY_COLORS[t.category] : undefined }}
                  >
                    {t.type === "entrada" ? "💰" : "🏷️"}
                  </div>
                  
                  <div>
                    <p className="font-medium text-slate-200">{t.description}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-slate-400 border border-white/5">
                        {t.category}
                      </span>
                      <span className="text-xs text-slate-600 font-mono">
                        {new Date(t.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <span className={`font-bold font-mono text-lg ${t.type === "entrada" ? "text-emerald-400" : "text-red-400"}`}>
                    {t.type === "entrada" ? "+" : "-"} R$ {t.amount.toFixed(2)}
                  </span>
                  <button 
                    onClick={() => handleDelete(t.id)}
                    className="p-2 text-slate-600 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </section>

        </div>
      </div>
    </main>
  );
}