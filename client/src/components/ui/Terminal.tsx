import React from 'react';
import { Terminal as TerminalIcon } from 'lucide-react';

interface TerminalProps {
  logs: string[];
}

export const Terminal: React.FC<TerminalProps> = ({ logs }) => {
  return (
    <div className="glass-card min-h-[400px] flex flex-col p-0 overflow-hidden border-white/5">
      <div className="bg-white/5 px-6 py-3 border-b border-white/10 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <TerminalIcon size={16} className="text-primary" />
          <span className="text-xs font-mono uppercase tracking-widest text-white/60">AI Orchestration Engine v1.0.0</span>
        </div>
        <div className="flex gap-2">
          <div className="w-2 h-2 rounded-full bg-white/10" />
          <div className="w-2 h-2 rounded-full bg-white/10" />
          <div className="w-2 h-2 rounded-full bg-white/10" />
        </div>
      </div>
      <div className="p-6 font-mono text-sm space-y-2 overflow-y-auto max-h-[350px] bg-black/20">
        {logs.length === 0 ? (
          <div className="text-white/20 italic animate-pulse">Initializing quantum tunnel...</div>
        ) : (
          logs.map((log, i) => (
            <div key={i} className="flex gap-3 animate-in fade-in slide-in-from-left-2 duration-300">
              {!log.startsWith('[') && (
                <span className="text-primary/40 shrink-0">[{new Date().toLocaleTimeString([], { hour12: false })}]</span>
              )}
              <span className={
                log.includes('[SEC]') ? 'text-rose-400' : 
                log.includes('[AI]') ? 'text-secondary' : 
                log.includes('[CRAWL]') ? 'text-cyan-400' :
                log.includes('[ERROR]') ? 'text-red-500 font-bold' :
                'text-white/80'
              }>
                {log}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
