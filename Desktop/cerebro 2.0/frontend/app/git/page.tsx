"use client";

import { useState } from "react";
import { GitBranch, Terminal, ArrowUpCircle, CheckCircle, AlertTriangle } from "lucide-react";

export default function GitPage() {
  const [commitMsg, setCommitMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [log, setLog] = useState<string>("");
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  const handleCommit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commitMsg) return;

    setLoading(true);
    setLog("Inicializando protocolo git...\nAdicionando arquivos...\n");
    setStatus("idle");

    try {
      // Chama a rota que criamos no backend (pode manter a mesma rota)
      const res = await fetch("http://127.0.0.1:8000/automations/git", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: commitMsg }),
      });

      const data = await res.json();
      setLog(data.log);

      if (data.status === "success") {
        setStatus("success");
        setCommitMsg("");
      } else {
        setStatus("error");
      }
    } catch (error) {
      setLog("Erro crítico de conexão com o servidor local.");
      setStatus("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen p-8 font-sans bg-[#0B0C15] text-slate-200">
      {/* Background Decorativo */}
      <div className="fixed top-0 right-0 w-[500px] h-[500px] bg-indigo-900/20 blur-[150px] pointer-events-none rounded-full translate-x-1/3 -translate-y-1/3"></div>

      <div className="max-w-4xl mx-auto relative z-10">
        
        <header className="mb-10 border-b border-white/5 pb-6">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-200 via-violet-200 to-slate-200 bg-clip-text text-transparent flex items-center gap-3">
            <GitBranch className="text-indigo-500" size={32} />
            Git Control
          </h1>
          <p className="text-slate-500 text-sm mt-2">Central de versionamento e backup do sistema.</p>
        </header>

        <div className="grid gap-8">
          
          {/* CARTÃO DE COMANDO */}
          <section className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 opacity-50"></div>
            
            <form onSubmit={handleCommit} className="space-y-6">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1 mb-2 block">
                  Mensagem do Commit
                </label>
                <div className="relative group">
                  <input
                    type="text"
                    placeholder="Ex: Atualizei a página de finanças..."
                    value={commitMsg}
                    onChange={(e) => setCommitMsg(e.target.value)}
                    disabled={loading}
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-4 pl-5 text-slate-200 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all placeholder:text-slate-600 font-medium"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none group-focus-within:text-indigo-500 transition-colors">
                    _
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !commitMsg}
                className={`
                  w-full py-5 font-bold rounded-xl transition-all shadow-lg active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 uppercase tracking-wide text-sm
                  ${status === 'success' 
                    ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/20" 
                    : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-900/20"
                  }
                `}
              >
                {loading ? (
                  <>
                    <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></span>
                    Processando...
                  </>
                ) : status === 'success' ? (
                  <>
                    <CheckCircle size={20} />
                    Commit Realizado com Sucesso!
                  </>
                ) : (
                  <>
                    <ArrowUpCircle size={20} />
                    Executar Commit & Push
                  </>
                )}
              </button>
            </form>
          </section>

          {/* TERMINAL DE LOGS */}
          <section className="bg-[#05060a] border border-white/10 rounded-2xl p-0 overflow-hidden shadow-inner flex flex-col min-h-[300px]">
            <div className="bg-white/5 px-4 py-2 flex items-center justify-between border-b border-white/5">
              <div className="flex items-center gap-2 text-slate-400">
                <Terminal size={14} />
                <span className="uppercase tracking-widest font-bold text-[10px]">Console Output</span>
              </div>
              <div className="flex gap-1.5 opacity-50">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
              </div>
            </div>

            <div className="p-6 font-mono text-xs leading-relaxed overflow-x-auto">
              {log ? (
                <pre className={`
                  whitespace-pre-wrap 
                  ${status === 'error' ? 'text-red-400' : 'text-emerald-400/90'}
                `}>
                  {log}
                </pre>
              ) : (
                <div className="flex flex-col items-center justify-center h-40 text-slate-700 gap-3">
                  <GitBranch size={40} strokeWidth={1} />
                  <p>Aguardando instruções do usuário...</p>
                </div>
              )}
            </div>
          </section>

        </div>
      </div>
    </main>
  );
}