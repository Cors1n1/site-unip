"use client";

import { useEffect, useState, useCallback } from "react";
import { 
  ReactFlow, 
  Background, 
  Controls, 
  MiniMap, 
  useNodesState, 
  useEdgesState, 
  addEdge,
  Handle, 
  Position,
  Connection,
  Edge,
  Node,
  useReactFlow
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Trash2, CheckCircle, Circle, Plus, Save } from "lucide-react";

// --- TIPOS ---
interface DbNote {
  id: number;
  title: string;
  content: string;
  created_at: string;
  x: number;
  y: number;
}

interface DbEdge {
  react_flow_id: string;
  source: string;
  target: string;
}

// --- CARD CUSTOMIZADO ---
const NoteNode = ({ data, id }: { data: any, id: string }) => {
  const { title, content, onDelete, onToggleComplete, completed } = data;

  return (
    <div className={`
      relative group min-w-[250px] max-w-[300px] rounded-2xl border backdrop-blur-xl transition-all duration-300 shadow-2xl
      ${completed 
        ? "bg-emerald-900/40 border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.2)]" 
        : "bg-slate-900/80 border-white/10 hover:border-indigo-500/50"
      }
    `}>
      <Handle type="target" position={Position.Top} className="!bg-indigo-500 !w-3 !h-3" />
      <Handle type="source" position={Position.Bottom} className="!bg-pink-500 !w-3 !h-3" />

      <div className="p-5">
        <div className="flex justify-between items-start mb-3">
          <h3 className={`font-bold text-lg leading-tight ${completed ? "text-emerald-400 line-through decoration-2" : "text-white"}`}>
            {title}
          </h3>
          <button onClick={() => onToggleComplete(id)} className={`transition-colors ${completed ? "text-emerald-400" : "text-slate-500 hover:text-emerald-400"}`}>
            {completed ? <CheckCircle size={20} /> : <Circle size={20} />}
          </button>
        </div>
        <p className={`text-sm whitespace-pre-wrap mb-4 ${completed ? "text-emerald-200/60" : "text-slate-300"}`}>
          {content}
        </p>
        <div className="border-t border-white/5 pt-3 flex justify-between items-center">
          <span className="text-[10px] uppercase font-bold text-slate-600 tracking-widest">{completed ? "CONCLUÍDO" : "PENDENTE"}</span>
          <button onClick={() => onDelete(id)} className="text-slate-600 hover:text-red-400 transition-colors p-1 rounded hover:bg-red-500/10"><Trash2 size={16} /></button>
        </div>
      </div>
    </div>
  );
};

const nodeTypes = { note: NoteNode };

export default function NotesPage() {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Callbacks de manipulação
  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge({ ...params, animated: true, style: { stroke: '#6366f1', strokeWidth: 2 } }, eds)),
    [setEdges],
  );

  const onEdgeDoubleClick = useCallback((event: React.MouseEvent, edge: Edge) => {
    setEdges((eds) => eds.filter((e) => e.id !== edge.id));
  }, [setEdges]);

  const handleDelete = useCallback(async (nodeId: string) => {
    if (!confirm("Apagar nota?")) return;
    const dbId = nodeId.split("-")[1];
    try {
      await fetch(`http://127.0.0.1:8000/notes/${dbId}`, { method: "DELETE" });
      setNodes((nds) => nds.filter((n) => n.id !== nodeId));
    } catch (error) { console.error(error); }
  }, [setNodes]);

  const handleToggleComplete = useCallback((nodeId: string) => {
    setNodes((nds) => nds.map((n) => n.id === nodeId ? { ...n, data: { ...n.data, completed: !n.data.completed } } : n));
  }, [setNodes]);

  // --- CARREGAR DADOS (Layout Persistente) ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1. Busca Notas
        const notesRes = await fetch("http://127.0.0.1:8000/notes/");
        const notesData: DbNote[] = await notesRes.json();
        
        // 2. Busca Edges
        const edgesRes = await fetch("http://127.0.0.1:8000/edges/");
        const edgesData: DbEdge[] = await edgesRes.json();

        // Monta os Nodes
        const loadedNodes = notesData.map((note) => ({
          id: `note-${note.id}`,
          type: 'note',
          // Se tiver posição salva, usa. Se não, gera aleatório
          position: { 
            x: note.x || Math.random() * 500, 
            y: note.y || Math.random() * 300 
          },
          data: { 
            title: note.title, 
            content: note.content,
            completed: false,
            onDelete: handleDelete,
            onToggleComplete: handleToggleComplete
          },
        }));

        // Monta as Edges
        const loadedEdges = edgesData.map(e => ({
          id: e.react_flow_id,
          source: e.source,
          target: e.target,
          animated: true,
          style: { stroke: '#6366f1', strokeWidth: 2 }
        }));

        setNodes(loadedNodes);
        setEdges(loadedEdges);
      } catch (error) { console.error(error); }
    };
    fetchData();
  }, [setNodes, setEdges, handleDelete, handleToggleComplete]);

  // --- SALVAR LAYOUT ---
  const handleSaveLayout = async () => {
    setSaving(true);
    // Prepara os dados
    const nodesToSave = nodes.map(n => ({
      id: n.id,
      x: n.position.x,
      y: n.position.y
    }));

    const edgesToSave = edges.map(e => ({
      react_flow_id: e.id,
      source: e.source,
      target: e.target
    }));

    try {
      await fetch("http://127.0.0.1:8000/layout/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nodes: nodesToSave, edges: edgesToSave }),
      });
      // Feedback visual simples
      const btn = document.getElementById('save-btn');
      if(btn) btn.innerText = "Salvo!";
      setTimeout(() => { if(btn) btn.innerText = "Salvar Layout"; }, 2000);
    } catch (error) { console.error("Erro ao salvar", error); }
    finally { setSaving(false); }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;
    setLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/notes/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle, content: newContent }),
      });
      const newNote = await res.json();
      const newNode: Node = {
        id: `note-${newNote.id}`,
        type: 'note',
        position: { x: Math.random() * 400, y: Math.random() * 400 },
        data: { title: newNote.title, content: newNote.content, completed: false, onDelete: handleDelete, onToggleComplete: handleToggleComplete },
      };
      setNodes((nds) => [...nds, newNode]);
      setIsModalOpen(false);
      setNewTitle(""); setNewContent("");
    } catch (error) { console.error(error); } finally { setLoading(false); }
  };

  const globalStyles = (
    <style jsx global>{`
      .react-flow__attribution { display: none !important; }
      .react-flow__controls, .react-flow__minimap {
        background: rgba(15, 23, 42, 0.6) !important;
        backdrop-filter: blur(12px) !important;
        border: 1px solid rgba(255, 255, 255, 0.1) !important;
        border-radius: 12px !important;
        box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5) !important;
      }
      .react-flow__controls-button {
        background: transparent !important; border: none !important; border-bottom: none !important;
      }
      .react-flow__controls-button:hover { background: rgba(255, 255, 255, 0.1) !important; }
      .react-flow__controls-button svg { fill: #94a3b8 !important; }
      .react-flow__controls-button:hover svg { fill: #e2e8f0 !important; }
    `}</style>
  );

  return (
    <div className="w-full h-screen bg-[#0B0C15] relative overflow-hidden">
      {globalStyles}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-900/20 blur-[150px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-indigo-900/20 blur-[150px] rounded-full"></div>
      </div>

      <div className="absolute top-6 left-1/2 -translate-x-1/2 z-10 flex gap-4">
        <div className="bg-slate-900/80 backdrop-blur-md border border-white/10 px-2 py-2 rounded-full shadow-2xl flex items-center gap-2">
          
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-full font-bold text-sm transition-all shadow-lg shadow-indigo-900/30"
          >
            <Plus size={16} /> Nova Nota
          </button>

          <div className="h-6 w-px bg-white/10 mx-2"></div>

          <button 
            onClick={handleSaveLayout}
            id="save-btn"
            disabled={saving}
            className="flex items-center gap-2 text-slate-300 hover:text-white hover:bg-white/5 px-4 py-2 rounded-full font-medium text-sm transition-all"
          >
            <Save size={16} className={saving ? "animate-spin" : ""} /> 
            {saving ? "Salvando..." : "Salvar Layout"}
          </button>

        </div>
      </div>

      <div className="w-full h-full">
        <ReactFlow
          nodes={nodes} edges={edges}
          onNodesChange={onNodesChange} onEdgesChange={onEdgesChange}
          onConnect={onConnect} onEdgeDoubleClick={onEdgeDoubleClick}
          nodeTypes={nodeTypes} fitView className="bg-transparent"
        >
          <Background color="#ffffff" gap={25} size={1} className="opacity-[0.03]" />
          <Controls />
          <MiniMap nodeColor={() => '#6366f1'} maskColor="rgba(11, 12, 21, 0.8)" className="!bottom-10 !right-10" />
        </ReactFlow>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-slate-900/90 border border-white/10 p-6 rounded-2xl w-full max-w-md shadow-2xl relative backdrop-blur-xl">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-slate-500 hover:text-white">✕</button>
            <h2 className="text-xl font-bold text-white mb-4">Adicionar ao Mural</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <input autoFocus placeholder="Título" className="w-full bg-black/30 border border-white/10 rounded-xl p-3 text-white focus:border-indigo-500 outline-none" value={newTitle} onChange={e => setNewTitle(e.target.value)} />
              <textarea placeholder="Conteúdo..." rows={4} className="w-full bg-black/30 border border-white/10 rounded-xl p-3 text-slate-300 focus:border-indigo-500 outline-none resize-none" value={newContent} onChange={e => setNewContent(e.target.value)} />
              <button disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-indigo-900/20">{loading ? "Criando..." : "Colocar no Mural"}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}