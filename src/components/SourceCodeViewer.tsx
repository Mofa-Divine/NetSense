/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { REACT_NATIVE_TEMPLATES, SourceCodeFile } from "../services/sourceCodeTemplates";
import { Copy, Check, FolderCode, FileCode, CheckSquare, Search } from "lucide-react";

export default function SourceCodeViewer() {
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const activeFile = REACT_NATIVE_TEMPLATES[selectedFileIndex];

  const handleCopy = () => {
    navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const filteredTemplates = REACT_NATIVE_TEMPLATES.filter(
    (file) =>
      file.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      file.path.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div id="sources-dashboard-panel" className="flex flex-col h-full bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden shadow-2xl">
      {/* Search Header */}
      <div id="sources-header" className="flex flex-col md:flex-row items-stretch md:items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900 gap-3">
        <div className="flex items-center space-x-2">
          <FolderCode className="h-6 w-6 text-teal-400" />
          <div>
            <h2 className="text-sm font-extrabold text-white font-sans tracking-wide">
              NetSense Source Repository
            </h2>
            <p className="text-[10px] text-slate-400 font-medium tracking-tight">
              Expo React Native + NativeWind Native Templates
            </p>
          </div>
        </div>

        {/* File search box */}
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
          <input
            type="text"
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-9 pr-4 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-colors font-medium font-sans"
          />
        </div>
      </div>

      {/* Side-by-Side: Left folder hierarchy, Right code workspace */}
      <div id="sources-workspace" className="flex-1 flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-slate-800 overflow-hidden min-h-0">
        {/* Left: Files and Directory Listing */}
        <div id="sources-directories" className="w-full md:w-64 bg-slate-950/40 p-4 overflow-y-auto flex flex-col space-y-4">
          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2">
            Workspace Files
          </h3>
          <div className="flex flex-col space-y-1">
            {filteredTemplates.map((file) => {
              const globalIndex = REACT_NATIVE_TEMPLATES.findIndex(
                (f) => f.path === file.path
              );
              const isActive = globalIndex === selectedFileIndex;

              return (
                <button
                  key={file.path}
                  onClick={() => setSelectedFileIndex(globalIndex)}
                  className={`flex items-start space-x-2.5 px-3 py-2.5 rounded-xl text-left transition-colors font-sans select-none ${
                    isActive
                      ? "bg-indigo-950/60 border border-indigo-900/40 text-white"
                      : "text-slate-400 hover:bg-slate-800/40 hover:text-slate-200"
                  }`}
                >
                  <FileCode className={`h-4 w-4 shrink-0 mt-0.5 ${isActive ? "text-teal-400" : "text-slate-500"}`} />
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold truncate leading-tight">{file.name}</p>
                    <p className="text-[9px] font-mono tracking-tight text-slate-500 font-medium truncate mt-0.5">{file.path}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-auto border-t border-slate-800/60 pt-4 px-2">
            <div className="rounded-xl bg-slate-950/65 border border-slate-800 p-3 flex flex-col space-y-2">
              <span className="text-[10px] uppercase font-bold text-teal-400 tracking-wider">
                Project Specs
              </span>
              <p className="text-[10px] text-slate-400 font-medium font-sans leading-relaxed">
                Matches SQLite & HTTPS design requirement. Uses Standard Expo SDK and Tailwind spacing tags to fit cross-device viewport requirements.
              </p>
            </div>
          </div>
        </div>

        {/* Right: Code Editor Viewport */}
        <div id="sources-editor" className="flex-1 flex flex-col bg-slate-950 overflow-hidden min-h-0">
          {/* Editor Status Bar */}
          <div className="flex items-center justify-between px-6 py-2 border-b border-slate-800 bg-slate-900/60">
            <span className="text-[10px] font-mono tracking-tight text-slate-400 font-semibold select-none">
              {activeFile.path}
            </span>

            <button
              onClick={handleCopy}
              className="flex items-center space-x-1.5 px-3 py-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-[10px] font-bold font-sans tracking-wide transition-colors"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3" />
                  <span>COPIED</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>COPY CODE</span>
                </>
              )}
            </button>
          </div>

          {/* Code Text Grid */}
          <div className="flex-1 overflow-auto p-4 md:p-6 font-mono text-[11px] md:text-xs leading-relaxed text-slate-300">
            <pre className="relative selection:bg-teal-500/25 select-text overflow-x-auto whitespace-pre">
              <code>
                {activeFile.content.split("\n").map((line, index) => (
                  <div key={index} className="table-row">
                    <span className="table-cell text-right pr-4 text-slate-600 font-semibold select-none text-[10px] border-r border-slate-800 w-8">
                      {index + 1}
                    </span>
                    <span className="table-cell pl-4 font-mono font-medium">
                      {line || " "}
                    </span>
                  </div>
                ))}
              </code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
