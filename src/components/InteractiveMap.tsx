/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect } from "react";
import { NetworkLocationPoint, SignalMetrics } from "../types";
import { getSignalQualityClass } from "../services/mockMonitoringService";
import { MapPin, Navigation, Radio } from "lucide-react";

interface InteractiveMapProps {
  points: NetworkLocationPoint[];
  userCoords: { latitude: number; longitude: number };
  onMapClick?: (lat: number, lon: number) => void;
  activeMetrics?: SignalMetrics;
}

// Convert coordinates into SVG space coordinates for clean plotting
// Coordinates bounding the simulation campus
const MIN_LAT = 3.8440;
const MAX_LAT = 3.8520;
const MIN_LON = 11.4980;
const MAX_LON = 11.5060;

export default function InteractiveMap({
  points,
  userCoords,
  onMapClick,
  activeMetrics,
}: InteractiveMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const getSvgCoordinates = (lat: number, lon: number) => {
    // Percentage along bounds
    const xPct = ((lon - MIN_LON) / (MAX_LON - MIN_LON)) * 100;
    // Latitudes decrease as you go down (top-left is 0,0 in SVG)
    const yPct = ((MAX_LAT - lat) / (MAX_LAT - MIN_LAT)) * 100;
    return { x: xPct, y: yPct };
  };

  const currentCoords = getSvgCoordinates(userCoords.latitude, userCoords.longitude);
  const towerCoords = getSvgCoordinates(3.8485, 11.5030); // Center Cell Tower

  const handlePointerDown = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!onMapClick || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Convert pixel coordinates back to pseudo-latitudes and longitudes
    const xPct = clickX / rect.width;
    const yPct = clickY / rect.height;

    const lon = MIN_LON + xPct * (MAX_LON - MIN_LON);
    const lat = MAX_LAT - yPct * (MAX_LAT - MIN_LAT);

    onMapClick(lat, lon);
  };

  return (
    <div id="netsense-map-container" className="relative flex-1 bg-slate-950 font-sans min-h-[300px] flex flex-col overflow-hidden">
      {/* Title HUD Overlay */}
      <div id="map-hud-overlay" className="absolute top-3 left-3 right-3 z-20 flex justify-between pointer-events-none gap-2">
        <div className="bg-slate-950/85 backdrop-blur border border-slate-800 p-2.5 rounded-xl flex flex-col">
          <span className="text-[9px] uppercase font-bold tracking-widest text-[#008080]">
            NetSense GIS Engine
          </span>
          <span className="text-[10px] font-extrabold text-white mt-0.5">
            Polytechnical Campus Range
          </span>
        </div>

        <div className="bg-slate-950/85 backdrop-blur border border-slate-800 px-2.5 py-1.5 rounded-xl flex items-center shrink-0">
          <div className="h-2 w-2 rounded-full bg-teal-400 animate-pulse mr-2" />
          <span className="text-[9px] font-mono font-bold text-slate-300">
            GPS: {userCoords.latitude.toFixed(4)}, {userCoords.longitude.toFixed(4)}
          </span>
        </div>
      </div>

      {/* Main Interactive Map Frame */}
      <div ref={containerRef} className="flex-1 w-full h-full relative cursor-crosshair">
        <svg
          className="absolute inset-0 w-full h-full select-none"
          onMouseDown={handlePointerDown}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          {/* DEFINITIONS FOR GRADIENTS AND PATTERNS */}
          <defs>
            <radialGradient id="tower-coverage" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#008080" stopOpacity="0.25" />
              <stop offset="60%" stopColor="#008080" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#008080" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="user-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#00ffff" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#00ffff" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* ROAD MAP VECTOR LAYOUT */}
          {/* grid guidelines */}
          <g stroke="#1e293b" strokeWidth="0.1" strokeDasharray="1,2">
            {[10, 20, 30, 40, 50, 60, 70, 80, 90].map((v) => (
              <line key={`v-${v}`} x1={v} y1="0" x2={v} y2="100" />
            ))}
            {[10, 20, 30, 40, 50, 60, 70, 80, 90].map((v) => (
              <line key={`h-${v}`} x1="0" y1={v} x2="100" y2={v} />
            ))}
          </g>

          {/* Simulated Avenues Network (Grey Paths) */}
          <g stroke="#1e293b" strokeWidth="1.8" strokeLinecap="round">
            {/* National Boulevard */}
            <line x1="10" y1="20" x2="90" y2="20" />
            {/* Telecom Parkway */}
            <line x1="30" y1="10" x2="30" y2="90" />
            {/* Antenna Drive */}
            <line x1="10" y1="75" x2="90" y2="75" />
            {/* Engineering Loop */}
            <path d="M 50,20 Q 75,50 50,75 T 50,20" fill="none" stroke="#10172a" strokeWidth="2.5" />
            <path d="M 50,20 Q 75,50 50,75 T 50,20" fill="none" stroke="#1e293b" strokeWidth="1.2" />
          </g>

          {/* Road labels */}
          <text x="50" y="18" fill="#475569" className="text-[2px] font-bold uppercase tracking-wider font-sans">
            NetSense Highway
          </text>
          <text x="47" y="73" fill="#475569" className="text-[2px] font-bold uppercase tracking-wider font-sans">
            Poly Boulevard
          </text>

          {/* RADIAL BTS TOWER COVERAGE RANGE OVERLAY */}
          <circle
            cx={towerCoords.x}
            cy={towerCoords.y}
            r="38"
            fill="url(#tower-coverage)"
          />

          {/* Simulated Tower Rings Waves */}
          <circle
            cx={towerCoords.x}
            cy={towerCoords.y}
            r="16"
            fill="none"
            stroke="#008080"
            strokeWidth="0.15"
            strokeDasharray="1,1"
            className="animate-pulse"
            style={{ transformOrigin: `${towerCoords.x}% ${towerCoords.y}%` }}
          />
          <circle
            cx={towerCoords.x}
            cy={towerCoords.y}
            r="28"
            fill="none"
            stroke="#008080"
            strokeWidth="0.1"
            strokeOpacity="0.5"
          />

          {/* CENTER TOWER ANTENNA RIG PIN */}
          <g transform={`translate(${towerCoords.x}, ${towerCoords.y})`}>
            {/* Small pedestal */}
            <polygon points="-2,4 2,4 0.5,-4 -0.5,-4" fill="#334155" />
            {/* Glowing top antenna indicator */}
            <circle cx="0" cy="-4" r="1.2" fill="#008080" />
            <circle cx="0" cy="-4" r="2.2" fill="none" stroke="#00ffff" strokeWidth="0.2" className="animate-ping" />
          </g>

          {/* RENDER CROWDSENSED HISTORICAL STATIONS */}
          {points.map((pt) => {
            const ptPos = getSvgCoordinates(pt.coords.latitude, pt.coords.longitude);
            const qual = getSignalQualityClass(pt.metrics.rsrp);

            return (
              <g key={pt.id} className="cursor-pointer group">
                {/* Ping shadow halo showing metrics ranges */}
                <circle
                  cx={ptPos.x}
                  cy={ptPos.y}
                  r="2.5"
                  fill={qual.color}
                  fillOpacity="0.25"
                />
                {/* Core point marker */}
                <circle
                  cx={ptPos.x}
                  cy={ptPos.y}
                  r="1.2"
                  fill={qual.color}
                  stroke="#ffffff"
                  strokeWidth="0.3"
                />
              </g>
            );
          })}

          {/* LIVE USER VEHICLE GPS GLOW DOT */}
          <circle
            cx={currentCoords.x}
            cy={currentCoords.y}
            r="5"
            fill="url(#user-glow)"
          />
          <circle
            cx={currentCoords.x}
            cy={currentCoords.y}
            r="1.4"
            fill="#00e5ff"
            stroke="#ffffff"
            strokeWidth="0.4"
          />
        </svg>

        {/* Dynamic Legend and Instructions Box */}
        <div id="map-action-legend" className="absolute bottom-3 left-3 right-3 bg-slate-950/90 border border-slate-800 p-3 rounded-2xl flex flex-col gap-2.5 backdrop-blur">
          <div className="flex justify-between items-center">
            <span className="text-[9px] uppercase font-bold text-slate-400">
              Coverage Prediction Range Index
            </span>
            <span className="text-[8px] font-bold text-slate-500 font-mono">
              Tower Contours: 3.5 GHz
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1 text-[8.5px] font-bold text-slate-300">
            <div className="flex items-center">
              <span className="h-2 w-2 rounded-full bg-emerald-500 mr-1.5" />
              <span>&gt; -80 (Excellent)</span>
            </div>
            <div className="flex items-center">
              <span className="h-2 w-2 rounded-full bg-cyan-500 mr-1.5" />
              <span>-95 (Good)</span>
            </div>
            <div className="flex items-center">
              <span className="h-2 w-2 rounded-full bg-amber-500 mr-1.5" />
              <span>-110 (Fair)</span>
            </div>
            <div className="flex items-center">
              <span className="h-2 w-2 rounded-full bg-rose-500 mr-1.5" />
              <span>&lt; -110 (Poor/Malo)</span>
            </div>
          </div>

          <div className="h-px bg-slate-800 w-full" />

          <p className="text-[9px] text-[#008080] font-sans font-extrabold flex items-center justify-center gap-1 bg-teal-950/40 py-1 rounded-lg">
            <span>💡</span> Tap anywhere on this map to manually insert a crowdsensed cell reading!
          </p>
        </div>
      </div>
    </div>
  );
}
