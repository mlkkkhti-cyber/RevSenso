import React, { useState, useEffect, useRef } from 'react';
import { Gauge, Sparkles, ChevronLeft, ChevronRight, ToggleLeft, ToggleRight, Zap, Flame } from 'lucide-react';
import { TransmissionMode } from '../types';

interface TransmissionConsoleProps {
  throttle: number;
  brake: number;
  onThrottleChange: (val: number) => void;
  onBrakeChange: (val: number) => void;
  gear: number | string;
  transmissionMode: TransmissionMode;
  onToggleMode: () => void;
  onUpshift: () => void;
  onDownshift: () => void;
  onQuickBlip: () => void;
}

export const TransmissionConsole: React.FC<TransmissionConsoleProps> = ({
  throttle,
  brake,
  onThrottleChange,
  onBrakeChange,
  gear,
  transmissionMode,
  onToggleMode,
  onUpshift,
  onDownshift,
  onQuickBlip,
}) => {
  const [gasPressed, setGasPressed] = useState(false);
  const [brakePressed, setBrakePressed] = useState(false);
  const animRef = useRef<number | null>(null);

  // Keyboard hotkeys
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') {
        e.preventDefault();
        setGasPressed(true);
      } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
        e.preventDefault();
        setBrakePressed(true);
      } else if (e.code === 'KeyE') {
        onUpshift();
      } else if (e.code === 'KeyQ') {
        onDownshift();
      } else if (e.code === 'KeyB') {
        onQuickBlip();
      } else if (e.code === 'KeyA') {
        onToggleMode();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') {
        e.preventDefault();
        setGasPressed(false);
      } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
        e.preventDefault();
        setBrakePressed(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [onUpshift, onDownshift, onQuickBlip, onToggleMode]);

  // Smooth pedal dynamics
  useEffect(() => {
    const step = () => {
      if (gasPressed) {
        onThrottleChange(Math.min(100, throttle + 6));
      } else if (throttle > 0) {
        onThrottleChange(Math.max(0, throttle - 8));
      }

      if (brakePressed) {
        onBrakeChange(Math.min(100, brake + 12));
      } else if (brake > 0) {
        onBrakeChange(Math.max(0, brake - 14));
      }

      if (
        (gasPressed && throttle < 100) ||
        (!gasPressed && throttle > 0) ||
        (brakePressed && brake < 100) ||
        (!brakePressed && brake > 0)
      ) {
        animRef.current = requestAnimationFrame(step);
      }
    };

    animRef.current = requestAnimationFrame(step);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [gasPressed, brakePressed, throttle, brake, onThrottleChange, onBrakeChange]);

  // Trigger quick rev to specific percentage and smooth release
  const triggerBlipPercentage = (pct: number) => {
    onThrottleChange(pct);
    setTimeout(() => onThrottleChange(0), 220);
  };

  return (
    <div className="bg-neutral-900/90 rounded-2xl border border-neutral-800 p-5 shadow-2xl backdrop-blur-md flex flex-col justify-between">
      {/* Top Header: Mode & Shifter Controls */}
      <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
        <div>
          <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">
            CLICKABLE ON-SCREEN THROTTLE
          </span>
          <span className="text-sm font-black text-white font-mono flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-emerald-400" />
            {transmissionMode === 'AUTO' ? 'AUTOMATIC DCT' : 'MANUAL SEQUENTIAL'}
          </span>
        </div>

        {/* Toggle Mode Button */}
        <button
          type="button"
          onClick={onToggleMode}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-bold text-neutral-200 border border-neutral-700 transition cursor-pointer"
        >
          {transmissionMode === 'AUTO' ? (
            <ToggleRight className="w-4 h-4 text-emerald-400" />
          ) : (
            <ToggleLeft className="w-4 h-4 text-blue-400" />
          )}
          <span>{transmissionMode} [A]</span>
        </button>
      </div>

      {/* On-Screen Touch Throttle Preset Blip Buttons */}
      <div className="my-3">
        <span className="text-[10px] text-neutral-400 font-mono uppercase font-bold block mb-1.5">
          Tap Screen to Rev Instantly:
        </span>
        <div className="grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => triggerBlipPercentage(30)}
            className="py-2 px-2 bg-neutral-800 hover:bg-neutral-700 active:scale-95 text-neutral-200 rounded-xl text-xs font-bold border border-neutral-700 transition text-center cursor-pointer shadow"
          >
            +30% Blip
          </button>
          <button
            type="button"
            onClick={() => triggerBlipPercentage(60)}
            className="py-2 px-2 bg-neutral-800 hover:bg-neutral-700 active:scale-95 text-amber-300 rounded-xl text-xs font-bold border border-neutral-700 transition text-center cursor-pointer shadow"
          >
            +60% Half-Gas
          </button>
          <button
            type="button"
            onClick={() => triggerBlipPercentage(85)}
            className="py-2 px-2 bg-neutral-800 hover:bg-neutral-700 active:scale-95 text-orange-400 rounded-xl text-xs font-bold border border-neutral-700 transition text-center cursor-pointer shadow"
          >
            +85% Power
          </button>
          <button
            type="button"
            onClick={onQuickBlip}
            className="py-2 px-2 bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 active:scale-95 text-white rounded-xl text-xs font-black transition text-center cursor-pointer shadow flex items-center justify-center gap-1"
          >
            <Flame className="w-3.5 h-3.5 fill-current" />
            100% WOT Pop!
          </button>
        </div>
      </div>

      {/* Paddle Shifters */}
      <div className="grid grid-cols-2 gap-3 my-1">
        {/* Downshift Paddle */}
        <button
          type="button"
          onClick={onDownshift}
          className="py-2.5 px-4 bg-gradient-to-b from-neutral-800 to-neutral-900 hover:from-neutral-700 hover:to-neutral-800 active:scale-95 text-white rounded-xl border border-neutral-700 font-bold text-xs flex items-center justify-center gap-2 transition shadow cursor-pointer"
          title="Downshift with Rev-Match Throttle Blip (Hotkey: Q)"
        >
          <ChevronLeft className="w-4 h-4 text-amber-400" />
          <span>Downshift [-] [Q]</span>
        </button>

        {/* Upshift Paddle */}
        <button
          type="button"
          onClick={onUpshift}
          className="py-2.5 px-4 bg-gradient-to-b from-neutral-800 to-neutral-900 hover:from-neutral-700 hover:to-neutral-800 active:scale-95 text-white rounded-xl border border-neutral-700 font-bold text-xs flex items-center justify-center gap-2 transition shadow cursor-pointer"
          title="Upshift with DSG Exhaust Crackle (Hotkey: E)"
        >
          <span>Upshift [+] [E]</span>
          <ChevronRight className="w-4 h-4 text-blue-400" />
        </button>
      </div>

      {/* Interactive Dual Pedal Box: Click & Hold on Screen */}
      <div className="flex items-center justify-center gap-6 my-2 select-none">
        {/* Brake Pedal */}
        <div className="flex flex-col items-center">
          <button
            type="button"
            onMouseDown={() => setBrakePressed(true)}
            onMouseUp={() => setBrakePressed(false)}
            onMouseLeave={() => setBrakePressed(false)}
            onTouchStart={() => setBrakePressed(true)}
            onTouchEnd={() => setBrakePressed(false)}
            className={`w-24 h-36 rounded-xl border-2 transition-transform duration-75 flex flex-col items-center justify-between p-2.5 cursor-pointer shadow-lg ${
              brakePressed || brake > 10
                ? 'scale-95 border-red-500 shadow-red-500/30'
                : 'border-neutral-700 hover:border-neutral-600'
            }`}
            style={{
              background: 'linear-gradient(180deg, #374151 0%, #1f2937 60%, #111827 100%)',
            }}
          >
            <div className="w-full flex flex-col gap-1.5 items-center pt-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="w-4/5 h-1.5 rounded-full bg-neutral-400 shadow-inner" />
              ))}
            </div>
            <span className="text-[10px] font-black tracking-widest text-red-400 uppercase">
              BRAKE [S]
            </span>
            <div className="w-10 h-2 bg-neutral-800 rounded-t-sm" />
          </button>
          <span className="text-[10px] font-mono text-neutral-400 mt-1">{Math.round(brake)}%</span>
        </div>

        {/* Gas / Throttle Pedal - TAP & HOLD */}
        <div className="flex flex-col items-center">
          <button
            type="button"
            onMouseDown={() => setGasPressed(true)}
            onMouseUp={() => setGasPressed(false)}
            onMouseLeave={() => setGasPressed(false)}
            onTouchStart={() => setGasPressed(true)}
            onTouchEnd={() => setGasPressed(false)}
            className={`w-32 h-44 rounded-2xl border-2 transition-transform duration-75 flex flex-col items-center justify-between p-3 cursor-pointer shadow-2xl ${
              gasPressed || throttle > 10
                ? 'scale-95 border-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.4)]'
                : 'border-neutral-700 hover:border-emerald-600'
            }`}
            style={{
              background: 'linear-gradient(180deg, #1f2937 0%, #111827 60%, #030712 100%)',
              transform: `perspective(300px) rotateX(${15 + (throttle / 100) * 20}deg)`,
              transformOrigin: 'bottom center',
            }}
          >
            <div className="w-full flex flex-col gap-2 items-center pt-2">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="w-4/5 h-1.5 rounded-full bg-gradient-to-r from-neutral-500 via-neutral-200 to-neutral-500"
                />
              ))}
            </div>
            <div className="text-center">
              <span className="text-xs font-black tracking-widest text-emerald-400 uppercase block">
                {gasPressed ? 'FULL THROTTLE!' : 'TAP & HOLD TO REV'}
              </span>
              <span className="text-[9px] text-neutral-400 font-mono">[CLICK / SPACEBAR]</span>
            </div>
            <div className="w-14 h-2.5 bg-neutral-800 rounded-t-sm" />
          </button>
          <span className="text-xs font-mono text-emerald-400 font-black mt-1">
            {Math.round(throttle)}% PRESSED
          </span>
        </div>
      </div>
    </div>
  );
};
