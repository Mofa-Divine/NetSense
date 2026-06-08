/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { LogEntry } from "../types";
import { Terminal, Trash2, Database, Globe, Play, Server, RefreshCw } from "lucide-react";

interface SyncLogsConsoleProps {
  logs: LogEntry[];
  onClear: () => void;
  sqliteCount: number;
}

export default function SyncLogsConsole({ logs, onClear, sqliteCount }: SyncLogsConsoleProps) {
  const terminalEndRef = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<"all" | "sql" | "api" | "info">("all");

  const filteredLogs = logs.filter((log) => {
    if (filter === "all") return true;
    if (filter === "sql") return log.type === "sql";
    if (filter === "api") return log.type === "success" || log.type === "error" || log.message.toLowerCase().includes("https");
    return log.type === "info" || log.type === "warning";
  });

  // Keep terminal scrolled to latest messages
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [logs]);

  return (
    <div id="netsense-logging-console" className="flex flex-col h-full bg-slate-950 rounded-3xl border border-slate-900 overflow-hidden shadow-2xl font-mono">
      {/* Console Header */}
      <div id="console-header" className="flex items-center justify-between px-6 py-4 bg-slate-900 border-b border-slate-950">
        <div className="flex items-center space-x-2.5">
          <Terminal className="h-4.5 w-4.5 text-teal-400 rotate-6" />
          <div className="flex flex-col">
            <span className="text-xs font-black text-white text-sans tracking-wide">
              SQLite & API Ingress Monitor
            </span>
            <span className="text-[10px] text-slate-400 font-medium font-sans tracking-tight">
              Real-time synchronization logs
            </span>
          </div>
        </div>

        <button
          onClick={onClear}
          title="Clear Terminal Logs"
          className="p-1 px-2.5 rounded-lg bg-rose-950/40 text-rose-400 border border-slate-800 hover:bg-rose-900/40 hover:text-white transition-colors flex items-center space-x-1.5 text-[10px] font-sans font-bold"
        >
          <Trash2 className="h-3 w-3" />
          <span>WIPE LOGS</span>
        </button>
      </div>

      {/* Terminal Stats HUD */}
      <div className="grid grid-cols-2 divide-x divide-slate-900 bg-slate-950/80 border-b border-slate-900 border-dashed py-2.5 px-6 font-sans text-slate-300">
        <div className="flex items-center justify-center space-x-2 py-0.5">
          <Database className="h-3.5 w-3.5 text-indigo-400" />
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold text-slate-400 leading-none">SQLite Queue</span>
            <span className="text-xs font-black text-white font-mono mt-1">{sqliteCount} Unsynced rows</span>
          </div>
        </div>

        <div className="flex items-center justify-center space-x-2 py-0.5">
          <Globe className="h-3.5 w-3.5 text-teal-400 animate-pulse" />
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold text-slate-400 leading-none">POST endpoint</span>
            <span className="text-xs font-black text-teal-400 font-mono mt-1">Ready</span>
          </div>
        </div>
      </div>

      {/* Console Filters */}
      <div className="flex items-center space-x-2 px-6 py-2 bg-slate-950 border-b border-slate-900/60 font-sans text-[10px]">
        <button
          onClick={() => setFilter("all")}
          className={`px-2.5 py-1 rounded-md font-bold transition-all ${
            filter === "all" ? "bg-slate-800 text-white" : "text-slate-500 hover:text-slate-305"
          }`}
        >
          ALL LOGS
        </button>
        <button
          onClick={() => setFilter("sql")}
          className={`px-2.5 py-1 rounded-md font-bold transition-all ${
            filter === "sql" ? "bg-indigo-950 text-indigo-400 border border-indigo-900/30" : "text-slate-500 hover:text-slate-305"
          }`}
        >
          DATABASE (SQL)
        </button>
        <button
          onClick={() => setFilter("api")}
          className={`px-2.5 py-1 rounded-md font-bold transition-all ${
            filter === "api" ? "bg-teal-950 text-teal-400 border border-teal-900/30" : "text-slate-500 hover:text-slate-305"
          }`}
        >
          HTTPS DISPATCH
        </button>
        <button
          onClick={() => setFilter("info")}
          className={`px-2.5 py-1 rounded-md font-bold transition-all ${
            filter === "info" ? "bg-slate-900 text-slate-400" : "text-slate-500 hover:text-slate-305"
          }`}
        >
          DEVICE INFO
        </button>
      </div>

      {/* Terminal Output Area */}
      <div id="terminal-screen" className="flex-1 overflow-y-auto p-4 md:p-6 space-y-2 bg-slate-950 text-[10.5px] leading-relaxed text-slate-300 font-mono">
        {filteredLogs.length === 0 ? (
          <div className="h-full flex items-center justify-center text-slate-600 font-medium py-12 text-sans select-none">
            No terminal outputs captured for this filter state
          </div>
        ) : (
          filteredLogs.map((log) => {
            let badgeColor = "text-slate-400";
            let lineAccent = "";
            let prefix = "•";

            if (log.type === "sql") {
              badgeColor = "text-indigo-400 font-bold";
              lineAccent = "bg-indigo-950/25 border-l-2 border-indigo-500 pl-2 py-0.5";
              prefix = "⚙ SQL_LOG:";
            } else if (log.type === "success") {
              badgeColor = "text-teal-400 font-bold";
              lineAccent = "bg-teal-950/25 border-l-2 border-teal-500 pl-2 py-0.5";
              prefix = "✓ REST_LOG:";
            } else if (log.type === "warning") {
              badgeColor = "text-amber-500 font-bold";
              prefix = "⚠ WARN_LOG:";
            } else if (log.type === "error") {
              badgeColor = "text-rose-500 font-bold";
              lineAccent = "bg-rose-950/25 border-l-2 border-rose-500 pl-2 py-0.5";
              prefix = "✗ FAIL_LOG:";
            } else {
              badgeColor = "text-slate-400";
              prefix = "⚙ INF_LOG:";
            }

            return (
              <div key={log.id} className={`flex flex-col font-mono ${lineAccent}`}>
                <div className="flex items-start space-x-1.5 md:space-x-2.5">
                  <span className="text-slate-600 font-bold select-none whitespace-nowrap">
                    [{new Date(log.timestamp).toLocaleTimeString()}]
                  </span>
                  <span className={`${badgeColor} select-none whitespace-nowrap`}>
                    {prefix}
                  </span>
                  <span className="text-slate-300 font-medium break-all select-text">
                    {log.message}
                  </span>
                </div>
              </div>
            );
          })
        )}
        <div ref={terminalEndRef} />
      </div>
    </div>
  );
}
