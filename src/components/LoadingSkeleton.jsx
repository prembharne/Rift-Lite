import React from "react";

/**
 * LoadingSkeleton.jsx — Shared animated placeholder for loading states.
 * Each tab passes a `keys` array of field names to render rows.
 *
 * @param {{ keys: string[] }} props
 */
export default function LoadingSkeleton({ keys = [] }) {
  return (
    <div className="space-y-4 animate-pulse">
      {keys.map((key) => (
        <div
          key={key}
          className="bg-zinc-900/30 border border-zinc-850 rounded-lg p-4"
        >
          <div className="text-xs font-bold text-zinc-600 uppercase tracking-wider mb-2">
            {key}
          </div>
          <div className="h-4 bg-zinc-800/50 rounded w-3/4"></div>
        </div>
      ))}
    </div>
  );
}