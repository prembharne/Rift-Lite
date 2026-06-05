import React from "react";

/**
 * ResultCard.jsx — Reusable result display card (Monochrome Premium Edition)
 */
export default function ResultCard({ title, content, type = "text" }) {
  if (!content) return null;

  const renderContent = () => {
    switch (type) {
      case "list":
        if (!Array.isArray(content)) return <p className="text-zinc-500 text-sm">No items.</p>;
        return (
          <ul className="space-y-3 mt-4">
            {content.map((item, i) => (
              <li key={i} className="flex items-start gap-3 group/item">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-zinc-900 text-zinc-400 flex items-center justify-center text-[10px] font-bold border border-zinc-800 group-hover/item:bg-white group-hover/item:text-zinc-950 group-hover/item:border-white transition-colors mt-0.5 shadow-sm">
                  {i + 1}
                </span>
                <span className="text-sm text-zinc-300 group-hover/item:text-white transition-colors leading-relaxed">
                  {typeof item === "object" && item !== null ? (
                    <span className="flex flex-col gap-1">
                      {Object.entries(item).map(([k, v], j) => (
                        <span key={j} className="block">
                          <span className="font-semibold text-white">{k}:</span> {String(v)}
                        </span>
                      ))}
                    </span>
                  ) : (
                    String(item)
                  )}
                </span>
              </li>
            ))}
          </ul>
        );

      case "text":
        return typeof content === "string" ? (
          <p className="text-sm text-zinc-300 leading-relaxed mt-3 font-medium tracking-wide">
            {content}
          </p>
        ) : (
          <p className="text-sm text-zinc-300 mt-3">{JSON.stringify(content)}</p>
        );

      case "tree":
        return (
          <div className="mt-4 rounded-xl bg-zinc-950 border border-zinc-850 shadow-inner overflow-hidden">
            <div className="flex items-center gap-1.5 px-4 py-2 bg-zinc-900/60 border-b border-zinc-900">
              <div className="w-2 h-2 rounded-full bg-zinc-700"></div>
              <div className="w-2 h-2 rounded-full bg-zinc-700"></div>
              <div className="w-2 h-2 rounded-full bg-zinc-700"></div>
              <span className="ml-2 text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Structure</span>
            </div>
            <pre className="text-[13px] text-zinc-300 font-mono p-4 overflow-x-auto whitespace-pre-wrap leading-relaxed">
              {typeof content === "string" ? content : JSON.stringify(content, null, 2)}
            </pre>
          </div>
        );

      default:
        return <p className="text-sm text-zinc-200 mt-3">{String(content)}</p>;
    }
  };

  return (
    <div className="group relative bg-zinc-900/20 border border-zinc-900 rounded-2xl p-6 transition-all duration-300 hover:bg-zinc-900/40 hover:border-zinc-800 hover:shadow-[0_0_25px_rgba(255,255,255,0.02)] overflow-hidden">
      <h4 className="text-xs font-bold text-zinc-400 hover:text-white uppercase tracking-widest flex items-center gap-2 transition-colors duration-300">
        <svg className="w-3.5 h-3.5 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
        </svg>
        {title}
      </h4>
      
      <div className="relative z-10">{renderContent()}</div>
    </div>
  );
}