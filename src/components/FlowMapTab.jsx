import React, { useState, useEffect, useCallback } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  MarkerType,
  Handle,
  Position,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import opencodeClient from "../utils/opencodeClient";
import { parseAIResponse } from "../utils/jsonParser";
import { saveEntry } from "../utils/storage";
import { exportToMarkdown } from "../utils/exportUtils";

const MODEL = "kimi-k2.6";

const SYSTEM_PROMPT = `You are a senior system architect. Generate a highly detailed, production-grade system flow diagram as strict JSON. No markdown fences. No explanations. Ensure all strings are properly escaped (e.g., escape quotes and use \\n for newlines). Do not use trailing commas.
Return: {
  "nodes": [
    { "id": "1", "data": { "label": "Client App", "type": "Client", "description": "Web3 Client DApp built in React.js. Initiates transactions by calling window.ethereum, signing payloads, and sending request data in JSON-RPC format to the API Gateway." }, "position": { "x": 0, "y": 150 } }
  ],
  "edges": [
    { "id": "e1-2", "source": "1", "target": "2", "label": "signs payload", "animated": true }
  ]
}
Rules:
- Layout: Establish a strict, clean HORIZONTAL layout flow (left-to-right).
- Coordinates:
  * "x" represents the pipeline depth and MUST increase steadily from left to right (e.g., Clients/Consumers at x=0, Gateway/Load Balancers at x=280, Authentication/APIs at x=560, Core Services/Processors/Workers at x=840, Databases/Caches/Ledgers at x=1120, External/Oracle Networks at x=1400).
  * "y" represents vertical alignment tiers (e.g., use different y levels spaced ~150px apart if there are multiple concurrent nodes in the same architectural tier, to prevent overlaps).
- Node Data:
  * Each node's data object MUST include: "label" (string), "type" (one of: Client, Gateway, Load Balancer, Service, Database, Cache, Queue, Worker, External, Oracle), and "description" (a very detailed paragraph explaining what the component does, the tech/protocols used, and inputs/outputs).
- Edges:
  * Every edge must have id (string "e-source-target"), source, target, and an optional label string.
  * Set "animated": true on critical or asynchronous data paths.
- Ensure the diagram is in-depth and comprehensive, containing 8-15 nodes for a thorough structural overview.`;

function NeonNode({ data }) {
  // Determine color theme based on node type (case-insensitive)
  const type = (data.type || "").toLowerCase();
  
  let typeStyles = {
    bg: "bg-zinc-950/80",
    border: "border-zinc-800",
    hoverBorder: "hover:border-zinc-400",
    text: "text-zinc-200",
    glow: "shadow-[0_0_15px_rgba(255,255,255,0.01)] hover:shadow-[0_0_20px_rgba(255,255,255,0.06)]",
    tagColor: "text-zinc-500",
  };

  if (type.includes("client") || type.includes("frontend") || type.includes("consumer") || type.includes("user")) {
    typeStyles = {
      bg: "bg-blue-950/30",
      border: "border-blue-900/60",
      hoverBorder: "hover:border-blue-400",
      text: "text-blue-100",
      glow: "shadow-[0_0_15px_rgba(59,130,246,0.05)] hover:shadow-[0_0_20px_rgba(59,130,246,0.15)]",
      tagColor: "text-blue-450",
    };
  } else if (type.includes("gateway") || type.includes("proxy") || type.includes("load balancer") || type.includes("ingress")) {
    typeStyles = {
      bg: "bg-amber-950/30",
      border: "border-amber-900/60",
      hoverBorder: "hover:border-amber-400",
      text: "text-amber-100",
      glow: "shadow-[0_0_15px_rgba(245,158,11,0.05)] hover:shadow-[0_0_20px_rgba(245,158,11,0.15)]",
      tagColor: "text-amber-450",
    };
  } else if (type.includes("service") || type.includes("api") || type.includes("backend") || type.includes("smart contract") || type.includes("contract")) {
    typeStyles = {
      bg: "bg-emerald-950/30",
      border: "border-emerald-900/60",
      hoverBorder: "hover:border-emerald-400",
      text: "text-emerald-100",
      glow: "shadow-[0_0_15px_rgba(16,185,129,0.05)] hover:shadow-[0_0_20px_rgba(16,185,129,0.15)]",
      tagColor: "text-emerald-450",
    };
  } else if (type.includes("database") || type.includes("ledger") || type.includes("storage")) {
    typeStyles = {
      bg: "bg-purple-950/30",
      border: "border-purple-900/60",
      hoverBorder: "hover:border-purple-400",
      text: "text-purple-100",
      glow: "shadow-[0_0_15px_rgba(139,92,246,0.05)] hover:shadow-[0_0_20px_rgba(139,92,246,0.15)]",
      tagColor: "text-purple-450",
    };
  } else if (type.includes("cache") || type.includes("redis")) {
    typeStyles = {
      bg: "bg-rose-950/30",
      border: "border-rose-900/60",
      hoverBorder: "hover:border-rose-400",
      text: "text-rose-100",
      glow: "shadow-[0_0_15px_rgba(244,63,94,0.05)] hover:shadow-[0_0_20px_rgba(244,63,94,0.15)]",
      tagColor: "text-rose-450",
    };
  } else if (type.includes("queue") || type.includes("worker") || type.includes("listener") || type.includes("oracle")) {
    typeStyles = {
      bg: "bg-teal-950/30",
      border: "border-teal-900/60",
      hoverBorder: "hover:border-teal-400",
      text: "text-teal-100",
      glow: "shadow-[0_0_15px_rgba(20,184,166,0.05)] hover:shadow-[0_0_20px_rgba(20,184,166,0.15)]",
      tagColor: "text-teal-450",
    };
  } else if (type.includes("external") || type.includes("api") || type.includes("network")) {
    typeStyles = {
      bg: "bg-violet-950/30",
      border: "border-violet-900/60",
      hoverBorder: "hover:border-violet-400",
      text: "text-violet-100",
      glow: "shadow-[0_0_15px_rgba(109,40,217,0.05)] hover:shadow-[0_0_20px_rgba(109,40,217,0.15)]",
      tagColor: "text-violet-450",
    };
  }

  return (
    <div className={`group relative px-5 py-3 rounded-xl border transition-all duration-300 cursor-pointer min-w-[150px] text-center ${typeStyles.bg} ${typeStyles.border} ${typeStyles.hoverBorder} ${typeStyles.glow}`}>
      <Handle
        type="target"
        position={Position.Left}
        className="!bg-zinc-650 !w-2 !h-2 !border-0"
      />
      
      {data.type && (
        <span className={`text-[8px] font-black tracking-widest uppercase block mb-0.5 select-none ${typeStyles.tagColor}`}>
          {data.type}
        </span>
      )}

      <span className={`text-sm font-bold tracking-wide transition-colors duration-300 group-hover:text-white ${typeStyles.text}`}>
        {data.label}
      </span>
      
      <Handle
        type="source"
        position={Position.Right}
        className="!bg-zinc-650 !w-2 !h-2 !border-0"
      />
    </div>
  );
}

const nodeTypes = { neonNode: NeonNode };

const defaultEdgeOptions = {
  type: "smoothstep",
  style: { stroke: "#71717a", strokeWidth: 2.5 },
  markerEnd: {
    type: MarkerType.ArrowClosed,
    width: 22,
    height: 22,
    color: "#71717a",
  },
};

const formatEdges = (edges) => {
  return (edges || []).map((e) => ({
    ...e,
    type: e.type || "smoothstep",
    animated: e.animated !== false,
    style: { ...e.style, stroke: "#71717a", strokeWidth: 2.5 },
    markerEnd: {
      type: MarkerType.ArrowClosed,
      width: 22,
      height: 22,
      color: "#71717a",
    },
  }));
};

export default function FlowMapTab({ restoreData }) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [rawResponse, setRawResponse] = useState("");
  const [fullscreen, setFullscreen] = useState(false);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [hasResult, setHasResult] = useState(false);
  const [hoveredNode, setHoveredNode] = useState(null);

  useEffect(() => {
    if (restoreData) {
      setInput(restoreData.input);
      if (restoreData.output) {
        try {
          const parsed = JSON.parse(restoreData.output);
          setNodes(parsed.nodes || []);
          setEdges(formatEdges(parsed.edges || []));
          setHasResult(true);
        } catch {
          setHasResult(false);
        }
      }
      setError("");
      setRawResponse("");
    }
  }, [restoreData]);

  const handleGenerate = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setError("");
    setRawResponse("");
    setNodes([]);
    setEdges([]);
    setHasResult(false);
    try {
      const raw = await opencodeClient.callAI(SYSTEM_PROMPT, input, MODEL);
      setRawResponse(raw);
      const parsed = parseAIResponse(raw);
      if (parsed.success) {
        const flowNodes = (parsed.data.nodes || []).map((n) => {
          const incoming = (parsed.data.edges || [])
            .filter((e) => e.target === n.id)
            .map((e) => {
              const srcNode = parsed.data.nodes.find((nod) => nod.id === e.source);
              return `${srcNode ? srcNode.data.label : `Node ${e.source}`} ${e.label ? `(${e.label})` : ""}`;
            });
          const outgoing = (parsed.data.edges || [])
            .filter((e) => e.source === n.id)
            .map((e) => {
              const tgtNode = parsed.data.nodes.find((nod) => nod.id === e.target);
              return `${tgtNode ? tgtNode.data.label : `Node ${e.target}`} ${e.label ? `(${e.label})` : ""}`;
            });

          return {
            ...n,
            type: n.type || "neonNode",
            data: {
              ...n.data,
              incoming,
              outgoing
            }
          };
        });
        const formattedEdges = formatEdges(parsed.data.edges || []);
        setNodes(flowNodes);
        setEdges(formattedEdges);
        setHasResult(true);
        saveEntry("FlowMapTab", input, JSON.stringify({ nodes: flowNodes, edges: formattedEdges }));
      } else {
        setError(parsed.error || "Invalid JSON in AI response.");
      }
    } catch (err) {
      setError(err.message || "Unknown error during AI call.");
    } finally {
      setLoading(false);
    }
  };



  const handleExport = () => {
    if (!hasResult) return;
    const summary = {
      title: input,
      nodes: nodes.map((n) => `- ${n.data.label}`),
      edges: edges.map(
        (e) => `- ${nodes.find((n) => n.id === e.source)?.data.label || e.source} → ${nodes.find((n) => n.id === e.target)?.data.label || e.target}${e.label ? ` (${e.label})` : ""}`
      ),
    };
    exportToMarkdown("Flow Map", summary, "flow-map");
  };

  const flowContainerClass = fullscreen
    ? "fixed inset-0 z-50 bg-gray-950"
    : "w-full h-[500px]";

  return (
    <section className="space-y-8 max-w-5xl mx-auto">
      {/* Hero Section */}
      <div className="text-center py-4">
        <h2 className="text-4xl font-black text-white tracking-tight uppercase select-none">
          Flow Map
        </h2>
        <p className="text-sm text-zinc-400 mt-2 max-w-lg mx-auto font-medium tracking-wide">
          Describe a system architecture and watch the AI layout a complete, production-grade interactive diagram with connection flows.
        </p>
      </div>

      {/* Input Glass Card */}
      <div className="bg-zinc-900/25 border border-zinc-900 rounded-3xl p-6 shadow-2xl backdrop-blur-md space-y-4">
        <textarea
          className="w-full h-28 bg-zinc-950/40 border border-zinc-850 rounded-2xl px-5 py-4 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-555 focus:ring-1 focus:ring-zinc-500/30 resize-none font-mono transition-all leading-relaxed"
          placeholder='Describe your system architecture... (e.g., "Build a client-server authentication system with a rate limiter, Gateway, and Redis cache")'
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={handleGenerate}
              disabled={loading || !input.trim()}
              className="px-6 py-2.5 rounded-xl font-bold text-xs tracking-widest uppercase transition-all bg-white text-zinc-950 hover:bg-zinc-200 border border-white hover:border-zinc-200 disabled:bg-zinc-900/60 disabled:text-zinc-500 disabled:border-zinc-850 disabled:cursor-not-allowed shadow-[0_4px_20px_rgba(255,255,255,0.08)] disabled:shadow-none"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-3.5 w-3.5 text-zinc-950" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Generating…
                </span>
              ) : (
                "Generate Flow"
              )}
            </button>
          </div>

          {hasResult && !loading && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleExport}
                className="px-5 py-2.5 bg-zinc-950 hover:bg-zinc-900 text-zinc-300 hover:text-white font-bold rounded-xl text-xs border border-zinc-855 hover:border-zinc-750 transition-colors uppercase tracking-widest"
              >
                Export Markdown
              </button>
              <button
                onClick={() => setFullscreen(!fullscreen)}
                className="px-5 py-2.5 bg-zinc-950 hover:bg-zinc-900 text-zinc-300 hover:text-white font-bold rounded-xl text-xs border border-zinc-855 hover:border-zinc-750 transition-colors uppercase tracking-widest"
              >
                {fullscreen ? "Exit Fullscreen" : "Fullscreen"}
              </button>
            </div>
          )}
        </div>
      </div>

        {error && (
          <div className="bg-zinc-900 border border-red-900 text-red-200 px-4 py-3 rounded-lg text-sm space-y-2">
            <div className="flex items-start gap-2">
              <span className="text-red-500 font-bold shrink-0">⚠</span>
              <span>{error}</span>
            </div>
            {rawResponse && (
              <pre className="bg-black/40 rounded p-2 text-xs text-red-200 overflow-x-auto whitespace-pre-wrap max-h-32">
                {rawResponse}
              </pre>
            )}
            <button
              onClick={handleGenerate}
              className="mt-2 px-4 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold rounded transition-colors border border-zinc-700"
            >
              ↻ Retry
            </button>
          </div>
        )}

        {loading && (
          <div className="w-full h-[500px] bg-zinc-900/30 border border-zinc-850 rounded-xl flex items-center justify-center">
            <div className="text-center space-y-3">
              <svg className="animate-spin h-8 w-8 mx-auto text-zinc-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <p className="text-sm text-zinc-500 tracking-wider uppercase font-semibold">Mapping architecture…</p>
            </div>
          </div>
        )}

        {!loading && !error && hasResult && (
          <div className={flowContainerClass}>
            {fullscreen && (
              <button
                onClick={() => setFullscreen(false)}
                className="absolute top-4 right-4 z-10 px-4 py-2 bg-zinc-900 hover:bg-zinc-850 text-white rounded-xl text-sm border border-zinc-800 transition-colors uppercase tracking-wider font-bold"
              >
                Exit Fullscreen
              </button>
            )}
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              nodeTypes={nodeTypes}
              defaultEdgeOptions={defaultEdgeOptions}
              onNodeMouseEnter={(event, node) => setHoveredNode(node)}
              onNodeMouseLeave={() => setHoveredNode(null)}
              fitView
              attributionPosition="bottom-left"
              className="rounded-xl border border-zinc-900"
              style={{ background: "radial-gradient(circle at center, #0f121d 0%, #030406 100%)" }}
            >
              <Background color="#3f3f46" gap={18} size={1} />
              <Controls className="[&_button]:bg-zinc-950 [&_button]:border-zinc-850 [&_button]:text-zinc-300 [&_button]:fill-zinc-300 [&_svg]:fill-zinc-300 [&_button]:transition-colors [&_button:hover]:bg-zinc-800" />
              <MiniMap
                nodeColor="#fafafa"
                maskColor="rgba(9,9,11,0.8)"
                style={{ backgroundColor: "#030406", border: "1px solid #27272a" }}
              />
            </ReactFlow>

            {/* Hover Detail Overlay Panel */}
            {hoveredNode && (
              <div className="absolute top-4 right-4 z-20 w-80 bg-zinc-950/90 border border-zinc-850 backdrop-blur-md rounded-2xl p-5 shadow-[0_10px_40px_rgba(0,0,0,0.5)] space-y-4 animate-fade-in transition-all">
                <div className="flex items-center justify-between border-b border-zinc-900 pb-2.5">
                  <span className="text-[9px] font-black tracking-widest text-zinc-550 uppercase">
                    {hoveredNode.data.type || "Component"}
                  </span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                </div>
                
                <div>
                  <h4 className="text-xs font-black text-white tracking-wide uppercase">
                    {hoveredNode.data.label}
                  </h4>
                  <p className="text-[11px] text-zinc-400 mt-2 leading-relaxed">
                    {hoveredNode.data.description || "System architecture component."}
                  </p>
                </div>

                {/* Connections */}
                {(hoveredNode.data.incoming?.length > 0 || hoveredNode.data.outgoing?.length > 0) && (
                  <div className="border-t border-zinc-900 pt-3 space-y-3">
                    {hoveredNode.data.incoming?.length > 0 && (
                      <div>
                        <div className="text-[9px] font-black uppercase text-zinc-550 tracking-wider mb-1">
                          Inputs From
                        </div>
                        <ul className="space-y-1">
                          {hoveredNode.data.incoming.map((item, idx) => (
                            <li key={idx} className="text-[10px] text-zinc-400 flex items-center gap-1.5 truncate">
                              <span className="text-zinc-650">↙</span> {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {hoveredNode.data.outgoing?.length > 0 && (
                      <div>
                        <div className="text-[9px] font-black uppercase text-zinc-550 tracking-wider mb-1">
                          Outputs To
                        </div>
                        <ul className="space-y-1">
                          {hoveredNode.data.outgoing.map((item, idx) => (
                            <li key={idx} className="text-[10px] text-zinc-400 flex items-center gap-1.5 truncate">
                              <span className="text-zinc-650">↗</span> {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {!loading && !error && !hasResult && (
          <div className="text-center py-20 text-zinc-500 bg-zinc-900/10 rounded-2xl border border-zinc-900">
            <p className="text-base font-bold text-zinc-400 tracking-wider uppercase">No flow map generated yet.</p>
            <p className="text-sm mt-2 text-zinc-650">Describe your system and click Generate Flow.</p>
          </div>
        )}
    </section>
  );
}
