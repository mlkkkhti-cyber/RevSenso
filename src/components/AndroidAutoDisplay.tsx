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
  Flame,
  ChevronLeft,
  ChevronRight,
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
  onScreenRevBlip?: () => void;
  onScreenThrottleHold?: (isHolding: boolean) => void;
  onScreenUpshift?: () => void;
  onScreenDownshift?: () => void;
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
  onScreenRevBlip,
  onScreenThrottleHold,
  onScreenUpshift,
  onScreenDownshift,
}) => {
  const [activeScreen, setActiveScreen] = useState<'app' | 'launcher'>('app');
  const activeProfileData = allProfiles.find((p) => p.id === currentProfile) || allProfiles[0];

  return (
    <div className="w-full max-w-5xl mx-auto bg-black rounded-3xl p-3 border-4 border-neutral-800 shadow-[0_25px_60px_rgba(0,0,0,0.85)] select-none">
      {/* Automotive Display Bezel Top Bar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-neutral-800/80 text-xs text-neutral-400 font-medium">
        <div className="flex items-center gap-2">
          <Car className="w-4 h-4 text-emerald-400" />
          <span className="font-semibold tracking-wide text-white">
            ANDROID AUTO HEAD UNIT DISPLAY (TOUCHSCREEN READY)
          </span>
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-700/50">
            Native CarHardware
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
      <div className="relative bg-[#111216] rounded-2xl p-5 my-2 min-h-[460px] flex flex-col justify-between border border-neutral-800">
        {activeScreen === 'launcher' ? (
          /* Android Auto Car App Launcher View */
          <div className="flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-neutral-800 mb-4">
                <h3 className="text-sm font-bold text-neutral-300 uppercase tracking-wider">
                  Android Auto Apps
                </h3>
                <span className="text-xs text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> AutoThrottle Installed
                </span>
              </div>

              {/* Launcher App Grid */}
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-4">
                <button
                  type="button"
                  onClick={() => setActiveScreen('app')}
                  className="flex flex-col items-center gap-2 p-3 bg-emerald-600/20 hover:bg-emerald-600/30 border-2 border-emerald-500 rounded-2xl transition cursor-pointer group scale-105 shadow-[0_0_20px_rgba(16,185,129,0.3)]"
                >
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-500 flex items-center justify-center text-black shadow-md">
                    <Zap className="w-6 h-6 fill-black" />
                  </div>
                  <span className="text-xs font-bold text-white text-center">AutoThrottle</span>
                  <span className="text-[9px] px-1.5 py-0.2 bg-emerald-500 text-black font-black rounded uppercase">
                    TOUCH REV
                  </span>
                </button>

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
              <span>Tap <strong>AutoThrottle</strong> above to open the in-car touchscreen engine console.</span>
              <button
                type="button"
                onClick={() => setActiveScreen('app')}
                className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-black font-black rounded-lg text-xs"
              >
                Open Console
              </button>
            </div>
          </div>
        ) : (
          /* AutoThrottle In-Car Engine Screen */
          <>
            {/* Top Bar inside app */}
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-500 flex items-center justify-center text-black shadow-md font-black">
                  <Zap className="w-5 h-5 fill-current" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                    AutoThrottle
                    <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold">
                      IN-CAR TOUCH
                    </span>
                  </h2>
                  <p className="text-xs text-neutral-400 flex items-center gap-2">
                    <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    Native Android Auto Connected • Click Screen to Rev
                  </p>
                </div>
              </div>

              {/* In-Car Quick Shift Controls */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onScreenDownshift}
                  className="px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-amber-300 text-xs font-bold border border-neutral-700 transition flex items-center gap-1 cursor-pointer"
                  title="Downshift Gear"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Downshift</span>
                </button>
                <button
                  type="button"
                  onClick={onScreenUpshift}
                  className="px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-blue-400 text-xs font-bold border border-neutral-700 transition flex items-center gap-1 cursor-pointer"
                  title="Upshift Gear"
                >
                  <span>Upshift</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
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
                <span className="text-[10px] text-neutral-400 uppercase font-semibold">Car Road Speed</span>
                <div className="text-2xl font-black font-mono text-cyan-400 mt-0.5">
                  {Math.round(speedKmh)} <span className="text-xs text-neutral-400 font-normal">KM/H</span>
                </div>
              </div>

              <div className="bg-[#181a20] p-3 rounded-xl border border-neutral-800">
                <span className="text-[10px] text-neutral-400 uppercase font-semibold">Gear</span>
                <div className="text-2xl font-black font-mono text-blue-400 mt-0.5">GEAR {gear}</div>
              </div>

              <div className="bg-[#181a20] p-3 rounded-xl border border-neutral-800">
                <span className="text-[10px] text-neutral-400 uppercase font-semibold">Throttle</span>
                <div className="text-2xl font-black font-mono text-emerald-400 mt-0.5">
                  {Math.round(throttle)} <span className="text-xs text-neutral-400 font-normal">%</span>
                </div>
              </div>
            </div>

            {/* IN-CAR TOUCHSCREEN THROTTLE BUTTONS: Direct tap on car screen! */}
            <div className="p-3 bg-neutral-950/90 rounded-2xl border-2 border-emerald-500/40 my-1 flex flex-wrap items-center justify-between gap-3 shadow-lg">
              <div className="flex items-center gap-2">
                <Gauge className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-black text-white uppercase tracking-wider">
                  Car Touchscreen Throttle:
                </span>
              </div>

              <div className="flex items-center gap-2 flex-1 max-w-md">
                {/* Hold to Gas Pedal */}
                <button
                  type="button"
                  onMouseDown={() => onScreenThrottleHold?.(true)}
                  onMouseUp={() => onScreenThrottleHold?.(false)}
                  onMouseLeave={() => onScreenThrottleHold?.(false)}
                  onTouchStart={() => onScreenThrottleHold?.(true)}
                  onTouchEnd={() => onScreenThrottleHold?.(false)}
                  className="flex-1 py-3 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 active:scale-95 text-black font-black text-xs rounded-xl transition shadow text-center cursor-pointer select-none"
                >
                  TAP &amp; HOLD TO GAS [100%]
                </button>

                {/* Instant Overrun Pop Blip */}
                <button
                  type="button"
                  onClick={onScreenRevBlip}
                  className="py-3 px-4 bg-gradient-to-r from-amber-500 to-red-500 active:scale-95 text-black font-black text-xs rounded-xl transition shadow flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Flame className="w-3.5 h-3.5 fill-black" />
                  Rev Blip (Pop!)
                </button>
              </div>
            </div>

            {/* Sound Profile List */}
            <div className="space-y-2 max-h-[170px] overflow-y-auto pr-1 mt-2">
              {allProfiles.map((profile) => {
                const isSelected = profile.id === currentProfile;
                return (
                  <div
                    key={profile.id}
                    onClick={() => onSelectProfile(profile.id)}
                    className={`p-2.5 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                      isSelected
                        ? 'bg-emerald-600/20 border-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                        : 'bg-[#181a20] border-neutral-800 text-neutral-300 hover:bg-[#20232b]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-base">{profile.icon}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-white">{profile.name}</span>
                          <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-neutral-800 text-neutral-400">
                            {profile.category}
                          </span>
                        </div>
                        <p className="text-[11px] text-neutral-400">{profile.description}</p>
                      </div>
                    </div>

                    <div className="text-[10px] font-bold px-2.5 py-1 rounded bg-neutral-800 text-neutral-300">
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
            activeScreen === 'launcher' ? 'bg-emerald-600 text-black' : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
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
