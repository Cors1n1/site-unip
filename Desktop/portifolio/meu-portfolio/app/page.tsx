"use client";

import React, { useState, useEffect } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { 
  Github, Linkedin, Mail, ArrowUpRight, Code2, Terminal, 
  Cpu, Layers, Briefcase, Award, 
  MapPin, Server, Phone, Database, Globe, Box, Lock
} from "lucide-react";

// --- DADOS REAIS (COMPLETOS) ---
const DATA = {
  profile: {
    name: "VICTOR CORSINI",
    role: "FULL STACK DEVELOPER",
    location: "SANTANA - SÃO PAULO/SP",
    phone: "+55 (11) 96857-6855",
    email: "victorcorsini2@gmail.com",
    linkedin: "www.linkedin.com/in/victor-corsini-65724334b",
    github: "https://github.com/Cors1n1",
    bio: "Desenvolvedor focado em performance e arquitetura. Especialista em Python (120h Certificadas) com forte base em SQL e integrações de API. Graduando em Análise de Sistemas."
  },
  heroSkills: [
    { label: "PYTHON EXPERT", sub: "FLASK & FASTAPI", icon: Terminal, color: "text-yellow-400", border: "border-yellow-500/50", bg: "bg-yellow-500/10" },
    { label: "MODERN WEB", sub: "REACT & NEXT.JS", icon: Globe, color: "text-cyan-400", border: "border-cyan-500/50", bg: "bg-cyan-500/10" },
    { label: "DATABASE ARCH", sub: "SQL & ORM", icon: Database, color: "text-blue-400", border: "border-blue-500/50", bg: "bg-blue-500/10" }
  ],
  skills: [
    { 
      category: "BACKEND & ARCHITECTURE", 
      icon: Server, 
      color: "cyan",
      items: ["Python 3", "FastAPI", "Flask", "SQLAlchemy", "Rest APIs", "Pandas", "Microservices"]
    },
    { 
      category: "FRONTEND & UI/UX", 
      icon: Layers, 
      color: "purple",
      items: ["React.js", "Next.js 15", "TypeScript", "Tailwind CSS", "Framer Motion", "Vite", "Jinja2"] 
    },
    { 
      category: "TOOLS & DEVOPS", 
      icon: Box, 
      color: "emerald",
      items: ["Git / GitHub", "Docker", "Linux / Bash", "VS Code", "Postman", "SQLite / Postgres"]
    }
  ],
  projects: [
    {
      title: "VENDAS NEXUS",
      role: "Full Stack Architect",
      desc: "Plataforma de e-commerce completa. Dashboard administrativo, gestão de inventário e APIs de alta performance com React e FastAPI.",
      tech: ["REACT", "PYTHON", "FASTAPI", "POSTGRESQL"],
      status: "PRODUCTION",
      type: "COMMERCIAL",
      link: "https://github.com/Cors1n1/site-vendas" // <--- COLOQUE O LINK AQUI
    },
    {
      title: "ACADEMIC CORE",
      role: "Backend Engineer",
      desc: "Sistema de gestão educacional (UNIP). Controle de frequência, notas e geração automatizada de boletins em PDF.",
      tech: ["PYTHON", "FLASK", "SQLITE", "JINJA2"],
      status: "ACTIVE",
      type: "ACADEMIC",
      link: "https://github.com/Cors1n1/site-unip" // <--- COLOQUE O LINK AQUI
    },
    {
      title: "PROJECT_X_PROTOCOL",
      role: "Security & Data",
      desc: "Carregando módulos de segurança... [DADOS CRIPTOGRAFADOS] - Sistema de vendas e gestão de tarefas confidenciais.",
      tech: ["PYTHON", "FLASK", "SQL", "SECURITY"],
      status: "LOADING...",
      type: "RESTRICTED",
      link: "#" // Projetos restritos não têm link
    }
  ],
  timeline: [
    {
      year: "2025 - ATUAL",
      title: "Análise e Desenv. de Sistemas",
      local: "UNIP - Universidade Paulista",
      type: "EDUCATION",
      desc: "Formação superior com foco em engenharia de software, algoritmos e banco de dados."
    },
    {
      year: "2024 - 2025",
      title: "Full Stack Developer",
      local: "Projetos Autônomos",
      type: "EXPERIENCE",
      desc: "Desenvolvimento de sistemas complexos (E-commerce e LMS) aplicando Python, SQL e React na prática."
    },
    {
      year: "2023 - 2024",
      title: "Editor de Vídeos & Freelancer",
      local: "Produção Independente",
      type: "EXPERIENCE",
      desc: "Gestão de projetos audiovisuais, edição técnica (Premiere/After) e atendimento a clientes."
    }
  ]
};

// --- ANIMAÇÕES ---
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.3
    }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 50 } }
};

// --- COMPONENTES VISUAIS ---

const Typewriter = ({ text }: { text: string }) => {
  const [display, setDisplay] = useState("");
  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setDisplay(text.substring(0, i));
      i++;
      if (i > text.length) clearInterval(interval);
    }, 40);
    return () => clearInterval(interval);
  }, [text]);
  return <span className="font-mono text-cyan-400">{display}<span className="animate-pulse text-white">_</span></span>;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const SectionHeader = ({ title, icon: Icon }: any) => {
  return (
    <motion.div 
      initial={{ opacity: 0, x: -50 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="flex items-center gap-3 mb-12 border-b-2 border-white/10 pb-4"
    >
      <div className="p-2 bg-cyan-900/20 rounded border border-cyan-500/30">
        <Icon className="w-6 h-6 text-cyan-500" />
      </div>
      <h2 className="text-3xl font-black text-white tracking-wide uppercase">{title}</h2>
    </motion.div>
  );
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const TechStackCard = ({ data }: any) => {
  return (
    <motion.div 
      variants={itemVariants}
      whileHover={{ 
        scale: 1.03, 
        backgroundColor: "rgba(24, 24, 27, 0.8)",
        borderColor: "rgba(34, 211, 238, 0.4)" 
      }}
      className="bg-zinc-900/40 border border-white/10 p-6 rounded-xl transition-all duration-300 group cursor-default"
    >
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      <div className={`flex items-center gap-3 mb-6 pb-4 border-b border-white/5 text-${(data as any).color}-400`}>
        <motion.div 
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <data.icon className="w-6 h-6" />
        </motion.div>
        <h3 className="font-bold text-white tracking-widest text-sm">{data.category}</h3>
      </div>
      <div className="flex flex-wrap gap-2">
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        {data.items.map((item: string, i: number) => (
          <motion.span 
            key={item}
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className="px-3 py-1.5 bg-[#0a0a0a] border border-white/10 rounded text-xs font-bold text-zinc-300 group-hover:border-white/30 group-hover:text-white transition-colors"
          >
            {item}
          </motion.span>
        ))}
      </div>
    </motion.div>
  );
};

// --- PÁGINA PRINCIPAL ---

export default function Portfolio() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });

  return (
    <main className="min-h-screen font-sans selection:bg-cyan-500/30 selection:text-white pb-20 bg-[#020202] relative">
      
      {/* Barra de Progresso de Leitura */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-cyan-500 origin-left z-50 shadow-[0_0_10px_#06b6d4]"
        style={{ scaleX }}
      />

      {/* Background Tech Animado */}
      <div className="fixed inset-0 z-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.2)_50%),linear-gradient(90deg,rgba(34,211,238,0.03),rgba(0,0,0,0)_1px,transparent_1px)] bg-[size:40px_40px]"></div>
      
      {/* --- HERO: CARTÃO DE IDENTIDADE TÉCNICA --- */}
      <header className="relative pt-24 pb-24 px-6 border-b border-white/10 bg-[#050505] z-10">
        <div className="max-w-6xl mx-auto">
          
          {/* Top Bar: Status */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex justify-between items-center mb-12 text-[10px] font-mono text-zinc-500 uppercase tracking-widest"
          >
            <div className="flex items-center gap-2 text-green-500">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              SYSTEM ONLINE // AVAILABLE
            </div>
            <div>ID: 8492-VC // SP-BR</div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Esquerda: Identidade */}
            <div className="lg:col-span-7">
              <motion.h1 
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="text-6xl md:text-8xl font-black text-white tracking-tighter mb-4 leading-none"
              >
                VICTOR<br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-zinc-200 to-zinc-600">CORSINI</span>
              </motion.h1>
              
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="text-xl md:text-2xl font-bold text-zinc-400 mb-8 flex items-center gap-3"
              >
                <Terminal className="w-6 h-6 text-cyan-500" />
                <Typewriter text={DATA.profile.role} />
              </motion.div>

              {/* Badges de Hero */}
              <motion.div 
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="flex flex-wrap gap-4 mb-8"
              >
                {DATA.heroSkills.map((skill, i) => (
                  <motion.div 
                    key={i} 
                    variants={itemVariants}
                    className={`flex items-center gap-3 px-4 py-2 rounded border ${skill.border} ${skill.bg}`}
                  >
                    <skill.icon className={`w-5 h-5 ${skill.color}`} />
                    <div>
                      <div className={`text-xs font-black ${skill.color}`}>{skill.label}</div>
                      <div className="text-[9px] text-zinc-400 font-mono tracking-wider">{skill.sub}</div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>

              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2 }}
                className="text-zinc-400 text-base leading-relaxed border-l-4 border-cyan-500 pl-6 mb-10 max-w-xl"
              >
                {DATA.profile.bio}
              </motion.p>

              {/* Botões de Ação */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.4 }}
                className="flex flex-wrap gap-4"
              >
                <motion.a 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  href={`https://wa.me/55${DATA.profile.phone.replace(/\D/g,'')}`} target="_blank" className="flex items-center gap-2 px-8 py-4 bg-cyan-600 hover:bg-cyan-500 text-black font-bold rounded transition-colors shadow-lg shadow-cyan-900/20"
                >
                  <Phone size={18} /> WHATSAPP
                </motion.a>
                <motion.a 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  href={DATA.profile.linkedin} target="_blank" className="flex items-center gap-2 px-8 py-4 border border-zinc-700 hover:border-white text-white font-bold rounded transition-colors"
                >
                  <Linkedin size={18} /> LINKEDIN
                </motion.a>
                <motion.a 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  href={DATA.profile.github} target="_blank" className="flex items-center gap-2 px-8 py-4 border border-zinc-700 hover:border-white text-white font-bold rounded transition-colors"
                >
                  <Github size={18} /> GITHUB
                </motion.a>
              </motion.div>
            </div>

            {/* Direita: Elemento Visual Decorativo (Cyber Circle) */}
            <div className="lg:col-span-5 hidden lg:flex justify-center items-center">
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="w-[400px] h-[400px] border border-dashed border-zinc-800 rounded-full flex items-center justify-center relative"
              >
                <div className="absolute w-[300px] h-[300px] border border-cyan-900/30 rounded-full"></div>
                <div className="absolute w-[200px] h-[200px] border border-zinc-800 rounded-full"></div>
                <Cpu className="w-24 h-24 text-zinc-800" />
                
                {/* Orbiting Icons */}
                <motion.div className="absolute top-0 bg-[#050505] p-2 rounded-full border border-cyan-500/50"><Code2 className="w-6 h-6 text-cyan-500"/></motion.div>
                <motion.div className="absolute bottom-0 bg-[#050505] p-2 rounded-full border border-purple-500/50"><Globe className="w-6 h-6 text-purple-500"/></motion.div>
              </motion.div>
            </div>

          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 relative z-10">
        
        {/* 1. ARSENAL TÉCNICO DETALHADO */}
        <section className="py-20">
          <SectionHeader title="ARSENAL TÉCNICO" icon={Cpu} />
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {DATA.skills.map((skill, i) => (
              <TechStackCard key={i} data={skill} index={i} />
            ))}
          </motion.div>
        </section>

        {/* 2. PROJETOS (COM EFEITO DE ENTRADA) */}
        <section className="py-10">
          <SectionHeader title="PROJETOS DESTAQUE" icon={Layers} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {DATA.projects.map((project, i) => (
              <motion.div 
                initial={{ opacity: 0, x: i % 2 === 0 ? -50 : 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.2 }}
                key={i} 
                className={`group bg-[#0a0a0a] border border-white/10 p-8 rounded-xl transition-all shadow-lg hover:shadow-[0_0_30px_rgba(6,182,212,0.1)]
                  ${project.type === 'RESTRICTED' ? 'hover:border-red-500/40 hover:shadow-[0_0_30px_rgba(220,38,38,0.15)]' : 'hover:border-cyan-500/40'}
                `}
              >
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded border border-white/5 transition-colors
                      ${project.type === 'RESTRICTED' 
                        ? 'bg-zinc-900 group-hover:bg-red-950/20 group-hover:text-red-500 text-zinc-400' 
                        : 'bg-zinc-900 group-hover:bg-cyan-900/20 group-hover:text-cyan-400 text-zinc-400'
                      }`}>
                      {project.type === "COMMERCIAL" ? <Briefcase size={24}/> : project.type === "RESTRICTED" ? <Lock size={24}/> : <Award size={24}/>}
                    </div>
                    <div>
                      <h3 className={`text-xl font-bold ${project.type === 'RESTRICTED' ? 'text-zinc-200 group-hover:text-red-400 transition-colors' : 'text-white'}`}>{project.title}</h3>
                      <div className="text-[10px] font-mono text-zinc-500 uppercase">{project.role}</div>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-1 rounded border 
                    ${project.status === 'PRODUCTION' || project.status === 'ACTIVE' ? 'border-emerald-500/50 text-emerald-400' 
                    : project.status === 'LOADING...' ? 'border-yellow-500/50 text-yellow-400 animate-pulse'
                    : 'border-blue-500/50 text-blue-400'}`}>
                    {project.status}
                  </span>
                </div>

                <p className={`text-sm leading-relaxed mb-6 pl-2 border-l-2 transition-colors
                  ${project.type === 'RESTRICTED' 
                    ? 'text-zinc-500 border-zinc-800 group-hover:text-red-400/70 group-hover:border-red-900/50 font-mono' 
                    : 'text-zinc-400 border-zinc-800 group-hover:border-cyan-500/50'
                  }`}>
                  {project.desc}
                </p>
                
                <div className="flex flex-wrap gap-2 mb-6">
                  {project.tech.map((t) => (
                    <span key={t} className="px-2 py-1 bg-zinc-900 text-zinc-300 text-[10px] font-bold font-mono border border-white/10 rounded">
                      {t}
                    </span>
                  ))}
                </div>

                {project.type !== 'RESTRICTED' && (
                  <a 
                    href={project.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="pt-4 border-t border-white/5 flex items-center justify-end text-xs font-bold text-white group-hover:text-cyan-400 transition-colors cursor-pointer"
                  >
                    VER DETALHES <ArrowUpRight size={14} className="ml-1" />
                  </a>
                )}
              </motion.div>
            ))}
          </div>
        </section>

        {/* 3. TIMELINE (ANIMADA) */}
        <section className="py-20">
          <SectionHeader title="CARREIRA & TRAJETÓRIA" icon={Briefcase} />
          <div className="border-l-2 border-zinc-800 ml-4 pl-10 space-y-12 relative">
            {DATA.timeline.map((item, i) => (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                key={i} 
                className="relative"
              >
                <div className={`absolute -left-[49px] top-1.5 w-6 h-6 bg-[#020202] border-4 rounded-full flex items-center justify-center ${item.type === 'EDUCATION' ? 'border-purple-600' : 'border-cyan-600'}`}>
                  <div className={`w-2 h-2 rounded-full ${item.type === 'EDUCATION' ? 'bg-purple-600' : 'bg-cyan-600'}`}></div>
                </div>
                <span className={`text-[10px] font-bold font-mono mb-2 inline-block px-2 py-0.5 rounded border ${item.type === 'EDUCATION' ? 'bg-purple-900/20 text-purple-400 border-purple-500/30' : 'bg-cyan-900/20 text-cyan-400 border-cyan-500/30'}`}>
                  {item.year}
                </span>
                <h4 className="text-xl font-bold text-white mb-1">{item.title}</h4>
                <div className="text-sm text-zinc-400 mb-2 font-bold uppercase tracking-wide flex items-center gap-2">
                  <MapPin size={12} /> {item.local}
                </div>
                <p className="text-sm text-zinc-500 leading-relaxed max-w-xl">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="border-t border-white/10 pt-16 pb-8 mt-12">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8 bg-zinc-900/20 p-8 rounded-2xl border border-white/5">
            <div className="text-center md:text-left">
              <h2 className="text-2xl font-black text-white mb-2">VAMOS CONVERSAR?</h2>
              <p className="text-zinc-500 text-sm">Disponível para integrar seu time imediatamente.</p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
               <a href={`https://wa.me/55${DATA.profile.phone.replace(/\D/g,'')}`} target="_blank" className="flex items-center justify-center gap-2 px-6 py-3 bg-zinc-900 border border-zinc-700 hover:border-green-500 text-white font-bold rounded-lg transition-all group">
                 <Phone size={18} className="text-green-500 group-hover:animate-bounce" /> WhatsApp
               </a>
               <a href={`mailto:${DATA.profile.email}`} className="flex items-center justify-center gap-2 px-6 py-3 bg-white text-black font-bold rounded-lg hover:bg-cyan-300 transition-all">
                 <Mail size={18} /> Email
               </a>
            </div>
          </div>
          <div className="text-center mt-12 text-[10px] text-zinc-700 font-mono uppercase tracking-widest">
            © 2025 Victor Corsini // System v8.0
          </div>
        </footer>

      </div>
    </main>
  );
}