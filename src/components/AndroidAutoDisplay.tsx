import React, { useState } from 'react';
import {
  Volume2,
  VolumeX,
  Gauge,
  Wifi,
  Radio,
  CheckCircle2,
  Car,
  Bell,
  Grid,
  Zap,
  Play,
  Pause,
  SkipForward,
  Music,
  Compass,
} from 'lucide-react';
import { SoundProfileId, SoundProfile } from '../types';

interface AndroidAutoDisplayProps {
  rpm: number;
  throttle: number;
  speedKmh: number;
  gear: number | string;
  currentProfile: SoundProfileId;
  allProfiles: SoundProfile[];
  onSelectProfile: (id: SoundProfileId) => void;
  isSimulator: boolean;
  onToggleSimulator: () => void;
  isConnected: boolean;
  statusMessage: string;
}

export const AndroidAutoDisplay: React.FC<AndroidAutoDisplayProps> = ({
  rpm,
  throttle,
  speedKmh,
  gear,
  currentProfile,
  allProfiles,
  onSelectProfile,
  isSimulator,
  onToggleSimulator,
  isConnected,
  statusMessage,
}) => {
  const [activeScreen, setActiveScreen] = useState<'app' | 'launcher'>('app');
  const activeProfileData = allProfiles.find((p) => p.id === currentProfile) || allProfiles[0];

  return (
    <div className="w-full max-w-5xl mx-auto bg-black rounded-3xl p-3 border-4 border-neutral-800 shadow-[0_25px_60px_rgba(0,0,0,0.85)] select-none">
      {/* Automotive Display Bezel Top Bar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-neutral-800/80 text-xs text-neutral-400 font-medium">
        <div className="flex items-center gap-2">
          <Car className="w-4 h-4 text-blue-400" />
          <span className="font-semibold tracking-wide text-white">
            ANDROID AUTO HEAD UNIT DISPLAY (16:9)
          </span>
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-900/40 text-blue-300 border border-blue-700/50">
            CarAppService + MediaBrowser
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1 text-[11px] text-emerald-400">
            <Wifi className="w-3.5 h-3.5" /> 5G LTE
          </span>
          <span className="text-white font-mono font-bold">11:24 AM</span>
        </div>
      </div>

      {/* Main Automotive Touchscreen Screen */}
      <div className="relative bg-[#111216] rounded-2xl p-5 my-2 min-h-[440px] flex flex-col justify-between border border-neutral-800">
        {activeScreen === 'launcher' ? (
          /* Android Auto Car App Launcher View */
          <div className="flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-neutral-800 mb-4">
                <h3 className="text-sm font-bold text-neutral-300 uppercase tracking-wider">
                  Android Auto Apps
                </h3>
                <span className="text-xs text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> AutoThrottle Installed &amp; Verified
                </span>
              </div>

              {/* Launcher App Grid */}
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-4">
                {/* AutoThrottle Hero App Icon */}
                <button
                  type="button"
                  onClick={() => setActiveScreen('app')}
                  className="flex flex-col items-center gap-2 p-3 bg-blue-600/20 hover:bg-blue-600/30 border-2 border-blue-500 rounded-2xl transition cursor-pointer group scale-105 shadow-[0_0_20px_rgba(59,130,246,0.3)]"
                >
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-md">
                    <Zap className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-bold text-white text-center">AutoThrottle</span>
                  <span className="text-[9px] px-1.5 py-0.2 bg-emerald-500 text-black font-black rounded uppercase">
                    OBD2 Sound
                  </span>
                </button>

                {/* Other simulated standard AA apps */}
                <div className="flex flex-col items-center gap-2 p-3 bg-neutral-900/60 rounded-2xl opacity-60">
                  <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center text-white">
                    <Compass className="w-6 h-6" />
                  </div>
                  <span className="text-xs text-neutral-300">Maps</span>
                </div>

                <div className="flex flex-col items-center gap-2 p-3 bg-neutral-900/60 rounded-2xl opacity-60">
                  <div className="w-12 h-12 rounded-xl bg-red-600 flex items-center justify-center text-white">
                    <Music className="w-6 h-6" />
                  </div>
                  <span className="text-xs text-neutral-300">YouTube Music</span>
                </div>

                <div className="flex flex-col items-center gap-2 p-3 bg-neutral-900/60 rounded-2xl opacity-60">
                  <div className="w-12 h-12 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
                    <Radio className="w-6 h-6" />
                  </div>
                  <span className="text-xs text-neutral-300">Radio</span>
                </div>
              </div>
            </div>

            <div className="bg-neutral-900/80 p-3 rounded-xl border border-neutral-800 text-xs text-neutral-300 flex items-center justify-between">
              <span>Tap <strong>AutoThrottle</strong> above to open the in-car engine sound console.</span>
              <button
                type="button"
                onClick={() => setActiveScreen('app')}
                className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold"
              >
                Open App
              </button>
            </div>
          </div>
        ) : (
          /* AutoThrottle In-Car Engine Screen (CarAppService View) */
          <>
            {/* Top Bar inside app */}
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-md">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                    AutoThrottle
                    <span className="text-[10px] px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
                      LIVE
                    </span>
                  </h2>
                  <p className="text-xs text-neutral-400 flex items-center gap-2">
                    <span
                      className={`inline-block w-2 h-2 rounded-full ${
                        isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                      }`}
                    />
                    {isSimulator ? 'Simulated OBD2 Stream' : isConnected ? 'Live Bluetooth ELM327' : statusMessage}
                  </p>
                </div>
              </div>

              {/* Action Strip: Mode Switcher */}
              <button
                type="button"
                onClick={onToggleSimulator}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-2 border ${
                  isSimulator
                    ? 'bg-amber-500/10 text-amber-300 border-amber-500/30 hover:bg-amber-500/20'
                    : 'bg-blue-600 text-white border-blue-500 hover:bg-blue-500'
                }`}
              >
                <Radio className="w-3.5 h-3.5" />
                {isSimulator ? 'Demo Simulator' : 'Live OBD2'}
              </button>
            </div>

            {/* Gauges & Telemetry Ribbon */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 my-3">
              <div className="bg-[#181a20] p-3 rounded-xl border border-neutral-800">
                <span className="text-[10px] text-neutral-400 uppercase font-semibold">Engine Speed</span>
                <div className="text-2xl font-black font-mono text-white mt-0.5">
                  {Math.round(rpm)} <span className="text-xs text-neutral-400 font-normal">RPM</span>
                </div>
              </div>

              <div className="bg-[#181a20] p-3 rounded-xl border border-neutral-800">
                <span className="text-[10px] text-neutral-400 uppercase font-semibold">Vehicle Speed</span>
                <div className="text-2xl font-black font-mono text-cyan-400 mt-0.5">
                  {Math.round(speedKmh)} <span className="text-xs text-neutral-400 font-normal">KM/H</span>
                </div>
              </div>

              <div className="bg-[#181a20] p-3 rounded-xl border border-neutral-800">
                <span className="text-[10px] text-neutral-400 uppercase font-semibold">Gear</span>
                <div className="text-2xl font-black font-mono text-blue-400 mt-0.5">{gear}</div>
              </div>

              <div className="bg-[#181a20] p-3 rounded-xl border border-neutral-800">
                <span className="text-[10px] text-neutral-400 uppercase font-semibold">Throttle</span>
                <div className="text-2xl font-black font-mono text-emerald-400 mt-0.5">
                  {Math.round(throttle)} <span className="text-xs text-neutral-400 font-normal">%</span>
                </div>
              </div>
            </div>

            {/* Sound Profile List (Optimized for Car Screen Tap) */}
            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {allProfiles.map((profile) => {
                const isSelected = profile.id === currentProfile;
                return (
                  <div
                    key={profile.id}
                    onClick={() => onSelectProfile(profile.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                      isSelected
                        ? 'bg-blue-600/20 border-blue-500 text-white shadow-[0_0_15px_rgba(59,130,246,0.15)]'
                        : 'bg-[#181a20] border-neutral-800 text-neutral-300 hover:bg-[#20232b]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
                          isSelected ? 'bg-blue-500 text-white' : 'bg-neutral-800 text-neutral-400'
                        }`}
                      >
                        {profile.icon}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-white">{profile.name}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-neutral-800 text-neutral-400">
                            {profile.category}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-400 mt-0.5">{profile.description}</p>
                      </div>
                    </div>

                    <div className="text-xs font-semibold px-3 py-1 rounded-lg bg-neutral-800 text-neutral-300">
                      {isSelected ? 'ACTIVE' : 'SELECT'}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Android Auto Native Bottom System Bar */}
      <div className="flex items-center justify-between px-6 py-2.5 bg-neutral-950 rounded-2xl border border-neutral-800/60 mt-1">
        <button
          type="button"
          onClick={() => setActiveScreen(activeScreen === 'app' ? 'launcher' : 'app')}
          className={`p-2 rounded-xl transition ${
            activeScreen === 'launcher' ? 'bg-blue-600 text-white' : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
          }`}
          title="Toggle Car Launcher"
        >
          <Grid className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-4 text-xs font-mono text-neutral-300 px-3 py-1 bg-neutral-900 rounded-lg border border-neutral-800">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>NOW PLAYING: {activeProfileData.name.toUpperCase()}</span>
        </div>

        <button
          type="button"
          className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-800 transition"
          title="Notifications"
        >
          <Bell className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
