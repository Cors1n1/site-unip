"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menuItems = [
  { name: "Dashboard", path: "/", icon: "📊" },
  { name: "Notas", path: "/notes", icon: "📝" },
  { name: "Financeiro", path: "/finance", icon: "💰" },
  { name: "Hábitos", path: "/habits", icon: "✅" },
  { name: "Saúde PC", path: "/automations", icon: "🩺" },
  { name: "Git Control", path: "/git", icon: "🐙" }, // <--- Novo Item
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 h-screen fixed left-0 top-0 z-50 flex flex-col border-r border-white/5 bg-[#0B0C15]/90 backdrop-blur-2xl transition-all">
      <div className="p-6 border-b border-white/5 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-indigo-500/10 blur-3xl -z-10"></div>
        <h1 className="text-xl font-black bg-gradient-to-r from-indigo-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent tracking-tight">
          Segundo Cérebro
        </h1>
        <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1 font-bold">v2.0 System</p>
      </div>
      
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = pathname === item.path;
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`
                flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group relative overflow-hidden
                ${isActive 
                  ? "bg-white/10 text-white border border-white/5 shadow-[0_0_20px_rgba(255,255,255,0.05)]" 
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-200 hover:border-transparent"
                }
              `}
            >
              {isActive && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500 rounded-r-full shadow-[0_0_10px_#6366f1]"></div>
              )}
              <span className={`text-xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 ${isActive ? "scale-110 drop-shadow-[0_0_5px_rgba(255,255,255,0.5)]" : ""}`}>
                {item.icon}
              </span>
              <span className="font-medium text-sm">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/5">
        <div className="bg-black/20 rounded-xl p-4 border border-white/5 backdrop-blur-sm relative group cursor-default">
          <div className="absolute inset-0 bg-emerald-500/5 blur-xl rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <div className="relative z-10 flex justify-between items-center">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">Status</p>
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500 shadow-[0_0_10px_#10b981]"></span>
                </span>
                <span className="text-xs text-emerald-400 font-mono font-medium">ONLINE</span>
              </div>
            </div>
            <div className="text-[10px] font-mono text-slate-600 border border-white/5 px-2 py-1 rounded bg-black/40">v2.0</div>
          </div>
        </div>
      </div>
    </aside>
  );
}