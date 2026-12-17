import React, { useState } from 'react';
import { Terminal, Bluetooth, Play, Pause, RefreshCw, Cpu } from 'lucide-react';

interface ObdTerminalProps {
  rpm: number;
  throttle: number;
  isSimulator: boolean;
  isConnected: boolean;
  statusMessage: string;
}

export const ObdTerminal: React.FC<ObdTerminalProps> = ({
  rpm,
  throttle,
  isSimulator,
  isConnected,
  statusMessage,
}) => {
  const [isPaused, setIsPaused] = useState(false);

  // Compute hex values for current RPM & Throttle
  const rpmEncoded = Math.round(rpm * 4);
  const rpmA = Math.floor(rpmEncoded / 256).toString(16).toUpperCase().padStart(2, '0');
  const rpmB = (rpmEncoded % 256).toString(16).toUpperCase().padStart(2, '0');

  const throttleByte = Math.round((throttle * 255) / 100).toString(16).toUpperCase().padStart(2, '0');

  return (
    <div className="bg-neutral-950 rounded-2xl border border-neutral-800 p-4 shadow-xl font-mono text-xs text-neutral-300 flex flex-col h-full">
      {/* Terminal Title Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-emerald-400" />
          <span className="font-bold text-neutral-200">ELM327 OBD2 PROTOCOL STREAM</span>
          <span
            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
              isConnected ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-amber-950 text-amber-400 border border-amber-800'
            }`}
          >
            {isSimulator ? 'SIMULATOR 20Hz' : isConnected ? 'SPP CONNECTED' : 'DISCONNECTED'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPaused(!isPaused)}
            className="p-1.5 hover:bg-neutral-800 rounded text-neutral-400 hover:text-white transition"
            title={isPaused ? 'Resume Terminal' : 'Pause Terminal'}
          >
            {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Hex Decoder Card */}
      <div className="grid grid-cols-2 gap-2 my-3">
        <div className="p-2.5 bg-neutral-900 rounded-lg border border-neutral-800/80">
          <div className="text-[10px] text-neutral-500 flex items-center justify-between">
            <span>PID 010C (ENGINE RPM)</span>
            <span className="text-emerald-400 font-bold">{Math.round(rpm)} RPM</span>
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-amber-300 font-bold">41 0C {rpmA} {rpmB}</span>
            <span className="text-[10px] text-neutral-400">
              (({parseInt(rpmA, 16)} * 256) + {parseInt(rpmB, 16)}) / 4
            </span>
          </div>
        </div>

        <div className="p-2.5 bg-neutral-900 rounded-lg border border-neutral-800/80">
          <div className="text-[10px] text-neutral-500 flex items-center justify-between">
            <span>PID 0111 (THROTTLE %)</span>
            <span className="text-cyan-400 font-bold">{Math.round(throttle)}%</span>
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-cyan-300 font-bold">41 11 {throttleByte}</span>
            <span className="text-[10px] text-neutral-400">
              ({parseInt(throttleByte, 16)} * 100) / 255
            </span>
          </div>
        </div>
      </div>

      {/* Terminal Output Log Area */}
      <div className="flex-1 bg-black/80 rounded-lg p-3 border border-neutral-900 overflow-y-auto space-y-1.5 min-h-[140px] max-h-[220px]">
        <div className="text-neutral-500">&gt; ATZ (Reset ELM327) ... <span className="text-emerald-500">ELM327 v1.5</span></div>
        <div className="text-neutral-500">&gt; ATE0 (Echo Off) ... <span className="text-emerald-500">OK</span></div>
        <div className="text-neutral-500">&gt; ATL0 (Linefeeds Off) ... <span className="text-emerald-500">OK</span></div>
        <div className="text-neutral-500">&gt; ATSP0 (Auto Protocol) ... <span className="text-emerald-500">OK (ISO 15765-4 CAN 11/500)</span></div>
        <div className="text-neutral-600">--- Live Polling Loop Initiated (30ms interval) ---</div>
        
        <div className="text-emerald-400 flex items-center justify-between">
          <span>&gt; 010C</span>
          <span className="text-amber-300">41 0C {rpmA} {rpmB}</span>
          <span className="text-neutral-400">[{Math.round(rpm)} RPM]</span>
        </div>
        <div className="text-cyan-400 flex items-center justify-between">
          <span>&gt; 0111</span>
          <span className="text-cyan-300">41 11 {throttleByte}</span>
          <span className="text-neutral-400">[{Math.round(throttle)}%]</span>
        </div>

        <div className="text-neutral-500 text-[10px] pt-1 border-t border-neutral-900 flex items-center gap-1.5">
          <Cpu className="w-3 h-3 text-blue-400" />
          <span>OBD Status: {statusMessage}</span>
        </div>
      </div>
    </div>
  );
};
