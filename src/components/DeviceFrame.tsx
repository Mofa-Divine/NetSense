/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Signal, Wifi, Battery, ChevronLeft, Volume2 } from "lucide-react";

interface DeviceFrameProps {
  children: React.ReactNode;
  signalStrength: number; // RSSI or RSRP value
  networkType: string;
  batteryLevel: number;
}

export default function DeviceFrame({
  children,
  signalStrength,
  networkType,
  batteryLevel,
}: DeviceFrameProps) {
  const [time, setTime] = useState("");

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, "0");
      const ampm = hours >= 12 ? "PM" : "AM";
      hours = hours % 12;
      hours = hours ? hours : 12; // safety
      setTime(`${hours}:${minutes} ${ampm}`);
    };
    updateClock();
    const interval = setInterval(updateClock, 30000);
    return () => clearInterval(interval);
  }, []);

  // Compute mobile bar layout depending on strength
  const getSignalBarCount = () => {
    if (signalStrength >= -75) return 4;
    if (signalStrength >= -90) return 3;
    if (signalStrength >= -105) return 2;
    if (signalStrength >= -118) return 1;
    return 0;
  };

  const bars = getSignalBarCount();

  return (
    <div id="netsense-device-wrapper" className="relative mx-auto w-full max-w-[390px] xl:max-w-[410px] aspect-[9/19] rounded-[50px] border-[14px] border-slate-900 bg-slate-100 p-0 shadow-2xl ring-1 ring-slate-800/10 transition-shadow">
      {/* Speaker grill and sensors top-notch */}
      <div id="device-notch" className="absolute top-2 left-1/2 z-50 h-6 w-32 -translate-x-1/2 rounded-full bg-slate-900 flex items-center justify-center">
        <div id="device-speaker" className="h-1 w-12 rounded-full bg-slate-800 mr-2" />
        <div id="device-camera" className="h-2 w-2 rounded-full bg-slate-900 ring-2 ring-indigo-950/20" />
      </div>

      {/* Button slots */}
      <div id="power-button" className="absolute -left-[16px] top-24 h-12 w-[3px] rounded-r bg-slate-700" />
      <div id="vol-up" className="absolute -right-[16px] top-28 h-10 w-[3px] rounded-l bg-slate-700" />
      <div id="vol-down" className="absolute -right-[16px] top-40 h-10 w-[3px] rounded-l bg-slate-700" />

      {/* Inner Screen */}
      <div id="device-screen" className="flex h-full w-full flex-col overflow-hidden rounded-[36px] bg-slate-50 select-none">
        {/* iOS-Style Status Bar */}
        <div id="device-status-bar" className="flex h-12 items-end justify-between px-6 pb-2 bg-[#00004d] text-white">
          {/* Time display */}
          <span className="text-xs font-bold font-sans tracking-tight">{time || "9:41"}</span>
          
          {/* Hardware Telemetry Icons */}
          <div className="flex items-center space-x-1.5">
            {/* Dynamic Signal Bars cluster */}
            <div className="flex h-3 items-end space-x-[2px] pr-1" title={`RSSI: ${signalStrength} dBm`}>
              {[1, 2, 3, 4].map((bar) => (
                <div
                  key={bar}
                  className={`w-[3px] rounded-[1px] transition-all ${
                    bar <= bars 
                      ? "bg-teal-400" 
                      : "bg-slate-400/45"
                  }`}
                  style={{ height: `${bar * 2.5 + 2}px` }}
                />
              ))}
            </div>

            {/* Network type label */}
            <span className="text-[10px] font-extrabold font-mono tracking-wider text-teal-400 bg-teal-950/40 px-1 rounded">
              {networkType}
            </span>

            {/* Battery Indicator with real charge walk */}
            <div className="flex items-center space-x-0.5">
              <span className="text-[9px] font-semibold text-slate-300 mr-1">{batteryLevel}%</span>
              <div className="relative h-3 w-5.5 rounded-sm border border-slate-300 p-[1px] flex items-center">
                <div 
                  className={`h-full rounded-[1px] ${
                    batteryLevel > 20 ? "bg-teal-400" : "bg-rose-500 animate-pulse"
                  }`} 
                  style={{ width: `${batteryLevel}%` }} 
                />
                <div className="absolute -right-[3px] top-1/2 h-1 w-[2px] -translate-y-1/2 rounded-r-[1px] bg-slate-300" />
              </div>
            </div>
          </div>
        </div>

        {/* Device Content Area */}
        <div id="device-screen-body" className="relative flex-1 overflow-hidden bg-slate-50 flex flex-col">
          {children}
        </div>

        {/* iOS Home Indicator Bar */}
        <div id="device-home-bar-wrapper" className="h-6 w-full bg-indigo-950 flex items-center justify-center">
          <div id="device-home-bar" className="h-1.5 w-28 rounded-full bg-slate-200/60" />
        </div>
      </div>
    </div>
  );
}
