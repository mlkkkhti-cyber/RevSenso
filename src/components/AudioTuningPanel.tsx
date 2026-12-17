import React from 'react';
import { Sliders, Volume2, Flame, Wind, Disc } from 'lucide-react';
import { SoundTuningParams } from '../types';

interface AudioTuningPanelProps {
  params: SoundTuningParams;
  onChange: (updated: Partial<SoundTuningParams>) => void;
}

export const AudioTuningPanel: React.FC<AudioTuningPanelProps> = ({ params, onChange }) => {
  return (
    <div className="bg-neutral-900/90 rounded-2xl border border-neutral-800 p-5 shadow-xl backdrop-blur-md">
      <div className="flex items-center gap-2 pb-3 border-b border-neutral-800 mb-4">
        <Sliders className="w-4 h-4 text-amber-400" />
        <h3 className="text-xs font-bold text-white uppercase tracking-wider">
          EXHAUST SOUND SYNTHESIS EQUALIZER
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Master Exhaust Volume */}
        <div className="bg-neutral-950 p-3 rounded-xl border border-neutral-800">
          <div className="flex justify-between items-center text-xs text-neutral-300 mb-1.5">
            <span className="flex items-center gap-1.5 font-bold">
              <Volume2 className="w-3.5 h-3.5 text-blue-400" /> Exhaust Volume
            </span>
            <span className="font-mono text-blue-400 font-bold">
              {Math.round(params.masterVolume * 100)}%
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={params.masterVolume}
            onChange={(e) => onChange({ masterVolume: parseFloat(e.target.value) })}
            className="w-full accent-blue-500 cursor-pointer h-1.5 bg-neutral-800 rounded-lg"
          />
        </div>

        {/* Sub-Bass Thump Booster */}
        <div className="bg-neutral-950 p-3 rounded-xl border border-neutral-800">
          <div className="flex justify-between items-center text-xs text-neutral-300 mb-1.5">
            <span className="flex items-center gap-1.5 font-bold">
              <Disc className="w-3.5 h-3.5 text-red-400" /> Sub-Bass Thump
            </span>
            <span className="font-mono text-red-400 font-bold">
              {Math.round(params.bassBoost * 100)}%
            </span>
          </div>
          <input
            type="range"
            min="0.5"
            max="2.0"
            step="0.1"
            value={params.bassBoost}
            onChange={(e) => onChange({ bassBoost: parseFloat(e.target.value) })}
            className="w-full accent-red-500 cursor-pointer h-1.5 bg-neutral-800 rounded-lg"
          />
        </div>

        {/* Overrun Pops & Bangs Aggressiveness */}
        <div className="bg-neutral-950 p-3 rounded-xl border border-neutral-800">
          <div className="flex justify-between items-center text-xs text-neutral-300 mb-1.5">
            <span className="flex items-center gap-1.5 font-bold">
              <Flame className="w-3.5 h-3.5 text-amber-400" /> Backfire Crackles
            </span>
            <span className="font-mono text-amber-400 uppercase text-[10px] font-bold">
              {params.popsAggressiveness}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1">
            {(['off', 'mild', 'track', 'insane'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onChange({ popsAggressiveness: mode })}
                className={`py-1 text-[10px] font-bold rounded uppercase transition ${
                  params.popsAggressiveness === mode
                    ? 'bg-amber-500 text-black shadow'
                    : 'bg-neutral-800 text-neutral-400 hover:text-white'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        {/* Turbo Spool & BOV Sensitivity */}
        <div className="bg-neutral-950 p-3 rounded-xl border border-neutral-800">
          <div className="flex justify-between items-center text-xs text-neutral-300 mb-1.5">
            <span className="flex items-center gap-1.5 font-bold">
              <Wind className="w-3.5 h-3.5 text-cyan-400" /> Turbo &amp; BOV Level
            </span>
            <span className="font-mono text-cyan-400 font-bold">
              {Math.round(params.bovVolume * 100)}%
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="1.5"
            step="0.1"
            value={params.bovVolume}
            onChange={(e) =>
              onChange({ bovVolume: parseFloat(e.target.value), turboWhistleVolume: parseFloat(e.target.value) })
            }
            className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-neutral-800 rounded-lg"
          />
        </div>
      </div>
    </div>
  );
};
