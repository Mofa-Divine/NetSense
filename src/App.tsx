/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Signal, 
  Smartphone, 
  Map, 
  Settings, 
  Terminal, 
  SlidersHorizontal, 
  Radio, 
  Database, 
  Network, 
  Cpu, 
  User, 
  CloudRain, 
  Play, 
  Square,
  RefreshCw,
  FolderOpen,
  Share2
} from "lucide-react";
import DeviceFrame from "./components/DeviceFrame";
import SourceCodeViewer from "./components/SourceCodeViewer";
import SignalCard from "./components/SignalCard";
import InteractiveMap from "./components/InteractiveMap";
import SyncLogsConsole from "./components/SyncLogsConsole";
import { 
  NetworkLocationPoint, 
  SignalMetrics, 
  Coordinates, 
  AppSettings, 
  LogEntry 
} from "./types";
import { 
  INITIAL_POINTS, 
  generateUpdatedMetrics, 
  generateNextCoordinates,
  getSignalQualityClass
} from "./services/mockMonitoringService";

export default function App() {
  // Mobile Simulator Navigation Tab: 'dashboard' | 'map' | 'settings'
  const [activeTab, setActiveTab] = useState<"dashboard" | "map" | "settings">("dashboard");
  
  // Developer Workspace Tab: 'code' | 'logs' | 'drift'
  const [devControlTab, setDevControlTab] = useState<"code" | "logs" | "drift">("code");

  // Monitoring active switch
  const [isMonitoring, setIsMonitoring] = useState(false);

  // Network Telemetry state
  const [metrics, setMetrics] = useState<SignalMetrics>({
    rssi: -72,
    rsrp: -86,
    rsrq: -11,
    sinr: 18,
    battery: 100,
    networkType: "5G",
    carrier: "NetSense Telecom",
    cellularBand: "n78 (3500 MHz)",
    cellId: 440212,
  });

  // Coordinates mapping
  const [userCoords, setUserCoords] = useState<Coordinates>({
    latitude: 3.8480,
    longitude: 11.5020,
    accuracy: 4.5,
  });

  const [bearing, setBearing] = useState(135); // simulated car/walking heading

  // Local "SQLite" rows state
  const [points, setPoints] = useState<NetworkLocationPoint[]>(INITIAL_POINTS);

  // Application Settings
  const [settings, setSettings] = useState<AppSettings>({
    syncInterval: 10,
    autoSync: true,
    dbType: "SQLite",
    refreshRate: 2000,
    apiEndpoint: "https://netsense-api.engineering.edu/v1/telemetry",
    engineerName: "Alex Johnson",
    engineerId: "ENG-NETSENSE-2026",
    syncTarget: "REST JSON Gateway",
  });

  // Database activity console logs
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: "log-init-1",
      timestamp: new Date(Date.now() - 5000).toISOString(),
      type: "info",
      message: "NetSense offline sensing sub-engine initialized.",
    },
    {
      id: "log-init-2",
      timestamp: new Date(Date.now() - 4000).toISOString(),
      type: "sql",
      message: "PRAGMA journal_mode = WAL; - SQLite compiled correctly to internal worker stream.",
    },
    {
      id: "log-init-3",
      timestamp: new Date(Date.now() - 2000).toISOString(),
      type: "sql",
      message: "CREATE TABLE IF NOT EXISTS cell_metrics (id INTEGER PRIMARY KEY, timestamp TEXT, rsrp REAL, longitude REAL...);",
    },
    {
      id: "log-init-4",
      timestamp: new Date(Date.now()).toISOString(),
      type: "info",
      message: `NetSense active profile bound: Engineer Alex Johnson (${settings.engineerId})`,
    },
  ]);

  // Timers for active simulation walk
  const simulationTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Keep references to prevent stale closures and nested setState calls inside setMetrics/setUserCoords
  const metricsRef = useRef(metrics);
  const userCoordsRef = useRef(userCoords);
  const bearingRef = useRef(bearing);

  useEffect(() => {
    metricsRef.current = metrics;
  }, [metrics]);

  useEffect(() => {
    userCoordsRef.current = userCoords;
  }, [userCoords]);

  useEffect(() => {
    bearingRef.current = bearing;
  }, [bearing]);

  // Helper to attach logs quickly
  const addLog = (message: string, type: LogEntry["type"] = "info") => {
    const freshLog: LogEntry = {
      id: `log-${Date.now()}-${Math.random()}`,
      timestamp: new Date().toISOString(),
      type,
      message,
    };
    setLogs((prev) => [...prev, freshLog]);
  };

  // Run periodic monitoring simulator loops
  useEffect(() => {
    if (isMonitoring) {
      addLog("Cellular telemetry sensing initiated. Capturing network parameters...", "info");
      
      simulationTimerRef.current = setInterval(() => {
        // Read latest state values safely from refs
        const currentMetrics = metricsRef.current;
        const currentCoords = userCoordsRef.current;
        const currentBearing = bearingRef.current;

        // 1. Drift Cellular Signal Metrics
        const updated = generateUpdatedMetrics(currentMetrics);
        
        // 2. Advance simulated walk mapping coordinates
        const next = generateNextCoordinates(currentCoords, currentBearing, 12); // ~12 knots driving speed
        
        // 3. Database transaction log (SQLite persist simulation) with dynamic random-suffixed ultra-unique key
        const newPointId = `pt-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
        const newPoint: NetworkLocationPoint = {
          id: newPointId,
          timestamp: new Date().toISOString(),
          metrics: updated,
          coords: next.coords,
          isSynced: false,
        };

        // Update states flatly with no side effects in updaters
        setMetrics(updated);
        setUserCoords(next.coords);
        setBearing(next.newBearing);
        setPoints((prevPoints) => [...prevPoints, newPoint]);

        // Database log outputting correct RAW structure
        addLog(
          `INSERT INTO cell_metrics (timestamp, rssi, rsrp, rsrq, sinr, latitude, longitude, is_synced) VALUES ('${newPoint.timestamp}', ${updated.rssi}, ${updated.rsrp}, ${updated.rsrq}, ${updated.sinr}, ${next.coords.latitude.toFixed(6)}, ${next.coords.longitude.toFixed(6)}, 0);`,
          "sql"
        );

        // Background REST Gateway simulation if autoSync enabled
        if (settings.autoSync && Math.random() < 0.4) {
          setTimeout(() => {
            setPoints((latestPoints) =>
              latestPoints.map((p) => (p.id === newPointId ? { ...p, isSynced: true } : p))
            );
            addLog(
              `HTTPS POST -> ${settings.apiEndpoint} [201 Created] Payload size: ~${JSON.stringify(newPoint).length} bytes. Node synced!`,
              "success"
            );
          }, 800);
        }
      }, settings.refreshRate);
    } else {
      if (simulationTimerRef.current) {
        clearInterval(simulationTimerRef.current);
        addLog("Cellular telemetry paused by user toggle state.", "warning");
      }
    }

    return () => {
      if (simulationTimerRef.current) clearInterval(simulationTimerRef.current);
    };
  }, [isMonitoring, settings.refreshRate, settings.autoSync, settings.apiEndpoint]);

  // Click on map manually inserts cell prediction record (tactile simulation)
  const handleMapClick = (lat: number, lon: number) => {
    // Drop coordinates point
    const activePointId = `pt-manual-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const activePoint: NetworkLocationPoint = {
      id: activePointId,
      timestamp: new Date().toISOString(),
      metrics: { ...metrics },
      coords: { latitude: lat, longitude: lon, accuracy: 3.5 },
      isSynced: false,
    };

    setPoints((prev) => [...prev, activePoint]);
    addLog(
      `SQLite manual insert: Coordinates pinned via Map tap. Lat: ${lat.toFixed(5)}, Lon: ${lon.toFixed(5)}`,
      "info"
    );
    addLog(
      `INSERT INTO cell_metrics (timestamp, rssi, rsrp, rsrq, sinr, latitude, longitude, is_synced) VALUES ('${activePoint.timestamp}', ${metrics.rssi}, ${metrics.rsrp}, ${metrics.rsrq}, ${metrics.sinr}, ${lat.toFixed(6)}, ${lon.toFixed(6)}, 0);`,
      "sql"
    );

    // Also lock simulator position to pointer map coordinates! That's super intuitive!
    setUserCoords({ latitude: lat, longitude: lon, accuracy: 3.5 });

    if (settings.autoSync) {
      setTimeout(() => {
        setPoints((latestPoints) =>
          latestPoints.map((p) => (p.id === activePoint.id ? { ...p, isSynced: true } : p))
        );
        addLog(
          `HTTPS POST -> ${settings.apiEndpoint} [Manual Sync 201 Created] Payload dispatched for Tap Coordinate.`,
          "success"
        );
      }, 700);
    }
  };

  // Trigger manually synchronizing outstanding local points to web REST endpoint
  const handleManualHTTPS_Sync = () => {
    const unsyncedCount = points.filter((p) => !p.isSynced).length;
    if (unsyncedCount === 0) {
      addLog("HTTP Syncer: Local SQLite is already 100% synchronized.", "info");
      return;
    }

    addLog(`POST Sync Request initialized. Bundling ${unsyncedCount} unsynced rows to JSON array...`, "info");
    
    setTimeout(() => {
      setPoints((latestPoints) => latestPoints.map((p) => ({ ...p, isSynced: true })));
      addLog(
        `HTTPS POST -> ${settings.apiEndpoint} [Successful Response: 200 OK]. Processed packet payload.`,
        "success"
      );
      addLog(
        `UPDATE cell_metrics SET is_synced = 1 WHERE is_synced = 0; - Database sync flags set. Completed database batch in WAL mode.`,
        "sql"
      );
    }, 1200);
  };

  // Wipe SQLite Database locally
  const handlePurgeDatabase = () => {
    setPoints([]);
    addLog("DELETE FROM cell_metrics; - Wiped local simulated SQLite database stack.", "sql");
    addLog("SQLite memory clean: 0 rows recorded. Session database reset.", "warning");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-teal-500/30 selection:text-white">
      {/* EXQUISITE NETSENSE TOP LOGO BRAND HEADER */}
      <header className="border-b border-slate-900 bg-slate-950/85 px-6 md:px-12 py-4.5 flex items-center justify-between sticky top-0 z-40 backdrop-blur">
        <div className="flex items-center space-x-3.5">
          {/* Real inline sharp styled NetSense "NS" logo matching target image styling */}
          <div id="netsense-logo-container" className="h-10 w-10 rounded-xl bg-white flex items-center justify-center border border-slate-200 shadow-sm">
            <svg 
              viewBox="0 0 100 100" 
              className="h-7 w-7 text-[#00004d]" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="9" 
              strokeLinecap="round" 
              strokeLinejoin="round"
              id="netsense-logo-svg"
            >
              {/* Perfectly constructed, symmetrical interlocking NS logo monogram paths to match the uploaded logo image */}
              <path d="M 38 57.5 L 38 43.5 Q 38 43, 40 43 L 52 55 C 55 58, 56 61.5, 56 64.5 C 56 66, 54 66.5, 50 66.5 C 44 66.5, 44 62.5, 44 57.5" />
              <path d="M 62 42.5 L 62 56.5 Q 62 57, 60 57 L 48 45 C 45 42, 44 38.5, 44 35.5 C 44 34, 46 33.5, 50 33.5 C 56 33.5, 56 37.5, 56 42.5" />
            </svg>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-black tracking-wider text-white">NetSense</h1>
              <span className="text-[10px] uppercase tracking-widest bg-teal-950/50 text-teal-400 font-extrabold px-2 py-0.5 rounded border border-teal-900/30">
                PROTOTYPE SIM
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium tracking-tight">
              Network Coverage Prediction & Crowdsensing Engineering Simulator
            </p>
          </div>
        </div>

        {/* Live Simulation Indicators Block */}
        <div className="hidden md:flex items-center space-x-6 text-right">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold text-slate-500">
              Simulation Status
            </span>
            <div className="flex items-center justify-end space-x-1.5 mt-1">
              <span className={`inline-block h-2 w-2 rounded-full ${isMonitoring ? "bg-emerald-500 animate-pulse" : "bg-rose-500"}`} />
              <span className="text-xs font-mono font-bold text-slate-200">
                {isMonitoring ? "SENSING ACTIVE" : "ENGINE IDLE"}
              </span>
            </div>
          </div>

          <div className="flex flex-col border-l border-slate-900 pl-6">
            <span className="text-[10px] uppercase font-bold text-slate-500">
              SQLite Rows
            </span>
            <span className="text-xs font-mono font-bold text-white mt-1">
              {points.length} Records
            </span>
          </div>

          <div className="flex flex-col border-l border-slate-900 pl-6">
            <span className="text-[10px] uppercase font-bold text-slate-500">
              Synchronized URL
            </span>
            <span className="text-xs font-mono font-semibold text-teal-400 mt-1 max-w-[170px] truncate" title={settings.apiEndpoint}>
              {settings.apiEndpoint.replace("https://", "")}
            </span>
          </div>
        </div>
      </header>

      {/* PRIMARY BENTO LAYOUT WORKSPACE */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0">
        
        {/* COLUMN 1: THE SMARTPHONE SIMULATOR (Lg Span 4) */}
        <section className="lg:col-span-5 xl:col-span-4 flex flex-col items-center justify-center bg-slate-950 border border-slate-900/60 p-4 md:p-6 rounded-3xl shrink-0 min-h-[620px]">
          <div className="w-full text-center mb-4">
            <span className="text-[10.5px] uppercase font-extrabold tracking-widest text-slate-500">
              NetSense Interactive App Frame
            </span>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Click bottom tabs and buttons inside the smartphone screen to interact!
            </p>
          </div>

          <DeviceFrame
            signalStrength={metrics.rsrp}
            networkType={metrics.networkType}
            batteryLevel={metrics.battery}
          >
            {/* SCREEN VIEWPORT 1: HOME/DASHBOARD */}
            {activeTab === "dashboard" && (
              <div className="flex-1 flex flex-col p-4 overflow-y-auto space-y-4">
                {/* Header Information Pane */}
                <div className="bg-slate-900 rounded-2xl p-4 text-white shadow-md border border-slate-800">
                  <div className="flex justify-between items-center pb-2.5 border-b border-slate-800">
                    <div className="flex items-center space-x-2">
                      <Cpu className="h-4 w-4 text-[#008080]" />
                      <span className="text-xs font-black tracking-wide">gNodeB Carrier</span>
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-widest bg-[#008080]/20 text-[#008080] px-2 py-0.5 rounded">
                      {metrics.networkType} LTE
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-3 text-slate-350">
                    <div>
                      <span className="text-[9px] text-slate-400 block leading-none">Cell Tower Id</span>
                      <span className="text-xs font-mono font-bold mt-1 block">#{metrics.cellId}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 block leading-none">Cell Bandwidth</span>
                      <span className="text-xs font-mono font-bold mt-1 block truncate" title={metrics.cellularBand}>
                        {metrics.cellularBand.split(" ")[0]}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Simulated cellular dashboard gauges */}
                <SignalCard
                  rssi={metrics.rssi}
                  rsrp={metrics.rsrp}
                  rsrq={metrics.rsrq}
                  sinr={metrics.sinr}
                />

                {/* ACTIVE SENSING TRIGGERS */}
                <div className="pt-2">
                  <button
                    onClick={() => setIsMonitoring(!isMonitoring)}
                    className={`w-full py-3.5 rounded-2xl flex items-center justify-center space-x-2.5 font-bold transition-all shadow-md ${
                      isMonitoring
                        ? "bg-rose-600 shadow-rose-900/10 text-white"
                        : "bg-indigo-900 shadow-indigo-900/10 hover:bg-indigo-850 text-white"
                    }`}
                  >
                    {isMonitoring ? (
                      <>
                        <Square className="h-4.5 w-4.5 fill-current" />
                        <span className="text-sm">Stop Monitoring</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-4.5 w-4.5 fill-current" />
                        <span className="text-sm">Start Cellular Sensing</span>
                      </>
                    )}
                  </button>
                  <p className="text-[9.5px] text-center text-slate-400 font-medium font-sans mt-2 Leading-relaxed pr-1 pl-1">
                    {isMonitoring 
                      ? " SENSING HIGH POWER: Device telemetry is active. Generating SQLite database inserts."
                      : "SENSING OFF: Telemetry is paused. SQLite database is idle. Toggle to simulate cell tests."
                    }
                  </p>
                </div>
              </div>
            )}

            {/* SCREEN VIEWPORT 2: COVERAGE MAP DESIGN */}
            {activeTab === "map" && (
              <div className="flex-1 flex flex-col">
                <InteractiveMap
                  points={points}
                  userCoords={userCoords}
                  onMapClick={handleMapClick}
                  activeMetrics={metrics}
                />
              </div>
            )}

            {/* SCREEN VIEWPORT 3: SETTINGS CONTROLLERS */}
            {activeTab === "settings" && (
              <div className="flex-1 flex flex-col p-4 overflow-y-auto space-y-4">
                {/* Simulated Profile view */}
                <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm text-slate-800">
                  <div className="flex items-center space-x-3.5 pb-3 border-b border-slate-100">
                    <div className="h-11 w-11 rounded-full bg-indigo-900 flex items-center justify-center text-white font-extrabold text-sm text-sans">
                      AJ
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-slate-900 leading-none">
                        Alex Johnson
                      </h4>
                      <p className="text-[10px] text-slate-400 mt-1 font-medium font-sans leading-none">
                        Student Eng ID: {settings.engineerId}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 flex items-center justify-between text-xs font-medium bg-slate-900 text-white rounded-xl p-2.5 px-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      SQLite Status DB count
                    </span>
                    <span className="font-mono bg-[#008080] text-[9.5px] font-black px-2 py-0.5 rounded">
                      {points.length} rows written
                    </span>
                  </div>
                </div>

                {/* API Synchronization Control Sheets */}
                <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm text-slate-800 space-y-3.5">
                  <div className="flex items-center space-x-2 border-b border-slate-100 pb-2">
                    <Database className="h-4 w-4 text-[#008080]" />
                    <span className="text-xs font-black text-slate-950">Synchronization Settings</span>
                  </div>

                  <div>
                    <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      REST Post Endpoint:
                    </label>
                    <input
                      type="text"
                      value={settings.apiEndpoint}
                      onChange={(e) => setSettings({ ...settings, apiEndpoint: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-[11px] font-mono font-semibold text-slate-700"
                    />
                  </div>

                  <div className="flex items-center justify-between py-1.5 border-b border-slate-50">
                    <div>
                      <span className="text-xs font-bold block text-slate-800 leading-none">Auto sync</span>
                      <span className="text-[9.5px] text-slate-400 block mt-1">POST points in background</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={settings.autoSync}
                        onChange={(e) => setSettings({ ...settings, autoSync: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#008080]" />
                    </label>
                  </div>

                  {/* Manual HTTPS POST sync button */}
                  <button
                    onClick={handleManualHTTPS_Sync}
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-2.5 rounded-xl text-xs transition-colors shadow-sm flex items-center justify-center space-x-1.5"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Post outstanding SQLite rows</span>
                  </button>
                </div>

                {/* SQLite wipe data block */}
                <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm text-slate-800 space-y-2">
                  <div className="flex items-center space-x-2 border-b border-slate-100 pb-2">
                    <Smartphone className="h-4 w-4 text-rose-500" />
                    <span className="text-xs font-black text-slate-950">Diagnostic Wipe</span>
                  </div>
                  <p className="text-[10px] text-slate-500 font-sans md:leading-relaxed">
                    Clear local memory points in simulated SQLite schema during test phases.
                  </p>
                  <button
                    onClick={handlePurgeDatabase}
                    className="w-full bg-rose-50 border border-rose-100 hover:bg-rose-100 text-rose-600 text-xs font-black py-2.5 rounded-xl transition-colors"
                  >
                    Purge SQLite Table Rows
                  </button>
                </div>
              </div>
            )}

            {/* INTEGRATED DEVICE SMARTPHONE BOTTOM NAVIGATION TAB */}
            <nav id="device-bottom-navigator" className="h-14 bg-[#00004d] border-t border-indigo-950/40 flex items-center justify-around text-slate-400 select-none px-2 z-30 shrink-0">
              <button
                onClick={() => setActiveTab("dashboard")}
                className={`flex flex-col items-center justify-center flex-1 py-1.5 transition-colors ${
                  activeTab === "dashboard" ? "text-teal-400" : "text-slate-450 hover:text-slate-200"
                }`}
              >
                <Smartphone className="h-5 w-5" />
                <span className="text-[9.5px] font-bold font-sans tracking-tight mt-1">Dashboard</span>
              </button>

              <button
                onClick={() => setActiveTab("map")}
                className={`flex flex-col items-center justify-center flex-1 py-1.5 transition-colors ${
                  activeTab === "map" ? "text-teal-400" : "text-slate-450 hover:text-slate-200"
                }`}
              >
                <Map className="h-5 w-5" />
                <span className="text-[9.5px] font-bold font-sans tracking-tight mt-1">Map View</span>
              </button>

              <button
                onClick={() => setActiveTab("settings")}
                className={`flex flex-col items-center justify-center flex-1 py-1.5 transition-colors ${
                  activeTab === "settings" ? "text-teal-400" : "text-slate-450 hover:text-slate-200"
                }`}
              >
                <Settings className="h-5 w-5" />
                <span className="text-[9.5px] font-bold font-sans tracking-tight mt-1">Settings</span>
              </button>
            </nav>
          </DeviceFrame>
        </section>

        {/* COLUMN 2: DEVELOPER/ENGINEERING HUD DASHBOARD (Lg Span 8) */}
        <section id="netsense-developer-hud" className="lg:col-span-7 xl:col-span-8 flex flex-col bg-slate-950 rounded-3xl border border-slate-900 overflow-hidden min-h-[580px]">
          {/* Workspace Tab bar triggers */}
          <div className="flex items-center justify-between px-6 py-4.5 bg-slate-950 border-b border-slate-900">
            <div className="flex items-center space-x-2">
              <Cpu className="h-5 w-5 text-teal-400" />
              <div className="flex flex-col">
                <span className="text-xs font-black tracking-wide text-white font-sans uppercase">
                  NetSense Developer Tools
                </span>
                <span className="text-[9.5px] text-slate-400 font-medium font-sans tracking-tight">
                  Student workspace & cellular drift controls
                </span>
              </div>
            </div>

            {/* Developer tabs list */}
            <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl text-xs font-semibold gap-1.5">
              <button
                onClick={() => setDevControlTab("code")}
                className={`px-3 py-1.5 rounded-lg flex items-center space-x-1.5 transition-all font-sans font-bold select-none ${
                  devControlTab === "code" ? "bg-[#008080] text-white shadow-sm" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <FolderOpen className="h-3.5 w-3.5" />
                <span>EXPO SOURCE CODE</span>
              </button>

              <button
                onClick={() => setDevControlTab("logs")}
                className={`px-3 py-1.5 rounded-lg flex items-center space-x-1.5 transition-all font-sans font-bold select-none relative ${
                  devControlTab === "logs" ? "bg-[#008080] text-white shadow-sm" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Terminal className="h-3.5 w-3.5" />
                <span>INGRESS LOGS</span>
                {logs.filter(l => l.type === "sql").length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-indigo-500 text-white font-mono text-[8px] h-4 w-4 rounded-full flex items-center justify-center font-black animate-bounce">
                    {logs.filter(l => l.type === "sql").length}
                  </span>
                )}
              </button>

              <button
                onClick={() => setDevControlTab("drift")}
                className={`px-3 py-1.5 rounded-lg flex items-center space-x-1.5 transition-all font-sans font-bold select-none ${
                  devControlTab === "drift" ? "bg-[#008080] text-white shadow-sm" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>SIGNAL DRIFTER</span>
              </button>
            </div>
          </div>

          {/* WORKSPACE VIEWPORTS SHIFTS */}
          <div className="flex-1 overflow-hidden min-h-0 relative flex flex-col">
            {/* DEV TAB 1: CODE REPOSITORY */}
            {devControlTab === "code" && (
              <div className="flex-1 overflow-hidden min-h-0 flex flex-col p-4 md:p-6 bg-slate-950">
                <SourceCodeViewer />
              </div>
            )}

            {/* DEV TAB 2: SQLite & REST LOGS */}
            {devControlTab === "logs" && (
              <div className="flex-1 overflow-hidden min-h-0 flex flex-col p-4 md:p-6 bg-slate-950">
                <SyncLogsConsole
                  logs={logs}
                  onClear={() => setLogs([])}
                  sqliteCount={points.filter((p) => !p.isSynced).length}
                />
              </div>
            )}

            {/* DEV TAB 3: SIGNAL DRIFTER OVERRIDES */}
            {devControlTab === "drift" && (
              <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 bg-slate-950">
                <div className="max-w-xl space-y-2">
                  <h3 className="text-sm font-black text-white uppercase tracking-wide flex items-center gap-2">
                    <SlidersHorizontal className="h-4.5 w-4.5 text-teal-400" />
                    Interactive Signal Override Panel
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans">
                    As a Senior Developer, we need sandbox controls to verify the threshold responses. Drag these sliders to force cellular metric inputs and see how the UI styles or database alerts respond instantly.
                  </p>
                </div>

                {/* SLIDERS LIST */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
                  {/* RSRP SLIDER */}
                  <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col space-y-3">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs font-bold text-white uppercase tracking-wider block">
                        RSRP (Power Level)
                      </span>
                      <span className="text-xs font-black font-mono tracking-wide text-teal-400 bg-teal-950/40 px-2 py-0.5 rounded">
                        {metrics.rsrp} dBm
                      </span>
                    </div>
                    <input
                      type="range"
                      min="-140"
                      max="-44"
                      value={metrics.rsrp}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setMetrics(prev => ({ ...prev, rsrp: val, rssi: val + 15 }));
                        addLog(`Interactive Override: RSRP changed manually to ${val} dBm`, "info");
                      }}
                      className="w-full accent-teal-400 bg-slate-950/60 rounded-lg cursor-pointer h-2"
                    />
                    <div className="flex justify-between text-[9px] text-slate-500 font-bold font-mono">
                      <span>-140 dBm (Dead)</span>
                      <span>-95 dBm (Good)</span>
                      <span>-44 dBm (Max)</span>
                    </div>
                  </div>

                  {/* RSSI SLIDER */}
                  <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col space-y-3">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs font-bold text-white uppercase tracking-wider block">
                        RSSI Indicator Wave
                      </span>
                      <span className="text-xs font-black font-mono tracking-wide text-indigo-400 bg-indigo-950/40 px-2 py-0.5 rounded">
                        {metrics.rssi} dBm
                      </span>
                    </div>
                    <input
                      type="range"
                      min="-113"
                      max="-51"
                      value={metrics.rssi}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setMetrics(prev => ({ ...prev, rssi: val }));
                        addLog(`Interactive Override: RSSI changed manually to ${val} dBm`, "info");
                      }}
                      className="w-full accent-indigo-400 bg-slate-950/60 rounded-lg cursor-pointer h-2"
                    />
                    <div className="flex justify-between text-[9px] text-slate-500 font-bold font-mono">
                      <span>-113 dBm</span>
                      <span>-80 dBm</span>
                      <span>-51 dBm</span>
                    </div>
                  </div>

                  {/* RSRQ SLIDER */}
                  <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col space-y-3">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs font-bold text-white uppercase tracking-wider block">
                        RSRQ (Quality Ratio)
                      </span>
                      <span className="text-xs font-black font-mono tracking-wide text-violet-400 bg-violet-950/40 px-2 py-0.5 rounded">
                        {metrics.rsrq} dB
                      </span>
                    </div>
                    <input
                      type="range"
                      min="-20"
                      max="-3"
                      value={metrics.rsrq}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setMetrics(prev => ({ ...prev, rsrq: val }));
                        addLog(`Interactive Override: RSRQ changed manually to ${val} dB`, "info");
                      }}
                      className="w-full accent-violet-400 bg-slate-950/60 rounded-lg cursor-pointer h-2"
                    />
                    <div className="flex justify-between text-[9px] text-slate-500 font-bold font-mono">
                      <span>-20 dB (Noisy)</span>
                      <span>-10 dB (Good)</span>
                      <span>-3 dB (Pure)</span>
                    </div>
                  </div>

                  {/* SINR SLIDER */}
                  <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col space-y-3">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs font-bold text-white uppercase tracking-wider block">
                        SINR (Signal to interference Ratio)
                      </span>
                      <span className="text-xs font-black font-mono tracking-wide text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded">
                        {metrics.sinr} dB
                      </span>
                    </div>
                    <input
                      type="range"
                      min="-10"
                      max="40"
                      value={metrics.sinr}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setMetrics(prev => ({ ...prev, sinr: val }));
                        addLog(`Interactive Override: SINR changed manually to ${val} dB`, "info");
                      }}
                      className="w-full accent-emerald-400 bg-slate-950/60 rounded-lg cursor-pointer h-2"
                    />
                    <div className="flex justify-between text-[9px] text-slate-500 font-bold font-mono">
                      <span>-10 dB (Heavy Noise)</span>
                      <span>15 dB (Fair)</span>
                      <span>40 dB (Clear)</span>
                    </div>
                  </div>
                </div>

                {/* Secondary Educational card explaining metrics */}
                <div className="bg-slate-900 border border-slate-900 p-5 rounded-2xl max-w-4xl space-y-4 font-sans text-slate-350">
                  <h4 className="text-xs font-black text-white uppercase tracking-wide">
                    Telecommunications Metrics Deep-Dive
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div>
                      <p className="font-bold text-teal-400 leading-none">RSRP (Reference Signal Received Power)</p>
                      <p className="mt-1.5 text-slate-400 text-[11px] leading-relaxed">
                        Refers to the linear average over the power contributions of resource elements containing cell-specific signals. Key diagnostic for coverage boundaries.
                      </p>
                    </div>
                    <div>
                      <p className="font-bold text-violet-450 leading-none">RSRQ (Reference Signal Received Quality)</p>
                      <p className="mt-1.5 text-slate-400 text-[11px] leading-relaxed">
                        Measures signal quality by considering both power and interference. Helpful in congestion mapping.
                      </p>
                    </div>
                    <div>
                      <p className="font-bold text-emerald-400 leading-none">SINR (Signal-to-Interference-plus-Noise Ratio)</p>
                      <p className="mt-1.5 text-slate-400 text-[11px] leading-relaxed">
                        Gauges how clear the radio waves are compared to surrounding interference and thermal nose. Lower values indicate high error rates.
                      </p>
                    </div>
                    <div>
                      <p className="font-bold text-indigo-400 leading-none">RSSI (Received Signal Strength Indicator)</p>
                      <p className="mt-1.5 text-slate-400 text-[11px] leading-relaxed">
                        A wideband power measurement representing the total received power across the whole cellular spectrum including thermal noise.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

      </main>

      {/* FOOTER METADATA COORDS */}
      <footer className="border-t border-slate-900 bg-slate-950/40 py-4.5 text-center text-[10px] text-slate-500 font-sans tracking-wide">
        <p>© 2026 NetSense Engineering Group. Built for Mobile Crowdsensing Academic Design Requirements using React Native & Expo.</p>
      </footer>
    </div>
  );
}
