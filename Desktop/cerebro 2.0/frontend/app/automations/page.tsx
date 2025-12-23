"use client";

import { useEffect, useState } from "react";
import { RadialBarChart, RadialBar, PolarAngleAxis, ResponsiveContainer } from "recharts";
import { Cpu, Database, HardDrive, Zap } from "lucide-react";

// Componente movido para fora para evitar o "piscar" (flicker)
const SystemGauge = ({ label, value, subtext, icon: Icon }: any) => {
  const getColor = (val: number) => {
    if (val < 50) return "#10b981"; // Verde
    if (val < 80) return "#eab308"; // Amarelo
    return "#ef4444"; // Vermelho
  };

  const color = getColor(value);
  const data = [{ name: 'val', value: value, fill: color }];

  return (
    <div className="bg-slate-900/40 backdrop-blur-md border border-white/5 rounded-2xl p-6 relative overflow-hidden flex flex-col items-center justify-center group hover:border-white/10 transition-all">
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 blur-[60px] opacity-20 transition-all duration-1000"
        style={{ backgroundColor: color }}
      ></div>

      <div className="relative w-48 h-48">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart 
            innerRadius="80%" 
            outerRadius="100%" 
            barSize={10} 
            data={data} 
            startAngle={90} 
            endAngle={-270}
          >
            <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
            <RadialBar 
              background 
              dataKey="value" 
              cornerRadius={10} 
              isAnimationActive={false} 
            />
          </RadialBarChart>
        </ResponsiveContainer>
        
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <Icon className="w-6 h-6 mb-1 opacity-50" style={{ color }} />
          <span className="text-3xl font-black text-slate-100 transition-all duration-300">{value}%</span>
          <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">{label}</span>
        </div>
      </div>

      <p className="mt-4 text-xs text-slate-400 font-mono bg-black/20 px-3 py-1 rounded-full border border-white/5">
        {subtext}
      </p>
    </div>
  );
};

export default function AutomationsPage() {
  const [stats, setStats] = useState<any>(null);
  
  const fetchStats = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/automations/system");
      if (!res.ok) return;
      const data = await res.json();
      setStats(data);
    } catch (error) {
      console.error("Erro ao conectar com Monitor:", error);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 2000);
    return () => clearInterval(interval);
  }, []);

  if (!stats) return (
    <div className="min-h-screen flex items-center justify-center bg-[#0B0C15] text-slate-500">
      <p className="animate-pulse">Conectando aos sensores...</p>
    </div>
  );

  return (
    <main className="min-h-screen p-8 font-sans bg-[#0B0C15] text-slate-200">
      <div className="fixed top-0 left-0 w-full h-96 bg-purple-900/10 blur-[120px] pointer-events-none rounded-full -translate-y-1/2"></div>

      <div className="max-w-6xl mx-auto relative z-10">
        <header className="mb-10 border-b border-white/5 pb-6 flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-200 via-teal-200 to-slate-200 bg-clip-text text-transparent">
              Saúde do Sistema 🩺
            </h1>
            <p className="text-slate-500 text-sm mt-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Hardware Online • Monitoramento Ativo
            </p>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          <SystemGauge 
            label="Processador" 
            value={stats.cpu} 
            subtext="Carga de CPU" 
            icon={Cpu} 
          />
          
          <SystemGauge 
            label="Memória RAM" 
            value={stats.ram.percent} 
            subtext={`${stats.ram.used} GB / ${stats.ram.total} GB`} 
            icon={Database} 
          />

          {/* AQUI ESTÁ A CORREÇÃO: Usamos stats.disks (lista) em vez de stats.disk */}
          {stats.disks && stats.disks.map((disk: any, index: number) => (
            <SystemGauge 
              key={index}
              label={`Disco ${disk.device.replace(/\\/g, '')}`} 
              value={disk.percent} 
              subtext={`${disk.free_gb} GB Livres`} 
              icon={HardDrive} 
            />
          ))}

          <SystemGauge 
            label="Energia" 
            value={stats.battery.percent} 
            subtext={stats.battery.plugged ? "⚡ Carregando" : "🔋 Bateria"} 
            icon={Zap} 
          />
        
        </div>

        <div className="mt-8 p-4 bg-black/40 border border-white/10 rounded-xl font-mono text-xs text-emerald-500/70 h-32 overflow-hidden relative">
          <div className="absolute top-2 right-4 text-[10px] text-slate-600">KERNEL.LOG</div>
          <p>[{new Date().toLocaleTimeString()}] Diagnóstico iniciado.</p>
          <p>[{new Date().toLocaleTimeString()}] Leitura de armazenamento: {stats.disks?.length || 0} unidades montadas.</p>
          <p>[{new Date().toLocaleTimeString()}] Rede: 1Gbps Link Up.</p>
          <p className="animate-pulse">_</p>
        </div>
      </div>
    </main>
  );
}