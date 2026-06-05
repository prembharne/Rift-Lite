import React, { useState } from "react";
import aiClient from "../utils/aiClient";
import { parseAIResponse } from "../utils/jsonParser";
import { saveEntry, getHistory } from "../utils/storage";

/**
 * SpecPlanner tab — Generates structured dev specs from user intent.
 * Class-based engine for separation of concerns.
 */
class SpecPlannerEngine {
  static systemPrompt = `You are a senior software architect. Given a user's feature request or idea, return a single valid JSON object with exactly these fields:
  - "title": string — short feature title
  - "description": string — one-paragraph summary
  - "specs": array of objects, each with exactly two string fields: "component" and "responsibility"
  - "estimatedEffort": string — rough estimate like "2-3 hours" or "1-2 sprints"
  
  Do NOT include markdown fences or any text outside the JSON.`;

  static async plan(intent) {
    const raw = await aiClient.callAI(this.systemPrompt, intent);
    return parseAIResponse(raw);
  }
}

export default function SpecPlanner() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const parsed = await SpecPlannerEngine.plan(input);
      if (parsed.success) {
        setResult(parsed.data);
        saveEntry("SpecPlanner", input, JSON.stringify(parsed.data));
      } else {
        setError(parsed.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadDemo = () => {
    setInput("A real-time collaborative markdown editor with presence indicators");
    setResult({
      title: "Real-Time Collaborative Markdown Editor",
      description:
        "A lightweight editor allowing multiple users to edit the same markdown document simultaneously with live presence cursors and conflict-free sync.",
      specs: [
        { component: "EditorCore", responsibility: "Monaco-style text buffer with CRDT sync layer" },
        { component: "PresenceBar", responsibility: "Shows live cursors and avatars of connected users" },
        { component: "MarkdownRenderer", responsibility: "Live-preview panel rendering parsed markdown" },
        { component: "SyncEngine", responsibility: "WebSocket transport with OT/CRDT reconciliation" },
        { component: "Toolbar", responsibility: "Formatting shortcuts, export, and share controls" },
      ],
      estimatedEffort: "3-4 sprints",
    });
    setError("");
  };

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold text-purple-400">Spec Planner</h2>
      <p className="text-sm text-gray-400">
        Describe a feature → get a structured dev spec with components and effort estimate.
      </p>

      <div className="space-y-3">
        <textarea
          className="w-full h-32 bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30 resize-none font-mono"
          placeholder="Describe your feature idea..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />

        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleSubmit}
            disabled={loading || !input.trim()}
            className="px-5 py-2 bg-purple-600 hover:bg-purple-500 disabled:bg-gray-700 disabled:text-gray-500 text-white font-medium rounded-lg text-sm transition-colors"
          >
            {loading ? "Planning…" : "Generate Spec"}
          </button>
          <button
            onClick={loadDemo}
            className="px-5 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 font-medium rounded-lg text-sm transition-colors border border-gray-600"
          >
            Use Demo Data
          </button>
        </div>

        {error && (
          <div className="bg-red-950/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg text-sm">
            ⚠ {error}
          </div>
        )}

        {result && (
          <div className="bg-gray-900 border border-gray-700 rounded-lg p-4 space-y-4">
            <div>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                Title
              </h3>
              <p className="text-lg font-semibold text-purple-400">{result.title}</p>
            </div>
            <div>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                Description
              </h3>
              <p className="text-sm text-gray-300">{result.description}</p>
            </div>
            <div>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                Specs
              </h3>
              <ul className="space-y-2">
                {result.specs?.map((s, i) => (
                  <li
                    key={i}
                    className="bg-gray-950 border border-gray-700/50 rounded p-3 flex flex-col gap-1"
                  >
                    <span className="text-cyan-400 text-sm font-mono font-bold">
                      {s.component}
                    </span>
                    <span className="text-gray-400 text-xs">{s.responsibility}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                Estimated Effort
              </h3>
              <p className="text-sm text-amber-400 font-medium">{result.estimatedEffort}</p>
            </div>
          </div>
        )}

        <HistoryViewer tabName="SpecPlanner" />
      </div>
    </section>
  );
}

function HistoryViewer({ tabName }) {
  const history = getHistory().filter((h) => h.tab === tabName);
  if (history.length === 0) return null;
  return (
    <details className="mt-4">
      <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-300 transition-colors">
        View history ({history.length})
      </summary>
      <ul className="mt-2 space-y-2 text-xs text-gray-400">
        {history.slice().reverse().map((entry, i) => (
          <li key={i} className="bg-gray-900 rounded p-2 border border-gray-700/50">
            <span className="text-gray-500">
              {new Date(entry.timestamp).toLocaleTimeString()}
            </span>
            <p className="text-gray-200 mt-1 truncate font-mono">{entry.input}</p>
          </li>
        ))}
      </ul>
    </details>
  );
}