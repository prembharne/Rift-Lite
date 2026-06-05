import React, { useState, useEffect } from "react";
import aiClient from "../utils/aiClient";
import { parseAIResponse } from "../utils/jsonParser";
import { saveEntry, getHistory } from "../utils/storage";
import { exportToMarkdown } from "../utils/exportUtils";
import ResultCard from "./ResultCard";
import LoadingSkeleton from "./LoadingSkeleton";

/**
 * SpecTab.jsx — Spec generation workflow.
 * Calls AI, parses structured JSON, renders via ResultCard.
 */

const SYSTEM_PROMPT = `You are a Senior Level Architecture System Designer. Your task is to provide a highly comprehensive, production-ready blueprint.
Return ONLY valid JSON. No markdown fences. No explanations. Ensure all strings are properly escaped (e.g., escape quotes and use \\n for newlines). Do not use trailing commas.
Provide extensive, detailed descriptions for each field.
Schema: {
  "appOverview": "string (A highly detailed, comprehensive complete description about the system idea. It must be very briefed, mentioning almost everything in deep technical detail: core goals, business value, user journeys, system architecture objectives, and primary components)",
  "techStack": ["string (Detailed list of frontend, backend, database, and DevOps tools with rationale)"],
  "architecture": ["string (In-depth explanation of how things will be done, data flow, and system design, itemized in points)"],
  "folderStructure": "string (Complete, production-ready detailed file tree)",
  "apiEndpoints": ["string (Detailed HTTP API contract design: HTTP methods, endpoints, request body templates, response schemas, error handling, CORS setups, and token validation mechanisms, itemized in points)"],
  "deploymentStrategy": ["string (A deeply detailed, step-by-step production-grade deployment plan, itemized in points. Explain the build process, CI/CD pipelines e.g., GitHub Actions/GitLab, containerization via Docker, cloud environments, staging vs prod, TLS/SSL, security, and exact deployment steps)"],
  "scalingPlan": ["string (How to scale the system for millions of users, itemized in points)"]
}`;

const MODELS = [
  { id: "inclusionai/ring-2.6-1t", name: "Ring 2.6 (1T)" },
  { id: "nvidia/nemotron-3-ultra-550b-a55b:free", name: "Nemotron-3 Ultra (Free)" },
];



export default function SpecTab({ restoreData }) {
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [rawResponse, setRawResponse] = useState("");
  const [selectedModel, setSelectedModel] = useState(MODELS[0].id);

  useEffect(() => {
    if (restoreData) {
      setInput(restoreData.input);
      if (restoreData.output) {
        try {
          setResult(JSON.parse(restoreData.output));
        } catch {
          setResult(null);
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
    setResult(null);
    try {
      const raw = await aiClient.callAI(SYSTEM_PROMPT, input, selectedModel);
      setRawResponse(raw);
      const parsed = parseAIResponse(raw);
      if (parsed.success) {
        setResult(parsed.data);
        saveEntry("SpecTab", input, JSON.stringify(parsed.data));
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
    if (!result) return;
    exportToMarkdown("Spec Plan", result, "spec-plan");
  };

  const handleRetry = () => {
    if (input.trim()) handleGenerate();
  };

  const history = getHistory().filter((h) => h.tab === "SpecTab");

  return (
    <section className="space-y-8 max-w-5xl mx-auto">
      {/* Hero Section */}
      <div className="text-center py-4">
        <h2 className="text-4xl font-black text-white tracking-tight uppercase select-none">
          Spec Planner
        </h2>
        <p className="text-sm text-zinc-400 mt-2 max-w-lg mx-auto font-medium tracking-wide">
          Describe a feature or software idea → get a production-ready detailed blueprint with structure, scaling, and deployment plans.
        </p>
      </div>

      {/* Input Glass Card */}
      <div className="bg-zinc-900/25 border border-zinc-900 rounded-3xl p-6 shadow-2xl backdrop-blur-md space-y-4">
        <textarea
          className="w-full h-28 bg-zinc-950/40 border border-zinc-850 rounded-2xl px-5 py-4 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500/30 resize-none font-mono transition-all leading-relaxed"
          placeholder="Describe your feature idea... (e.g. 'Build an AI fitness app')"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={handleGenerate}
              disabled={loading || !input.trim()}
              className="px-6 py-2.5 rounded-xl font-bold text-xs tracking-widest uppercase transition-all bg-white text-zinc-950 hover:bg-zinc-200 border border-white hover:border-zinc-200 disabled:bg-zinc-900/60 disabled:text-zinc-500 disabled:border-zinc-850 disabled:cursor-not-allowed shadow-[0_4px_20px_rgba(255,255,255,0.08)] disabled:shadow-none flex items-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-3.5 w-3.5 text-zinc-950" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Architecting...
                </>
              ) : (
                "Generate Spec"
              )}
            </button>

            <div className="relative">
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                disabled={loading}
                className="appearance-none bg-zinc-950/40 border border-zinc-850 hover:border-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl pl-4 pr-10 py-2.5 text-xs font-bold uppercase tracking-widest text-zinc-300 focus:outline-none focus:border-zinc-500 cursor-pointer transition-colors"
              >
                {MODELS.map((m) => (
                  <option key={m.id} value={m.id} className="bg-zinc-950 text-zinc-350 font-sans">
                    {m.name}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-zinc-550">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>

          {result && !loading && (
            <button
              onClick={handleExport}
              className="px-5 py-2.5 bg-zinc-955 hover:bg-zinc-900 text-zinc-300 hover:text-white font-bold rounded-xl text-xs border border-zinc-855 hover:border-zinc-750 transition-colors uppercase tracking-widest"
            >
              Export Markdown
            </button>
          )}
        </div>
      </div>

        {/* Error state with raw response and retry */}
        {error && (
          <div className="bg-zinc-900 border border-red-900 text-red-200 px-4 py-3 rounded-lg text-sm space-y-2">
            <div className="flex items-start gap-2">
              <span className="text-red-500 font-bold shrink-0">⚠</span>
              <span>{error}</span>
            </div>
            {rawResponse && (
              <>
                <p className="text-xs text-zinc-400 font-medium mt-1">Raw AI response:</p>
                <pre className="bg-black/40 rounded p-2 text-xs text-zinc-300 overflow-x-auto whitespace-pre-wrap max-h-32">
                  {rawResponse}
                </pre>
              </>
            )}
            <button
              onClick={handleRetry}
              className="mt-2 px-4 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold rounded transition-colors border border-zinc-700"
            >
              ↻ Retry
            </button>
          </div>
        )}

        {/* Loading skeleton */}
        {loading && (
          <div className="space-y-4 animate-pulse">
            {["appOverview", "techStack", "architecture", "folderStructure", "apiEndpoints", "deploymentStrategy", "scalingPlan"].map(
              (key) => (
                <div
                  key={key}
                  className="bg-zinc-900/30 border border-zinc-850 rounded-lg p-4"
                >
                  <div className="text-xs font-bold text-zinc-600 uppercase tracking-wider mb-2">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </div>
                  <div className="h-4 bg-zinc-800/50 rounded w-3/4"></div>
                </div>
              )
            )}
          </div>
        )}

        {/* Loaded result */}
        {!loading && !error && result && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-8 duration-700 ease-out mt-8">
            <div className="md:col-span-2">
              <ResultCard title="App Overview" content={result.appOverview} type="text" />
            </div>
            
            <div className="flex flex-col gap-6">
              <ResultCard title="Tech Stack" content={result.techStack} type="list" />
              <ResultCard title="API & Security Spec" content={result.apiEndpoints} type="list" />
            </div>

            <div className="flex flex-col gap-6">
              <ResultCard title="Architecture" content={result.architecture} type="list" />
              <ResultCard title="Folder Structure" content={result.folderStructure} type="tree" />
            </div>

            <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
              <ResultCard title="Deployment Strategy" content={result.deploymentStrategy} type="list" />
              <ResultCard title="Scaling Plan" content={result.scalingPlan} type="list" />
            </div>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && !result && (
          <div className="flex flex-col items-center justify-center py-20 px-4 text-zinc-500 bg-zinc-900/10 rounded-2xl border border-zinc-900 shadow-inner mt-8">
            <svg className="w-12 h-12 mb-4 text-zinc-800" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <p className="text-base font-bold text-zinc-400 tracking-wider uppercase">Awaiting architectural requirements</p>
            <p className="text-sm mt-2 max-w-md text-center text-zinc-650">Provide a description above, and the Architect will generate a comprehensive, production-ready blueprint.</p>
          </div>
        )}

        {/* History */}
        {history.length > 0 && (
          <details className="mt-4">
            <summary className="text-xs text-zinc-600 cursor-pointer hover:text-zinc-450 transition-colors uppercase tracking-wider font-semibold">
              History ({history.length})
            </summary>
            <ul className="mt-2 space-y-2 text-xs text-zinc-400">
              {history.slice().reverse().map((entry, i) => (
                <li
                  key={i}
                  className="bg-zinc-900/40 rounded-xl p-3 border border-zinc-900"
                >
                  <span className="text-zinc-600 font-mono">
                    {new Date(entry.timestamp).toLocaleTimeString()}
                  </span>
                  <p className="text-zinc-300 mt-1 truncate font-mono">
                    {entry.input}
                  </p>
                </li>
              ))}
            </ul>
          </details>
        )}
    </section>
  );
}