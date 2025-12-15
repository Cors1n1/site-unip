  "use client";

  /* ================================================================================
    CORSINI SINGULARITY SYSTEM v1.0
    Architecture: Monolithic Client Component
    Tech: React Three Fiber + GLSL Shaders + Framer Motion
    Complexity: EXTREME
    ================================================================================
  */

  import React, { useState, useRef, useEffect, Suspense } from "react";
  import { Canvas, useFrame, useThree } from "@react-three/fiber";
  import { 
    Stars, 
    Float, 
    PerspectiveCamera, 
    shaderMaterial,
    Sparkles
  } from "@react-three/drei";
  import * as THREE from "three";
  import { extend } from "@react-three/fiber";
  import { motion, AnimatePresence } from "framer-motion";
  import { Cpu, Shield, Activity, Code, ArrowRight } from "lucide-react";

  // --- 1. SHADERS (A Mágica do GPU) ---
  // Isso roda direto na placa de vídeo para criar o efeito de Buraco Negro/Portal

  const PortalMaterial = shaderMaterial(
    {
      uTime: 0,
      uColorStart: new THREE.Color("#000000"),
      uColorEnd: new THREE.Color("#00ffff"),
      uHover: 0,
    },
    // Vertex Shader
    `
      varying vec2 vUv;
      varying float vDisplacement;
      uniform float uTime;
      uniform float uHover;

      // Perlin Noise function (simplificada)
      vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
      vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
      float snoise(vec3 v) { 
        const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
        const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);
        vec3 i  = floor(v + dot(v, C.yyy) );
        vec3 x0 = v - i + dot(i, C.xxx) ;
        vec3 g = step(x0.yzx, x0.xyz);
        vec3 l = 1.0 - g;
        vec3 i1 = min( g.xyz, l.zxy );
        vec3 i2 = max( g.xyz, l.zxy );
        vec3 x1 = x0 - i1 + C.xxx;
        vec3 x2 = x0 - i2 + C.yyy;
        vec3 x3 = x0 - D.yyy;
        i = mod289(i); 
        vec4 p = permute( permute( permute( 
                  i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
                + i.y + vec4(0.0, i1.y, i2.y, 1.0 )) 
                + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));
        float n_ = 0.142857142857;
        vec3  ns = n_ * D.wyz - D.xzx;
        vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
        vec4 x_ = floor(j * ns.z);
        vec4 y_ = floor(j - 7.0 * x_ );
        vec4 x = x_ *ns.x + ns.yyyy;
        vec4 y = y_ *ns.x + ns.yyyy;
        vec4 h = 1.0 - abs(x) - abs(y);
        vec4 b0 = vec4( x.xy, y.xy );
        vec4 b1 = vec4( x.zw, y.zw );
        vec4 s0 = floor(b0)*2.0 + 1.0;
        vec4 s1 = floor(b1)*2.0 + 1.0;
        vec4 sh = -step(h, vec4(0.0));
        vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
        vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;
        vec3 p0 = vec3(a0.xy,h.x);
        vec3 p1 = vec3(a0.zw,h.y);
        vec3 p2 = vec3(a1.xy,h.z);
        vec3 p3 = vec3(a1.zw,h.w);
        vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
        p0 *= norm.x;
        p1 *= norm.y;
        p2 *= norm.z;
        p3 *= norm.w;
        vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
        m = m * m;
        return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1), 
                                      dot(p2,x2), dot(p3,x3) ) );
      }

      void main() {
        vUv = uv;
        // Animação complexa de distorção baseada no tempo e hover
        float noise = snoise(position * 1.5 + uTime * 0.5);
        vDisplacement = noise;
        
        vec3 newPos = position + normal * (noise * (0.5 + uHover));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(newPos, 1.0);
      }
    `,
    // Fragment Shader
    `
      uniform float uTime;
      uniform vec3 uColorStart;
      uniform vec3 uColorEnd;
      uniform float uHover;
      varying vec2 vUv;
      varying float vDisplacement;

      void main() {
        // Mistura de cores baseada na distorção do Vertex Shader
        float mixStrength = (vDisplacement + 0.5) * 0.8;
        
        // Cor pulsa com o tempo e muda com hover
        vec3 color = mix(uColorStart, uColorEnd, mixStrength + (sin(uTime) * 0.1));
        
        // Adiciona um brilho extra (bloom fake)
        float glow = smoothstep(0.0, 1.0, mixStrength);
        
        // Efeito de scanline
        float scanline = sin(vUv.y * 100.0 + uTime * 5.0) * 0.1;

        gl_FragColor = vec4(color + glow * 0.5 + scanline, 1.0);
      }
    `
  );

  extend({ PortalMaterial });

  // --- 2. DADOS DO SISTEMA ---

  const SYSTEM_DATA = {
    user: "CORSINI",
    class: "System Architect",
    clearance: "LEVEL 5 (OMNI)",
    stats: [
      { label: "UPTIME", val: "99.99%" },
      { label: "LATENCY", val: "12ms" },
      { label: "CORES", val: "128" },
    ],
    logs: [
      "Initializing neural handshake...",
      "Loading React fiber nodes...",
      "Bypassing mainframe security...",
      "Access granted: 0x1A4F",
      "Welcome back, Corsini."
    ],
    projects: [
      {
        id: "01",
        title: "QUANTUM_DASH",
        desc: "Financial AI analytics with 3D visualization.",
        tech: "THREE.JS / PYTHON",
        status: "ACTIVE"
      },
      {
        id: "02",
        title: "NEBULA_OS",
        desc: "Web-based operating system using WASM.",
        tech: "RUST / REACT",
        status: "COMPILING"
      },
      {
        id: "03",
        title: "VOID_MARKET",
        desc: "Decentralized exchange with zero latency.",
        tech: "SOLANA / NEXT",
        status: "DEPLOYED"
      },
      {
        id: "04",
        title: "CYBER_SEC",
        desc: "Biometric auth protocol layer.",
        tech: "GO / DOCKER",
        status: "CLASSIFIED"
      }
    ]
  };

  // --- 3. COMPONENTES 3D (R3F) ---

  // O Núcleo do Buraco Negro (Objeto Principal)
  const SingularityCore = ({ hovered }: { hovered: boolean }) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const meshRef = useRef<any>(null);
    
    useFrame((state, delta) => {
      if (meshRef.current) {
        meshRef.current.rotation.y += delta * 0.2;
        meshRef.current.rotation.x += delta * 0.1;
        // Atualiza uniformes do shader
        meshRef.current.material.uniforms.uTime.value = state.clock.elapsedTime;
        meshRef.current.material.uniforms.uHover.value = THREE.MathUtils.lerp(
          meshRef.current.material.uniforms.uHover.value,
          hovered ? 1.0 : 0.0,
          0.1
        );
      }
    });

    return (
      <Float speed={2} rotationIntensity={1} floatIntensity={1}>
        <mesh ref={meshRef} scale={[1.5, 1.5, 1.5]}>
          {/* Geometria complexa: Torus Knot */}
          <torusKnotGeometry args={[1, 0.3, 128, 32]} />
          {/* Nosso Shader Material Personalizado */}
          {/* @ts-expect-error - Shader material types */}
          <portalMaterial 
            key={PortalMaterial.key} 
            transparent 
            wireframe={false}
          />
        </mesh>
        {/* Partículas ao redor do núcleo */}
        <Sparkles count={100} scale={4} size={4} speed={0.4} opacity={0.5} color="#00ffff" />
      </Float>
    );
  };

  // Campo de Estrelas que reage ao mouse
  const WarpField = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const starsRef = useRef<any>(null);
    const { mouse } = useThree();

    useFrame(() => {
      if (starsRef.current) {
        // Move o campo de estrelas baseado no mouse para dar paralaxe
        starsRef.current.rotation.x = mouse.y * 0.2;
        starsRef.current.rotation.y = mouse.x * 0.2;
      }
    });

    return (
      <group ref={starsRef}>
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      </group>
    );
  };

  // Cena Principal
  const Scene = ({ onHover }: { onHover: (v: boolean) => void }) => {
    return (
      <>
        <PerspectiveCamera makeDefault position={[0, 0, 8]} />
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={2} color="#00ffff" />
        <pointLight position={[-10, -10, -10]} intensity={2} color="#ff00ff" />
        
        <group onPointerOver={() => onHover(true)} onPointerOut={() => onHover(false)}>
          <SingularityCore hovered={false} />
        </group>
        
        <WarpField />
      </>
    );
  };

  // --- 4. COMPONENTES DE UI (HUD) ---

  // Efeito de Digitação "Hacker"
  const DecryptText = ({ text, speed = 50, className }: { text: string, speed?: number, className?: string }) => {
    const [display, setDisplay] = useState("");
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&";
    
    useEffect(() => {
      let i = 0;
      const interval = setInterval(() => {
        setDisplay(text.split("").map((char, index) => {
          if (index < i) return char;
          return chars[Math.floor(Math.random() * chars.length)];
        }).join(""));
        
        if (i >= text.length) clearInterval(interval);
        i += 1 / 3; // Velocidade de resolução
      }, speed);
      return () => clearInterval(interval);
    }, [text, speed]);

    return <span className={`font-mono ${className}`}>{display}</span>;
  };

  // Botão Sci-Fi
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const CyberButton = ({ children, onClick, active = false }: any) => (
    <button 
      onClick={onClick}
      className={`
        relative px-6 py-3 font-mono text-sm tracking-widest uppercase transition-all duration-300 group
        ${active ? "bg-cyan-900/40 text-cyan-400 border-cyan-500" : "bg-black/50 text-gray-500 border-gray-800 hover:text-cyan-400 hover:border-cyan-500/50"}
        border backdrop-blur-md overflow-hidden clip-path-slant
      `}
    >
      {/* Scanline no hover */}
      <div className="absolute inset-0 bg-cyan-500/20 translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-300"></div>
      <span className="relative z-10 flex items-center gap-2">
        {active && <span className="w-2 h-2 bg-cyan-500 animate-pulse"></span>}
        {children}
      </span>
    </button>
  );

  // Painel de Dados Lateral
  const DataPanel = () => {
    const [logs, setLogs] = useState<string[]>([]);
    
    // Simulador de logs do sistema
    useEffect(() => {
      let i = 0;
      const interval = setInterval(() => {
        if (i < SYSTEM_DATA.logs.length) {
          setLogs(prev => [...prev, SYSTEM_DATA.logs[i]]);
          i++;
        } else {
          // Gera logs aleatórios para parecer vivo
          const randomLogs = ["Ping: 14ms", "Syncing...", "Memory OK", "Packet traced"];
          if (Math.random() > 0.7) {
            setLogs(prev => [...prev.slice(1), randomLogs[Math.floor(Math.random() * randomLogs.length)]]);
          }
        }
      }, 800);
      return () => clearInterval(interval);
    }, []);

    return (
      <div className="hidden lg:flex flex-col gap-4 w-64 p-4 border-r border-white/10 h-full bg-black/20 backdrop-blur-sm">
        <div className="border-b border-white/10 pb-4">
          <h2 className="text-cyan-500 font-bold text-xs tracking-[0.2em] mb-2">SYSTEM_TELEMETRY</h2>
          <div className="grid grid-cols-2 gap-2">
            {SYSTEM_DATA.stats.map(stat => (
              <div key={stat.label} className="bg-white/5 p-2 rounded border border-white/5">
                <div className="text-[10px] text-gray-500">{stat.label}</div>
                <div className="text-sm text-white font-mono">{stat.val}</div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="flex-grow overflow-hidden relative">
          <h2 className="text-cyan-500 font-bold text-xs tracking-[0.2em] mb-2">CONSOLE_LOG</h2>
          <div className="font-mono text-[10px] text-green-500 space-y-1 opacity-80">
            {logs.map((log, i) => (
              // CORREÇÃO: &gt; em vez de >
              <div key={i} className="animate-fade-in">&gt; {log}</div>
            ))}
          </div>
          {/* Degradê para esconder logs antigos */}
          <div className="absolute bottom-0 w-full h-10 bg-gradient-to-t from-black to-transparent"></div>
        </div>

        <div className="border-t border-white/10 pt-4">
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Shield className="w-3 h-3 text-cyan-500" />
            SECURE_CONNECTION
          </div>
        </div>
      </div>
    );
  };

  // --- 5. COMPONENTE PRINCIPAL DA PÁGINA ---

  export default function SingularityPage() {
    const [activeTab, setActiveTab] = useState("HOME");
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [coreHovered, setCoreHovered] = useState(false);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [mounted, setMounted] = useState(false);
    const [audioEnabled, setAudioEnabled] = useState(false);

    // Efeito de Boot
    useEffect(() => {
      setMounted(true);
    }, []);

    // Conteúdo Dinâmico baseado na aba
    const renderContent = () => {
      if (activeTab === "HOME") {
        return (
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -20 }}
            className="max-w-3xl"
          >
            <div className="inline-block px-3 py-1 mb-6 border border-cyan-500/30 bg-cyan-900/20 rounded-full text-cyan-400 text-xs font-bold tracking-widest animate-pulse">
              SYSTEM_ONLINE
            </div>
            <h1 className="text-6xl md:text-8xl font-black text-white tracking-tighter mb-6 relative">
              <span className="absolute -left-10 top-0 text-cyan-500/20 blur-sm pointer-events-none">{SYSTEM_DATA.user}</span>
              <DecryptText text={SYSTEM_DATA.user} className="text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-100 to-white" />
            </h1>
            <p className="text-xl text-gray-400 max-w-xl leading-relaxed border-l-2 border-cyan-500 pl-6">
              Architecting the digital void. <br/>
              <span className="text-cyan-400 font-mono">Full Stack Engineer</span> specializing in high-performance rendering and secure systems.
            </p>
            
            <div className="flex gap-4 mt-10">
              <button 
                onClick={() => setActiveTab("PROJECTS")}
                className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-black px-8 py-4 font-bold rounded-sm transition-all hover:scale-105"
              >
                INITIALIZE_PROJECTS <ArrowRight className="w-4 h-4" />
              </button>
              <button className="flex items-center gap-2 border border-white/20 hover:bg-white/10 text-white px-8 py-4 font-bold rounded-sm transition-all">
                <Code className="w-4 h-4" /> GITHUB_REPO
              </button>
            </div>
          </motion.div>
        );
      }

      if (activeTab === "PROJECTS") {
        return (
          <motion.div 
            initial={{ opacity: 0, x: 50 }} 
            animate={{ opacity: 1, x: 0 }} 
            className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl"
          >
            {SYSTEM_DATA.projects.map((project, i) => (
              <div 
                key={i} 
                className="group relative bg-black/40 border border-white/10 hover:border-cyan-500/50 p-6 backdrop-blur-md transition-all hover:-translate-y-1 hover:shadow-[0_0_30px_rgba(6,182,212,0.1)] overflow-hidden"
              >
                {/* Corner Accents */}
                <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                
                <div className="flex justify-between items-start mb-4">
                  <span className="text-xs font-mono text-cyan-500">PRJ_{project.id}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded border ${project.status === 'ACTIVE' ? 'border-green-500 text-green-500' : 'border-gray-500 text-gray-500'}`}>
                    {project.status}
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-cyan-400 transition-colors">{project.title}</h3>
                <p className="text-sm text-gray-400 mb-6">{project.desc}</p>
                <div className="flex items-center justify-between border-t border-white/5 pt-4">
                  <span className="text-xs font-mono text-gray-500">{project.tech}</span>
                  <ArrowRight className="w-4 h-4 text-cyan-500 -translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all" />
                </div>
              </div>
            ))}
          </motion.div>
        );
      }
      return null;
    };

    return (
      <main className="h-screen w-screen bg-[#050505] text-slate-300 font-sans overflow-hidden relative selection:bg-cyan-500/30 selection:text-white">
        
        {/* 1. CAMADA 3D (BACKGROUND) */}
        <div className="absolute inset-0 z-0">
          <Canvas>
            <Suspense fallback={null}>
              <Scene onHover={setCoreHovered} />
              {/* Efeitos de Pós-Processamento poderiam entrar aqui */}
            </Suspense>
          </Canvas>
        </div>

        {/* 2. CAMADA DE OVERLAY (SCANLINES + VIGNETTE) */}
        <div className="absolute inset-0 z-10 pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.05]"></div>
        <div className="absolute inset-0 z-10 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%] opacity-20"></div>
        <div className="absolute inset-0 z-10 pointer-events-none bg-[radial-gradient(circle,transparent_60%,#000000_100%)]"></div>

        {/* 3. CAMADA DE INTERFACE (UI) */}
        <div className="absolute inset-0 z-20 flex flex-col md:flex-row">
          
          {/* Sidebar Esquerda (Telemetria) */}
          <DataPanel />

          {/* Área Principal */}
          <div className="flex-grow flex flex-col relative">
            
            {/* Top Bar */}
            <header className="flex justify-between items-center p-6 border-b border-white/10 bg-black/20 backdrop-blur-sm">
              <div className="flex items-center gap-4">
                <Cpu className="w-5 h-5 text-cyan-500 animate-pulse" />
                <div className="text-xs font-bold tracking-widest text-white">
                  CORSINI_OS <span className="text-gray-600">v2.0.4</span>
                </div>
              </div>

              <nav className="hidden md:flex gap-2">
                <CyberButton active={activeTab === "HOME"} onClick={() => setActiveTab("HOME")}>
                  MAIN_DASH
                </CyberButton>
                <CyberButton active={activeTab === "PROJECTS"} onClick={() => setActiveTab("PROJECTS")}>
                  MODULES
                </CyberButton>
                <CyberButton active={activeTab === "CONTACT"} onClick={() => setActiveTab("CONTACT")}>
                  COMMS
                </CyberButton>
              </nav>

              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setAudioEnabled(!audioEnabled)}
                  className={`p-2 border rounded hover:bg-white/10 transition-colors ${audioEnabled ? 'border-cyan-500 text-cyan-500' : 'border-gray-700 text-gray-500'}`}
                >
                  <Activity className="w-4 h-4" />
                </button>
                <div className="text-right hidden sm:block">
                  <div className="text-[10px] text-gray-500">SESSION ID</div>
                  <div className="text-xs font-mono text-cyan-500">0x3F2A9C</div>
                </div>
              </div>
            </header>

            {/* Área de Conteúdo Central */}
            <section className="flex-grow p-6 md:p-12 overflow-y-auto flex items-center relative">
              {/* Elementos Decorativos de Fundo da UI */}
              <div className="absolute top-1/2 left-10 w-[1px] h-1/2 bg-gradient-to-b from-transparent via-cyan-900/50 to-transparent"></div>
              
              <AnimatePresence mode="wait">
                {renderContent()}
              </AnimatePresence>
            </section>

            {/* Footer Bar */}
            <footer className="p-4 border-t border-white/10 flex justify-between text-[10px] text-gray-500 uppercase tracking-widest bg-black/40 backdrop-blur-md">
              <div className="flex gap-4">
                <span>Memory: 64TB</span>
                <span>Net: SECURE</span>
              </div>
              <div className="flex gap-4">
                <span className="animate-pulse text-green-500">SYSTEM STABLE</span>
                <span>© 2025 CORSINI LABS</span>
              </div>
            </footer>
          </div>
        </div>

        {/* 4. ESTILOS GLOBAIS EXTRAS */}
        <style jsx global>{`
          .clip-path-slant {
            clip-path: polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px);
          }
          @keyframes fade-in {
            from { opacity: 0; transform: translateY(5px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in {
            animation: fade-in 0.3s ease-out forwards;
          }
        `}</style>
      </main>
    );
  }