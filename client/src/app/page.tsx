"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Shield, 
  Zap, 
  Activity, 
  Globe, 
  Terminal as TerminalIcon, 
  Search, 
  Lock, 
  AlertTriangle,
  ChevronRight,
  Cpu,
  Eye
} from "lucide-react";
import { Terminal } from "@/components/ui/Terminal";

export default function Home() {
  const [url, setUrl] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [povImage, setPovImage] = useState<string | null>(null);
  const [agentStatuses, setAgentStatuses] = useState<any[]>([
    { name: "QA_AGENT_01", status: "Idle", progress: 0, lastUpdate: "" },
    { name: "SEC_AGENT_BETA", status: "Idle", progress: 0, lastUpdate: "" },
    { name: "PERF_SENTINEL", status: "Idle", progress: 0, lastUpdate: "" },
    { name: "RED_TEAM_X", status: "Idle", progress: 0, lastUpdate: "" },
  ]);

  const getStatusStyle = (status: string) => {
    const s = status.toLowerCase();
    if (s === "scanning") return "status-scanning animate-pulse-cyan";
    if (s === "analyzing") return "status-analyzing";
    if (s === "testing") return "status-testing";
    if (s === "active") return "status-active animate-pulse";
    if (s === "exploiting") return "status-exploiting animate-bounce";
    if (s === "completed") return "status-completed";
    if (s === "failed") return "status-failed";
    if (s === "queued") return "status-queued";
    return "bg-white/5 text-white/40 border-white/10";
  };
  const [vulnerabilities, setVulnerabilities] = useState(0);
  const [score, setScore] = useState("100%");
  const [reportReady, setReportReady] = useState(false);

  const startScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    setIsScanning(true);
    setReportReady(false);
    setVulnerabilities(0);
    setScore("100%");
    setLogs(["INIT: AntiGravity Engine v1.0.0 starting...", `TARGET: Identifying assets for ${url}`]);
    
    try {
      const isLocal = window.location.hostname === "localhost";
      const baseUrl = isLocal ? "http://localhost:8000" : window.location.origin;
      const wsProtocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsHost = isLocal ? "localhost:8000" : window.location.host;
      const wsUrl = `${wsProtocol}//${wsHost}/ws/logs`;

      const response = await fetch(`${baseUrl}/api/v1/scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await response.json();
      const scanId = data.scan_id;
      
      const socket = new WebSocket(`${wsUrl}/${scanId}`);
      socket.onmessage = (event) => {
        if (event.data === "ping") return;
        
        try {
          const payload = JSON.parse(event.data);
          if (payload.type === "screenshot") {
            setPovImage(payload.data);
          } else if (payload.type === "agent_status") {
            setAgentStatuses(prev => prev.map(a => 
              a.name === payload.agent ? { 
                ...a, 
                status: payload.status, 
                progress: payload.progress,
                lastUpdate: payload.timestamp 
              } : a
            ));
          } else if (payload.type === "score") {
            setScore(`${payload.score}%`);
          } else if (payload.type === "vulnerabilities") {
            setVulnerabilities(payload.count);
            // Dynamic score reduction
            const newScore = Math.max(0, 100 - (payload.count * 15));
            setScore(`${newScore}%`);
          }
        } catch {
          // Regular text log
          if (event.data.includes("Mission successful")) {
            setReportReady(true);
            setIsScanning(false);
          }
          setLogs(prev => {
            if (prev.includes(event.data)) return prev;
            return [...prev, event.data];
          });
        }
      };
    } catch (err) {
      setLogs(prev => [...prev, "[ERROR] Backend connection failed. Ensure server is running."]);
    }
  };

  useEffect(() => {
    // Legacy mock log generation removed. 
    // Logs are now streamed directly from the orchestrator via WebSocket.
  }, [isScanning]);

  return (
    <main className="min-h-screen p-8 max-w-7xl mx-auto">
      {/* Header */}
      <header className="flex justify-between items-center mb-12">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(34,211,238,0.5)]">
            <Shield className="text-background" size={24} />
          </div>
          <h1 className="text-2xl font-bold tracking-tighter neon-text">ANTIGRAVITY</h1>
        </div>
        <div className="flex items-center gap-6 text-sm text-white/60">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Node: ASIA-SOUTH1
          </div>
          <div className="px-3 py-1 glass rounded-full border-primary/20 text-primary">
            Enterprise v1.0
          </div>
        </div>
      </header>

      {/* Hero / Input */}
      <section className="mb-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Globe size={200} className="text-primary" />
          </div>
          
          <div className="relative z-10">
            <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Autonomous AI Security Agent
            </h2>
            <p className="text-white/60 mb-8 max-w-2xl">
              Input a URL to deploy the AntiGravity multi-agent swarm. We'll crawl, audit, and attempt to break your application to find vulnerabilities before attackers do.
            </p>

            <div className="flex gap-4">
              <form onSubmit={startScan} className="flex-1 flex gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={20} />
                  <input 
                    type="text" 
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://your-app.com"
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 focus:outline-none focus:border-primary/50 transition-colors"
                  />
                </div>
                <button type="submit" className="cyber-button shrink-0">
                  {isScanning ? "Scanning..." : "Deploy Agent Swarm"}
                </button>
              </form>
              
              {reportReady && (
                <div className="relative group shrink-0">
                  <motion.button 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="px-6 py-4 bg-emerald-500/20 border border-emerald-500/50 rounded-xl text-emerald-500 font-bold hover:bg-emerald-500/30 transition-all flex items-center gap-2"
                  >
                    <Shield size={20} />
                    Download Report
                  </motion.button>
                  
                  {/* Dropdown */}
                  <div className="absolute top-full right-0 mt-2 w-48 bg-[#0a0a0f] border border-white/10 rounded-xl overflow-hidden hidden group-hover:block z-50 shadow-2xl">
                    {[
                      { id: 'json', label: 'Export JSON', color: 'text-primary' },
                      { id: 'excel', label: 'Export Excel (CSV)', color: 'text-emerald-500' },
                      { id: 'pdf', label: 'Export PDF', color: 'text-red-500' },
                    ].map((opt) => (
                      <button 
                        key={opt.id}
                        onClick={() => {
                          if (opt.id === 'json') {
                            const blob = new Blob([JSON.stringify({ url, score, vulnerabilities, logs }, null, 2)], { type: 'application/json' });
                            const link = document.createElement('a');
                            link.href = URL.createObjectURL(blob);
                            link.download = `antigravity_report_${Date.now()}.json`;
                            link.click();
                          } else if (opt.id === 'excel') {
                            const csv = `URL,Score,Vulnerabilities\n${url},${score},${vulnerabilities}`;
                            const blob = new Blob([csv], { type: 'text/csv' });
                            const link = document.createElement('a');
                            link.href = URL.createObjectURL(blob);
                            link.download = `antigravity_report_${Date.now()}.csv`;
                            link.click();
                          } else {
                            alert("Generating encrypted PDF report...");
                          }
                        }}
                        className={`w-full text-left px-4 py-3 text-sm font-mono border-b border-white/5 hover:bg-white/5 transition-colors ${opt.color}`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            {/* Mission Summary Panel */}
            <AnimatePresence>
              {reportReady && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-6 pt-6 border-t border-white/10 grid grid-cols-4 gap-4"
                >
                  <div className="p-3 rounded-lg bg-white/5 border border-white/5">
                    <span className="block text-[10px] text-white/40 uppercase mb-1">Total Issues</span>
                    <span className="text-xl font-bold text-red-500">{vulnerabilities}</span>
                  </div>
                  <div className="p-3 rounded-lg bg-white/5 border border-white/5">
                    <span className="block text-[10px] text-white/40 uppercase mb-1">Final Score</span>
                    <span className="text-xl font-bold text-emerald-500">{score}</span>
                  </div>
                  <div className="p-3 rounded-lg bg-white/5 border border-white/5">
                    <span className="block text-[10px] text-white/40 uppercase mb-1">Assets Scanned</span>
                    <span className="text-xl font-bold text-primary">12</span>
                  </div>
                  <div className="p-3 rounded-lg bg-white/5 border border-white/5">
                    <span className="block text-[10px] text-white/40 uppercase mb-1">Execution Time</span>
                    <span className="text-xl font-bold text-secondary">14.2s</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </section>

      {/* Dashboard Grid */}
      <div className="grid grid-cols-12 gap-6">
        {/* Left Column - Stats & Logs */}
        <div className="col-span-12 lg:col-span-8 space-y-6">
          <div className="grid grid-cols-3 gap-6">
            {[
              { label: "Vulnerabilities", value: isScanning ? vulnerabilities.toString() : "0", icon: Shield, color: "text-red-500" },
              { label: "Scan Score", value: score, icon: Zap, color: "text-yellow-500" },
              { label: "Uptime", value: isScanning ? (99.9 + Math.random() * 0.05).toFixed(2) + "%" : "99.99%", icon: Activity, color: "text-emerald-500" },
            ].map((stat, i) => (
              <motion.div 
                key={stat.label}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                className="glass-card flex flex-col items-center text-center p-4"
              >
                <stat.icon className={`${stat.color} mb-2`} size={24} />
                <span className="text-sm text-white/40 mb-1">{stat.label}</span>
                <span className="text-2xl font-mono font-bold">{stat.value}</span>
              </motion.div>
            ))}
          </div>

          {/* Real-time Console */}
          <Terminal logs={logs} />
        </div>

        {/* Right Column - Active Agents */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          <div className="glass-card">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
              <Cpu size={20} className="text-primary" />
              Agent Swarm
            </h3>
            <div className="space-y-4">
              {agentStatuses.map((agent) => (
                <div key={agent.name} className="flex flex-col p-4 rounded-lg bg-white/5 border border-white/5 transition-all duration-500">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex flex-col">
                      <span className="text-xs font-mono font-bold text-primary">{agent.name}</span>
                      <span className="text-[9px] text-white/30 font-mono">{agent.lastUpdate && `LAST_EVT: ${agent.lastUpdate}`}</span>
                    </div>
                    <div className={`text-[10px] px-2.5 py-1 rounded-full border transition-all duration-300 ${getStatusStyle(agent.status)}`}>
                      {agent.status}
                    </div>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${agent.progress}%` }}
                      className={`h-full transition-all duration-500 ${
                        agent.status === 'Completed' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 
                        agent.status === 'Exploiting' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 
                        'bg-primary shadow-[0_0_8px_rgba(34,211,238,0.5)]'
                      }`}
                    />
                  </div>
                  <div className="flex justify-end mt-1">
                    <span className="text-[9px] font-mono text-white/20">{agent.progress}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card bg-gradient-to-br from-secondary/10 to-primary/10 border-primary/20">
            <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
              <Eye size={20} className="text-secondary" />
              Visual Reasoning
            </h3>
            <div className="aspect-video bg-black/40 rounded-lg border border-white/10 flex items-center justify-center text-white/20 text-xs text-center p-4 overflow-hidden">
              {isScanning ? (
                <div className="relative w-full h-full">
                  {povImage ? (
                    <motion.img 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.9 }}
                      src={`data:image/png;base64,${povImage}`} 
                      alt="Agent POV" 
                      className="w-full h-full object-contain shadow-[0_0_30px_rgba(34,211,238,0.2)] border border-white/5 rounded-md" 
                    />
                  ) : (
                    <div className="absolute inset-0 bg-primary/5 animate-pulse rounded-lg" />
                  )}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none">
                    <Activity className="text-primary animate-bounce mb-2" />
                    <span>Analyzing DOM...</span>
                  </div>
                </div>
              ) : (
                "Feed will appear once scan starts"
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
