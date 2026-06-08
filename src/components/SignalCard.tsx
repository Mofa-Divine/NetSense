/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Signal, Radio, Disc, Zap } from "lucide-react";
import { getSignalQualityClass } from "../services/mockMonitoringService";

interface SignalCardProps {
  rssi: number;
  rsrp: number;
  rsrq: number;
  sinr: number;
}

export default function SignalCard({ rssi, rsrp, rsrq, sinr }: SignalCardProps) {
  const assessment = getSignalQualityClass(rsrp);

  return (
    <div id="signal-telemetry-grid" className="flex flex-col space-y-4">
      {/* Primary Signal Quality Gauge Meter Card */}
      <div id="coverage-rating-panel" className="bg-slate-900 rounded-2xl p-4 text-white shadow-md border border-slate-800">
        <div className="flex justify-between items-center mb-3">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            Overall Reception Coverage
          </span>
          <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${assessment.bgColor} ${assessment.textColor}`}>
            {assessment.label}
          </span>
        </div>

        <div className="flex items-center space-x-4">
          {/* Circular Indicator Arc */}
          <div className="relative h-16 w-16 shrink-0 flex items-center justify-center">
            <svg className="absolute inset-0 transform -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-slate-800"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                strokeWidth="3.5"
                strokeDasharray={`${assessment.score}, 100`}
                strokeLinecap="round"
                stroke={assessment.color}
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <span className="text-sm font-black font-mono tracking-tighter text-white" style={{ color: assessment.color }}>
              {assessment.score}%
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center space-x-1">
              <Radio className="h-3.5 w-3.5 text-teal-400" />
              <span className="text-[11px] font-bold text-slate-200">RSRP Prediction Index</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-normal mt-1 pr-1 font-sans font-medium">
              Reference Signal Received Power reflects propagation and distance to gNodeB.
            </p>
          </div>
        </div>
      </div>

      {/* Grid containing RSRP, RSRQ, RSSI, SINR */}
      <div id="metrics-cards-grid" className="grid grid-cols-2 gap-3">
        {/* RSRP Parameter Card */}
        <div id="rsrp-spec-card" className="bg-white border border-slate-100 p-3 rounded-2xl shadow-sm text-slate-900 transition-shadow">
          <div className="flex justify-between items-center">
            <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">
              RSRP (Power)
            </span>
            <Signal className="h-3.5 w-3.5 text-indigo-900" />
          </div>
          <div className="mt-2 flex items-baseline space-x-1">
            <span className="text-xl font-black font-sans tracking-tight">{rsrp}</span>
            <span className="text-[9px] font-bold text-slate-400 font-mono">dBm</span>
          </div>
          {/* Progress Indicator line */}
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${Math.max(5, Math.min(100, ((rsrp + 140) / 96) * 100))}%`,
                backgroundColor: assessment.color,
              }}
            />
          </div>
        </div>

        {/* RSRQ Parameter Card */}
        <div id="rsrq-spec-card" className="bg-white border border-slate-100 p-3 rounded-2xl shadow-sm text-slate-900 transition-shadow">
          <div className="flex justify-between items-center">
            <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">
              RSRQ (Quality)
            </span>
            <Disc className="h-3.5 w-3.5 text-teal-600" />
          </div>
          <div className="mt-2 flex items-baseline space-x-1">
            <span className="text-xl font-black font-sans tracking-tight">{rsrq}</span>
            <span className="text-[9px] font-bold text-slate-400 font-mono">dB</span>
          </div>
          {/* Quality gauge scale */}
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="h-full rounded-full bg-teal-500 transition-all duration-300"
              style={{
                width: `${Math.max(5, Math.min(100, ((rsrq + 20) / 17) * 100))}%`,
              }}
            />
          </div>
        </div>

        {/* RSSI Parameter Card */}
        <div id="rssi-spec-card" className="bg-white border border-slate-100 p-3 rounded-2xl shadow-sm text-slate-900 transition-shadow">
          <div className="flex justify-between items-center">
            <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">
              RSSI Indicator
            </span>
            <Radio className="h-3.5 w-3.5 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline space-x-1">
            <span className="text-xl font-black font-sans tracking-tight">{rssi}</span>
            <span className="text-[9px] font-bold text-slate-400 font-mono">dBm</span>
          </div>
          {/* RSSI indicator line */}
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{
                width: `${Math.max(5, Math.min(100, ((rssi + 113) / 62) * 100))}%`,
              }}
            />
          </div>
        </div>

        {/* SINR Parameter Card */}
        <div id="sinr-spec-card" className="bg-white border border-slate-100 p-3 rounded-2xl shadow-sm text-slate-900 transition-shadow">
          <div className="flex justify-between items-center">
            <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">
              SINR Ratio
            </span>
            <Zap className="h-3.5 w-3.5 text-violet-600" />
          </div>
          <div className="mt-2 flex items-baseline space-x-1">
            <span className="text-xl font-black font-sans tracking-tight">{(sinr > 0 ? "+" : "") + sinr}</span>
            <span className="text-[9px] font-bold text-slate-400 font-mono">dB</span>
          </div>
          {/* SINR gauge */}
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="h-full rounded-full bg-violet-600 transition-all duration-300"
              style={{
                width: `${Math.max(5, Math.min(100, ((sinr + 10) / 50) * 100))}%`,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
