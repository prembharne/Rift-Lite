import React, { useState } from "react";
import SpecTab from "./SpecTab";
import FlowMapTab from "./FlowMapTab";
import HistorySidebar from "./HistorySidebar";

const TABS = [
  { id: "planner", label: "Spec Planner" },
  { id: "flowmap", label: "Flow Map" },
];

export default function Layout() {
  const [activeTab, setActiveTab] = useState("planner");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [restoreData, setRestoreData] = useState(null);

  const handleRestore = (entry) => {
    setRestoreData({
      tab: entry.tab,
      input: entry.input,
      output: entry.output,
    });
    const tabMap = {
      SpecTab: "planner",
      FlowMapTab: "flowmap",
    };
    if (tabMap[entry.tab]) {
      setActiveTab(tabMap[entry.tab]);
    }
  };

  const tabKey = restoreData
    ? `${activeTab}-${restoreData.input?.slice(0, 20)}`
    : activeTab;

  const renderTab = () => {
    switch (activeTab) {
      case "flowmap":
        return <FlowMapTab key={tabKey} restoreData={restoreData} />;
      default:
        return <SpecTab key={tabKey} restoreData={restoreData} />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-zinc-950/20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-900 px-4 py-3.5 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-6">
            <h1 className="text-lg font-black text-white tracking-wider uppercase select-none">
              Rift <span className="font-light text-zinc-400">Lite</span>
            </h1>
            <div className="hidden sm:flex items-center gap-1 bg-zinc-900/60 p-1 rounded-xl border border-zinc-800/80">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setRestoreData(null);
                  }}
                  className={`
                    px-4 py-1.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wider transition-all duration-350
                    ${
                      activeTab === tab.id
                        ? "bg-white text-zinc-950 shadow-md"
                        : "text-zinc-400 hover:text-zinc-200"
                    }
                  `}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Tab switch for mobile */}
            <div className="flex sm:hidden items-center gap-1 bg-zinc-900/60 p-0.5 rounded-xl border border-zinc-800">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setRestoreData(null);
                  }}
                  className={`
                    px-3 py-1 rounded-lg text-[9px] font-extrabold uppercase tracking-wider transition-all duration-350
                    ${
                      activeTab === tab.id
                        ? "bg-white text-zinc-950"
                        : "text-zinc-400"
                    }
                  `}
                >
                  {tab.label.split(' ')[0]}
                </button>
              ))}
            </div>

            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className={`
                p-2 rounded-xl text-sm transition-all duration-350 border
                ${
                  sidebarOpen
                    ? "bg-white text-zinc-950 border-white shadow-[0_0_15px_rgba(255,255,255,0.15)]"
                    : "text-zinc-400 border-zinc-900 hover:text-white hover:border-zinc-700 bg-zinc-900/30"
                }
              `}
              aria-label="Toggle history sidebar"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Tab Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6">
        {renderTab()}
      </main>

      {/* History Sidebar */}
      <HistorySidebar
        visible={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        onRestore={handleRestore}
      />
    </div>
  );
}