import React, { useState } from "react";
import { getHistory, clearHistory } from "../utils/storage";

/**
 * HistorySidebar.jsx — Collapsible right-side history panel.
 * Groups entries by tab. Clicking an entry triggers onRestore callback.
 */

const TAB_LABELS = {
  SpecTab: "Spec Planner",
  FlowMapTab: "Flow Map",
};

const TAB_COLORS = {
  SpecTab: "text-zinc-400",
  FlowMapTab: "text-zinc-400",
};

export default function HistorySidebar({ onRestore, visible, onToggle }) {
  const [clearing, setClearing] = useState(false);
  const history = getHistory();

  // Group entries by tab
  const grouped = {};
  history.forEach((entry) => {
    if (!grouped[entry.tab]) grouped[entry.tab] = [];
    grouped[entry.tab].push(entry);
  });

  const handleClear = () => {
    setClearing(true);
    clearHistory();
    setTimeout(() => setClearing(false), 300);
  };

  const handleEntryClick = (entry) => {
    if (typeof onRestore === "function") {
      onRestore(entry);
    }
  };

  return (
    <>
      {/* Toggle button — always visible */}
      <button
        onClick={onToggle}
        className={`
          fixed bottom-4 right-4 z-40 p-3.5 rounded-full text-sm font-semibold border transition-all duration-300 shadow-2xl
          ${
            visible
              ? "bg-white text-zinc-950 border-white hover:bg-zinc-200"
              : "bg-zinc-950 hover:bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-700"
          }
        `}
        aria-label="Toggle history sidebar"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </button>

      {/* Sidebar panel */}
      <div
        className={`
          fixed top-0 right-0 h-full w-80 bg-zinc-950 border-l border-zinc-900
          z-50 flex flex-col shadow-2xl transition-transform duration-300 ease-in-out
          ${visible ? "translate-x-0" : "translate-x-full"}
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-zinc-900 shrink-0">
          <h3 className="text-xs font-bold text-white uppercase tracking-widest">
            History
          </h3>
          <button
            onClick={onToggle}
            className="p-1 text-zinc-500 hover:text-white transition-colors"
            aria-label="Close sidebar"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {history.length === 0 && (
            <p className="text-sm text-zinc-500 text-center py-8">
              No history yet.
            </p>
          )}

          {Object.entries(grouped).map(([tab, entries]) => (
            <div key={tab}>
              <h4
                className={`text-[10px] font-bold uppercase tracking-wider mb-2 ${
                  TAB_COLORS[tab] || "text-zinc-500"
                }`}
              >
                {TAB_LABELS[tab] || tab}
              </h4>
              <ul className="space-y-1">
                {entries.slice().reverse().map((entry, i) => (
                  <li
                    key={i}
                    onClick={() => handleEntryClick(entry)}
                    className="bg-zinc-900/20 rounded-xl p-3 cursor-pointer border border-zinc-900/60
                      hover:border-zinc-800 hover:bg-zinc-900/40 transition-colors group"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[9px] text-zinc-500 font-mono">
                        {new Date(entry.timestamp).toLocaleString()}
                      </span>
                      <span className="text-[9px] text-zinc-500 opacity-0 group-hover:opacity-100 transition-opacity uppercase tracking-wider font-semibold">
                        Restore ▸
                      </span>
                    </div>
                    <p className="text-xs text-zinc-300 truncate font-mono">
                      {entry.input}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Footer */}
        {history.length > 0 && (
          <div className="border-t border-zinc-900 p-4 shrink-0 bg-zinc-950">
            <button
              onClick={handleClear}
              disabled={clearing}
              className="w-full px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 hover:text-red-400 disabled:opacity-50 text-red-500 text-xs font-bold rounded-xl border border-zinc-850 transition-colors uppercase tracking-wider"
            >
              {clearing ? "Clearing…" : "Clear All History"}
            </button>
          </div>
        )}
      </div>

      {/* Backdrop overlay when visible on mobile */}
      {visible && (
        <div
          onClick={onToggle}
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
        />
      )}
    </>
  );
}