import React, { useState, useEffect, useRef } from 'react';
import {
  Car,
  Volume2,
  VolumeX,
  Gauge,
  FileCode,
  HelpCircle,
  Download,
  Flame,
  Zap,
  Play,
  Sliders,
  Smartphone,
  Usb,
} from 'lucide-react';
import { SoundProfileId, SoundProfile, TransmissionMode, SoundTuningParams, NativeCarTelemetry } from './types';
import { WebAudioEngine } from './audio/WebAudioEngine';
import { NativeAndroidAutoEngine } from './sensors/NativeAndroidAutoEngine';
import { CockpitCluster } from './components/CockpitCluster';
import { TransmissionConsole } from './components/TransmissionConsole';
import { AudioTuningPanel } from './components/AudioTuningPanel';
import { AndroidAutoDisplay } from './components/AndroidAutoDisplay';
import { ApkDeploymentCenter } from './components/ApkDeploymentCenter';
import { ProjectCodeViewer } from './components/ProjectCodeViewer';
import { SetupGuideModal } from './components/SetupGuideModal';

const SOUND_PROFILES: SoundProfile[] = [
  {
    id: 'v8',
    name: 'V8 Muscle',
    category: 'Muscle',
    tagline: 'Deep 6.2L Crossplane Rumble',
    description: 'Low-frequency throaty roar with violent pops and backfire crackles on deceleration.',
    idleRpm: 750,
    maxRpm: 6500,
    icon: '🔥',
    accentColor: 'from-amber-500 to-red-600',
    glowColor: '#f59e0b',
    carModelExample: 'Ford Mustang GT / Dodge Hellcat',
    cylinderCount: 'V8',
    hasTurbo: false,
    hasBov: false,
    hasPops: true,
  },
  {
    id: 'v10',
    name: 'V10 Supercar',
    category: 'Supercar',
    tagline: 'Screaming 4.8L Exotic Howl',
    description: 'High-revving acoustic howling exhaust note with razor-sharp acoustic frequency.',
    idleRpm: 900,
    maxRpm: 8500,
    icon: '🏎️',
    accentColor: 'from-orange-500 to-amber-500',
    glowColor: '#f97316',
    carModelExample: 'Lexus LFA / Porsche Carrera GT',
    cylinderCount: 'V10',
    hasTurbo: false,
    hasBov: false,
    hasPops: true,
  },
  {
    id: 'jdm_2jz',
    name: 'Twin-Turbo 2JZ',
    category: 'JDM',
    tagline: 'Straight-6 Spool & BOV',
    description: 'Iconic 3.0L twin-turbo inline-6 metallic rasp with atmospheric blow-off valve hiss.',
    idleRpm: 800,
    maxRpm: 7500,
    icon: '🔰',
    accentColor: 'from-blue-500 to-cyan-400',
    glowColor: '#38bdf8',
    carModelExample: 'Toyota Supra MK4 / Skyline GT-R',
    cylinderCount: 'I6',
    hasTurbo: true,
    hasBov: true,
    hasPops: true,
    bovType: 'pssh',
  },
  {
    id: 'flat6_gt3',
    name: 'Flat-6 GT3 RS',
    category: 'Track',
    tagline: 'Naturally Aspirated 9000 RPM',
    description: 'Razor-sharp mechanical rasp, high-compression metallic howl built for the Nürburgring.',
    idleRpm: 850,
    maxRpm: 9000,
    icon: '🏁',
    accentColor: 'from-emerald-500 to-teal-400',
    glowColor: '#10b981',
    carModelExample: 'Porsche 911 GT3 RS 4.0L',
    cylinderCount: 'F6',
    hasTurbo: false,
    hasBov: false,
    hasPops: true,
  },
  {
    id: 'v12',
    name: 'Italian V12',
    category: 'Hypercar',
    tagline: 'Operatic V12 Symphony',
    description: '6.5L Italian masterpiece with multi-layered, buttery acoustic harmonics.',
    idleRpm: 850,
    maxRpm: 8800,
    icon: '👑',
    accentColor: 'from-yellow-500 to-amber-600',
    glowColor: '#eab308',
    carModelExample: 'Ferrari 812 Superfast / Pagani Zonda',
    cylinderCount: 'V12',
    hasTurbo: false,
    hasBov: false,
    hasPops: true,
  },
  {
    id: 'turbo_rally',
    name: 'WRC Turbo Rally',
    category: 'Rally',
    tagline: 'Boxer 4 + Wastegate Flutter',
    description: 'Gritty Group B boxer tone with loud "stututu" compressor surge & anti-lag gunshots.',
    idleRpm: 850,
    maxRpm: 7200,
    icon: '💨',
    accentColor: 'from-red-600 to-rose-400',
    glowColor: '#f43f5e',
    carModelExample: 'Subaru Impreza WRX STI / Audi Quattro S1',
    cylinderCount: 'B4',
    hasTurbo: true,
    hasBov: true,
    hasPops: true,
    bovType: 'flutter_stututu',
  },
  {
    id: 'rotary_13b',
    name: 'Rotary 13B Brap',
    category: 'Rotary',
    tagline: 'Twin-Rotor Brap Idle',
    description: 'Aggressive port idle "brap-brap-brap" with high-pitched 10,000 RPM triangular buzz.',
    idleRpm: 950,
    maxRpm: 9500,
    icon: '🔺',
    accentColor: 'from-purple-500 to-pink-500',
    glowColor: '#d946ef',
    carModelExample: 'Mazda RX-7 FD3S Bridgeport',
    cylinderCount: '2-Rotor',
    hasTurbo: true,
    hasBov: true,
    hasPops: true,
    bovType: 'pssh',
  },
  {
    id: 'scifi',
    name: 'Sci-Fi Cyber',
    category: 'EV / Future',
    tagline: 'Ionic Thruster Hyperdrive',
    description: 'Futuristic electric hypercar pulse-width modulated thruster with warp-speed pitch sweeps.',
    idleRpm: 600,
    maxRpm: 9000,
    icon: '⚡',
    accentColor: 'from-cyan-500 to-indigo-500',
    glowColor: '#06b6d4',
    carModelExample: 'Cyberpunk 2077 Quadra / Podracer',
    cylinderCount: 'Plasma',
    hasTurbo: false,
    hasBov: false,
    hasPops: false,
  },
  {
    id: 'formula_e',
    name: 'Formula E Racer',
    category: 'EV / Future',
    tagline: 'Dual Inverter Motor Whine',
    description: 'High-voltage electric motor inverter tone that screams with speed and regenerative braking.',
    idleRpm: 500,
    maxRpm: 12000,
    icon: '🔋',
    accentColor: 'from-teal-400 to-blue-600',
    glowColor: '#14b8a6',
    carModelExample: 'Gen3 Formula E Single-Seater',
    cylinderCount: 'Dual AC',
    hasTurbo: false,
    hasBov: false,
    hasPops: false,
  },
  {
    id: 'mute',
    name: 'Mute Engine',
    category: 'Special',
    tagline: 'Stealth Mode',
    description: 'Temporarily pause engine audio synthesis.',
    idleRpm: 800,
    maxRpm: 7000,
    icon: '🔇',
    accentColor: 'from-neutral-600 to-neutral-700',
    glowColor: '#525252',
    carModelExample: 'Silent EV Mode',
    cylinderCount: 'None',
    hasTurbo: false,
    hasBov: false,
    hasPops: false,
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'cockpit' | 'auto' | 'apk' | 'code'>('cockpit');
  const [selectedProfile, setSelectedProfile] = useState<SoundProfileId>('v8');
  const [throttle, setThrottle] = useState<number>(0);
  const [brake, setBrake] = useState<number>(0);
  const [gear, setGear] = useState<number | string>(1);
  const [transmissionMode, setTransmissionMode] = useState<TransmissionMode>('AUTO');
  const [isAudioStarted, setIsAudioStarted] = useState<boolean>(false);
  const [showGuide, setShowGuide] = useState<boolean>(false);

  // FX triggers
  const [popBangActive, setPopBangActive] = useState<boolean>(false);
  const [bovActive, setBovActive] = useState<boolean>(false);
  const [bovType, setBovType] = useState<'pssh' | 'stututu'>('pssh');

  // Native Android Auto Telemetry (Zero OBD2)
  const [carTelemetry, setCarTelemetry] = useState<NativeCarTelemetry>({
    vehicleSpeedKmh: 0,
    wheelSpeedMps: 0,
    longitudinalAccelG: 0,
    calculatedThrottle: 0,
    engineRpm: 800,
    currentGear: 1,
    boostPsi: 0,
    carModelName: 'Connected Vehicle (Android Auto)',
    headUnitConnected: true,
    connectionType: 'USB Cable',
    connectionMode: 'android_auto_native',
    statusMessage: 'Android Auto CarHardwareManager Active (No OBD2 Needed)',
  });

  // Sound Tuning Equalizer
  const [tuningParams, setTuningParams] = useState<SoundTuningParams>({
    masterVolume: 0.8,
    bassBoost: 1.25,
    popsAggressiveness: 'track',
    turboWhistleVolume: 0.75,
    bovVolume: 0.9,
  });

  const audioEngineRef = useRef<WebAudioEngine | null>(null);
  const nativeCarEngineRef = useRef<NativeAndroidAutoEngine | null>(null);

  // Initialize Web Audio Engine and Native Android Auto Engine
  useEffect(() => {
    const audio = new WebAudioEngine();
    audioEngineRef.current = audio;

    audio.onPopBangTriggered = () => {
      setPopBangActive(true);
      setTimeout(() => setPopBangActive(false), 380);
    };

    audio.onBovTriggered = (type) => {
      setBovType(type);
      setBovActive(true);
      setTimeout(() => setBovActive(false), 550);
    };

    const carEngine = new NativeAndroidAutoEngine();
    nativeCarEngineRef.current = carEngine;

    carEngine.onTelemetryUpdated = (tel) => {
      setCarTelemetry(tel);

      // Directly update Web Audio synthesizer from car telemetry!
      if (audioEngineRef.current && isAudioStarted) {
        audioEngineRef.current.updateTelemetry(tel.engineRpm, tel.calculatedThrottle);
      }
    };

    return () => {
      audio.destroy();
      carEngine.destroy();
    };
  }, [isAudioStarted]);

  // Sync profile changes to Web Audio
  useEffect(() => {
    if (audioEngineRef.current && isAudioStarted) {
      audioEngineRef.current.setProfile(selectedProfile);
    }
  }, [selectedProfile, isAudioStarted]);

  // Sync tuning parameters
  useEffect(() => {
    if (audioEngineRef.current) {
      audioEngineRef.current.setTuningParams(tuningParams);
    }
  }, [tuningParams]);

  // Feed throttle & brake into Native Car Engine
  useEffect(() => {
    if (nativeCarEngineRef.current) {
      nativeCarEngineRef.current.setVirtualPedals(throttle, brake);
    }
  }, [throttle, brake]);

  // Automatic Gear Shifting logic
  useEffect(() => {
    if (transmissionMode === 'AUTO') {
      const currentG = typeof gear === 'number' ? gear : 1;
      const rpm = carTelemetry.engineRpm;
      const profile = SOUND_PROFILES.find((p) => p.id === selectedProfile) || SOUND_PROFILES[0];

      if (rpm >= profile.maxRpm - 500 && currentG < 7) {
        setGear(currentG + 1);
        audioEngineRef.current?.playUpshiftPop();
      } else if (rpm <= profile.idleRpm + 600 && currentG > 1 && brake > 15) {
        setGear(currentG - 1);
        audioEngineRef.current?.playDownshiftBlip();
      }
    }
  }, [carTelemetry.engineRpm, gear, transmissionMode, brake, selectedProfile]);

  // Audio start trigger
  const handleStartAudio = () => {
    if (audioEngineRef.current) {
      audioEngineRef.current.init();
      audioEngineRef.current.setProfile(selectedProfile);
      audioEngineRef.current.setTuningParams(tuningParams);
      setIsAudioStarted(true);
    }
  };

  const handleProfileSelect = (id: SoundProfileId) => {
    setSelectedProfile(id);
    if (!isAudioStarted) {
      handleStartAudio();
    }
  };

  // Manual Paddle Upshift
  const handleUpshift = () => {
    const currentG = typeof gear === 'number' ? gear : 1;
    if (currentG < 7) {
      setGear(currentG + 1);
      audioEngineRef.current?.playUpshiftPop();
    }
  };

  // Manual Paddle Downshift
  const handleDownshift = () => {
    const currentG = typeof gear === 'number' ? gear : 1;
    if (currentG > 1) {
      setGear(currentG - 1);
      audioEngineRef.current?.playDownshiftBlip();
    }
  };

  // Quick Rev Blip
  const handleQuickBlip = () => {
    setThrottle(100);
    setTimeout(() => {
      setThrottle(0);
      audioEngineRef.current?.triggerOverrunEffect();
    }, 180);
  };

  const activeProfileData = SOUND_PROFILES.find((p) => p.id === selectedProfile) || SOUND_PROFILES[0];

  return (
    <div className="min-h-screen bg-[#07080b] text-neutral-100 flex flex-col font-sans antialiased selection:bg-blue-600 selection:text-white relative">
      {/* Top Main Navigation Bar */}
      <header className="sticky top-0 z-40 bg-neutral-950/90 backdrop-blur-md border-b border-neutral-800/80 px-4 md:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
        {/* Brand Logo & Status */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-blue-600 p-0.5 shadow-lg shadow-emerald-500/20">
            <div className="w-full h-full bg-neutral-950 rounded-[14px] flex items-center justify-center">
              <Zap className="w-5 h-5 text-emerald-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-lg tracking-wider text-white">AUTOTHROTTLE</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-950 text-emerald-300 border border-emerald-800 flex items-center gap-1">
                <Usb className="w-3 h-3 text-emerald-400" /> NATIVE ANDROID AUTO (NO OBD2)
              </span>
            </div>
            <p className="text-[11px] text-neutral-400">
              Direct Car Speed &amp; On-Screen Clickable Throttle Audio Synthesizer
            </p>
          </div>
        </div>

        {/* View Tabs */}
        <div className="flex items-center p-1 bg-neutral-900 rounded-2xl border border-neutral-800 shadow-inner">
          <button
            type="button"
            onClick={() => setActiveTab('cockpit')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'cockpit'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
            }`}
          >
            <Gauge className="w-4 h-4" />
            <span>Car Cockpit</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('auto')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'auto'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
            }`}
          >
            <Car className="w-4 h-4" />
            <span>Android Auto Dash</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('apk')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition ${
              activeTab === 'apk'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-black shadow-lg shadow-emerald-500/30'
                : 'text-emerald-400 hover:text-white hover:bg-neutral-800/60'
            }`}
          >
            <Download className="w-4 h-4" />
            <span>Download Release APK</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('code')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'code'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
            }`}
          >
            <FileCode className="w-4 h-4" />
            <span>Source Code</span>
          </button>
        </div>

        {/* Audio Toggle & Quick Settings */}
        <div className="flex items-center gap-3">
          {!isAudioStarted ? (
            <button
              type="button"
              onClick={handleStartAudio}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-black shadow-lg shadow-emerald-500/20 hover:scale-105 transition cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Turn On Audio</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-1.5">
              <button
                type="button"
                onClick={() => setSelectedProfile(selectedProfile === 'mute' ? 'v8' : 'mute')}
                className="text-neutral-400 hover:text-white transition cursor-pointer"
                title={selectedProfile === 'mute' ? 'Unmute' : 'Mute'}
              >
                {selectedProfile === 'mute' ? (
                  <VolumeX className="w-4 h-4 text-red-400" />
                ) : (
                  <Volume2 className="w-4 h-4 text-emerald-400" />
                )}
              </button>
              <span className="text-[11px] font-mono text-emerald-400 font-bold uppercase">
                {selectedProfile === 'mute' ? 'MUTED' : 'LIVE'}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowGuide(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-xs font-semibold text-neutral-300 transition cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-blue-400" />
            <span className="hidden sm:inline">Guide</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-6 max-w-7xl w-full mx-auto flex flex-col">
        {/* Tab 1: Car Cockpit & Sound Lab */}
        {activeTab === 'cockpit' && (
          <div className="space-y-6">
            {!isAudioStarted && (
              <div className="bg-gradient-to-r from-emerald-950/60 via-neutral-900 to-blue-950/60 border border-emerald-500/30 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Clickable On-Screen Throttle Ready</h3>
                    <p className="text-xs text-neutral-300">
                      <strong>Zero OBD2 adapter required!</strong> Click &quot;Turn On Audio&quot; to synthesize realistic V8, V10, 2JZ, Flat-6 GT3, or Rotary exhaust tones directly by clicking the screen or driving!
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleStartAudio}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition shadow-[0_0_20px_rgba(16,185,129,0.5)] flex items-center gap-2 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  Turn On Audio
                </button>
              </div>
            )}

            {/* Supercar Cockpit Dual Cluster */}
            <CockpitCluster
              rpm={carTelemetry.engineRpm}
              speedKmh={carTelemetry.vehicleSpeedKmh}
              gear={gear}
              transmissionMode={transmissionMode}
              throttle={carTelemetry.calculatedThrottle}
              brake={brake}
              boostPsi={carTelemetry.boostPsi}
              gForce={carTelemetry.longitudinalAccelG}
              activeProfile={activeProfileData}
              popBangActive={popBangActive}
              bovActive={bovActive}
              bovType={bovType}
              analyser={audioEngineRef.current ? audioEngineRef.current.analyser : null}
            />

            {/* Grid: Transmission Pedals + Native Car Telemetry Card */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Transmission Console & Pedals (7 cols) */}
              <div className="lg:col-span-7 flex flex-col justify-between">
                <TransmissionConsole
                  throttle={throttle}
                  brake={brake}
                  onThrottleChange={(v) => setThrottle(v)}
                  onBrakeChange={(v) => setBrake(v)}
                  gear={gear}
                  transmissionMode={transmissionMode}
                  onToggleMode={() =>
                    setTransmissionMode(transmissionMode === 'AUTO' ? 'MANUAL' : 'AUTO')
                  }
                  onUpshift={handleUpshift}
                  onDownshift={handleDownshift}
                  onQuickBlip={handleQuickBlip}
                />
              </div>

              {/* Native Android Auto Car Telemetry Card (5 cols) */}
              <div className="lg:col-span-5 bg-neutral-950 p-5 rounded-2xl border border-neutral-800 flex flex-col justify-between">
                <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
                  <div className="flex items-center gap-2">
                    <Usb className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-bold text-white uppercase">NATIVE CAR TELEMETRY</span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 font-bold">
                    ZERO HARDWARE
                  </span>
                </div>

                <div className="space-y-2.5 my-3 text-xs font-mono">
                  <div className="flex justify-between p-2.5 bg-neutral-900 rounded-lg">
                    <span className="text-neutral-400">Connection Link:</span>
                    <span className="text-emerald-400 font-bold">Android Auto USB / Wireless</span>
                  </div>
                  <div className="flex justify-between p-2.5 bg-neutral-900 rounded-lg">
                    <span className="text-neutral-400">Car Road Speed (ABS Sensors):</span>
                    <span className="text-cyan-400 font-bold">{carTelemetry.vehicleSpeedKmh} KM/H</span>
                  </div>
                  <div className="flex justify-between p-2.5 bg-neutral-900 rounded-lg">
                    <span className="text-neutral-400">Chassis Longitudinal G:</span>
                    <span className="text-amber-400 font-bold">
                      {carTelemetry.longitudinalAccelG >= 0 ? `+${carTelemetry.longitudinalAccelG.toFixed(2)}` : carTelemetry.longitudinalAccelG.toFixed(2)} G
                    </span>
                  </div>
                  <div className="flex justify-between p-2.5 bg-neutral-900 rounded-lg">
                    <span className="text-neutral-400">Computed Throttle Load:</span>
                    <span className="text-emerald-400 font-bold">{carTelemetry.calculatedThrottle}%</span>
                  </div>
                  <div className="flex justify-between p-2.5 bg-neutral-900 rounded-lg">
                    <span className="text-neutral-400">Engine Output RPM:</span>
                    <span className="text-white font-bold">{carTelemetry.engineRpm} RPM</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('apk')}
                  className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-black text-xs font-black rounded-xl transition text-center shadow flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Download AutoThrottle v1.0.0 Release APK &rarr;
                </button>
              </div>
            </div>

            {/* Audio Synthesis Equalizer Panel */}
            <AudioTuningPanel
              params={tuningParams}
              onChange={(updated) => setTuningParams({ ...tuningParams, ...updated })}
            />

            {/* Multiple Car Sound Profiles Grid */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-neutral-300 uppercase tracking-wider flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-500" />
                  Select From 9 Engine Sound Profiles
                </h3>
                <span className="text-xs text-neutral-500 font-mono">
                  Synthesized in real-time from vehicle road speed &amp; on-screen throttle
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {SOUND_PROFILES.filter((p) => p.id !== 'mute').map((profile) => {
                  const isSelected = profile.id === selectedProfile;
                  return (
                    <div
                      key={profile.id}
                      onClick={() => handleProfileSelect(profile.id)}
                      className={`relative p-5 rounded-2xl border transition-all duration-150 cursor-pointer flex flex-col justify-between overflow-hidden group ${
                        isSelected
                          ? 'bg-neutral-900 border-emerald-500 shadow-[0_0_25px_rgba(16,185,129,0.25)] scale-[1.01]'
                          : 'bg-neutral-950/80 border-neutral-800 hover:border-neutral-700 hover:bg-neutral-900/60'
                      }`}
                    >
                      <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${profile.accentColor}`} />

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-2xl">{profile.icon}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              isSelected
                                ? 'bg-emerald-600 text-white'
                                : 'bg-neutral-800 text-neutral-400'
                            }`}
                          >
                            {isSelected ? 'ACTIVE' : 'SELECT'}
                          </span>
                        </div>

                        <div className="flex items-baseline gap-2">
                          <h4 className="text-base font-bold text-white">{profile.name}</h4>
                          <span className="text-[10px] text-blue-400 font-mono">{profile.cylinderCount}</span>
                        </div>
                        <div className="text-xs font-medium text-neutral-400 mb-1">
                          {profile.tagline}
                        </div>
                        <p className="text-xs text-neutral-400 leading-relaxed mb-3">
                          {profile.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-neutral-800/60 flex items-center justify-between text-[11px] font-mono text-neutral-500">
                        <span>{profile.carModelExample}</span>
                        <span className="text-amber-400 font-bold">{profile.maxRpm} RPM</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Android Auto Head Unit Display */}
        {activeTab === 'auto' && (
          <div className="space-y-4 flex flex-col items-center justify-center">
            <AndroidAutoDisplay
              rpm={carTelemetry.engineRpm}
              throttle={carTelemetry.calculatedThrottle}
              speedKmh={carTelemetry.vehicleSpeedKmh}
              gear={gear}
              currentProfile={selectedProfile}
              allProfiles={SOUND_PROFILES}
              onSelectProfile={handleProfileSelect}
              isSimulator={true}
              onToggleSimulator={() => {}}
              isConnected={true}
              statusMessage="Android Auto (Touchscreen Rev Active)"
              onScreenRevBlip={handleQuickBlip}
              onScreenThrottleHold={(isHolding) => setThrottle(isHolding ? 100 : 0)}
              onScreenUpshift={handleUpshift}
              onScreenDownshift={handleDownshift}
            />
          </div>
        )}

        {/* Tab 3: APK & Android Auto Deployment Center */}
        {activeTab === 'apk' && <ApkDeploymentCenter />}

        {/* Tab 4: Android Studio Project Code Inspector */}
        {activeTab === 'code' && (
          <div className="flex-1 flex flex-col">
            <ProjectCodeViewer />
          </div>
        )}
      </main>

      {/* Floating On-Screen Quick Rev Button (Visible across all tabs!) */}
      <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2">
        <button
          type="button"
          onMouseDown={() => setThrottle(100)}
          onMouseUp={() => setThrottle(0)}
          onMouseLeave={() => setThrottle(0)}
          onTouchStart={() => setThrottle(100)}
          onTouchEnd={() => setThrottle(0)}
          className="w-16 h-16 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 active:scale-90 text-black font-black flex flex-col items-center justify-center shadow-[0_0_25px_rgba(16,185,129,0.6)] cursor-pointer select-none transition border-2 border-white/40"
          title="Click and Hold to Rev Engine anywhere on screen!"
        >
          <Flame className="w-5 h-5 fill-black" />
          <span className="text-[9px] font-black uppercase tracking-tighter">REV</span>
        </button>
      </div>

      {/* Setup Guide Modal */}
      <SetupGuideModal isOpen={showGuide} onClose={() => setShowGuide(false)} />

      {/* Footer */}
      <footer className="border-t border-neutral-800/80 bg-neutral-950 px-6 py-3 text-center text-xs text-neutral-500 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>AutoThrottle v1.0.0 • On-Screen Clickable Throttle &amp; Native Android Auto</span>
        </div>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setActiveTab('apk')}
            className="hover:text-white text-emerald-400 font-black transition cursor-pointer"
          >
            Download Release APK v1.0.0
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() => setActiveTab('code')}
            className="hover:text-neutral-300 transition cursor-pointer"
          >
            Source Code
          </button>
        </div>
      </footer>
    </div>
  );
}
