import React, { useEffect, useRef } from 'react';
import { Flame, Wind, Gauge, Activity, Radio, Zap } from 'lucide-react';
import { SoundProfile, TransmissionMode } from '../types';

interface CockpitClusterProps {
  rpm: number;
  speedKmh: number;
  gear: number | string;
  transmissionMode: TransmissionMode;
  throttle: number;
  brake: number;
  boostPsi: number;
  gForce: number;
  activeProfile: SoundProfile;
  popBangActive: boolean;
  bovActive: boolean;
  bovType?: 'pssh' | 'stututu';
  analyser: AnalyserNode | null;
}

export const CockpitCluster: React.FC<CockpitClusterProps> = ({
  rpm,
  speedKmh,
  gear,
  transmissionMode,
  throttle,
  brake,
  boostPsi,
  gForce,
  activeProfile,
  popBangActive,
  bovActive,
  bovType = 'pssh',
  analyser,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Tachometer geometry
  const maxRpm = activeProfile.maxRpm;
  const redlineRpm = maxRpm - 1000;
  const clampedRpm = Math.max(0, Math.min(maxRpm, rpm));
  const rpmFraction = clampedRpm / maxRpm;
  const tachAngle = 140 + 260 * rpmFraction;

  // Speedometer geometry (0 - 320 km/h)
  const maxSpeed = 320;
  const clampedSpeed = Math.max(0, Math.min(maxSpeed, speedKmh));
  const speedFraction = clampedSpeed / maxSpeed;
  const speedAngle = 140 + 260 * speedFraction;

  const isRedlining = rpm >= redlineRpm;
  const shiftStage = Math.min(5, Math.max(0, Math.floor(((clampedRpm - (redlineRpm - 1800)) / 1800) * 5)));

  // Real-time Audio Waveform Visualizer on Canvas
  useEffect(() => {
    let animId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dataArray = new Uint8Array(analyser ? analyser.frequencyBinCount : 128);

    const draw = () => {
      animId = requestAnimationFrame(draw);
      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      if (analyser) {
        analyser.getByteFrequencyData(dataArray);
      } else {
        // Fallback simulation waveform based on RPM & throttle
        for (let i = 0; i < dataArray.length; i++) {
          const base = (throttle / 100) * 160;
          dataArray[i] = Math.min(255, base + Math.sin(i * 0.2 + Date.now() * 0.01) * 30);
        }
      }

      // Draw futuristic frequency bars
      const barWidth = (width / 32) - 2;
      for (let i = 0; i < 32; i++) {
        const value = dataArray[i * 2] || 0;
        const barHeight = (value / 255) * (height - 8);
        const x = i * (barWidth + 2);
        const y = height - barHeight;

        const gradient = ctx.createLinearGradient(0, height, 0, 0);
        gradient.addColorStop(0, '#1d4ed8');
        gradient.addColorStop(0.7, '#38bdf8');
        gradient.addColorStop(1, '#f59e0b');

        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, barWidth, barHeight);
      }
    };

    draw();
    return () => cancelAnimationFrame(animId);
  }, [analyser, throttle]);

  // Convert polar coordinates to Cartesian for SVG arcs
  const polarToCartesian = (cx: number, cy: number, r: number, angleInDegrees: number) => {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return {
      x: cx + r * Math.cos(angleInRadians),
      y: cy + r * Math.sin(angleInRadians),
    };
  };

  const describeArc = (x: number, y: number, r: number, startA: number, endA: number) => {
    const start = polarToCartesian(x, y, r, endA);
    const end = polarToCartesian(x, y, r, startA);
    const largeArcFlag = endA - startA <= 180 ? '0' : '1';
    return ['M', start.x, start.y, 'A', r, r, 0, largeArcFlag, 0, end.x, end.y].join(' ');
  };

  return (
    <div className="relative w-full bg-gradient-to-b from-neutral-900 via-[#0e1015] to-black rounded-3xl border-2 border-neutral-800 p-5 shadow-[0_25px_60px_rgba(0,0,0,0.85)] overflow-hidden select-none">
      {/* Background ambient flash for Pops/Bangs or BOV */}
      <div
        className={`absolute inset-0 transition-opacity duration-150 pointer-events-none ${
          popBangActive
            ? 'bg-amber-500/25 opacity-100'
            : bovActive
            ? 'bg-cyan-500/20 opacity-100'
            : isRedlining
            ? 'bg-red-600/15 opacity-100'
            : 'opacity-0'
        }`}
      />

      {/* Overrun Toast Flash */}
      <div className="absolute top-4 left-0 right-0 flex justify-center items-center gap-3 pointer-events-none z-20">
        {popBangActive && (
          <div className="flex items-center gap-1.5 px-4 py-1.5 bg-gradient-to-r from-amber-500 to-red-500 text-black font-black text-xs rounded-full shadow-lg shadow-amber-500/40 animate-bounce uppercase tracking-wider">
            <Flame className="w-4 h-4 fill-black" /> Overrun Backfire &amp; Pops!
          </div>
        )}
        {bovActive && (
          <div className="flex items-center gap-1.5 px-4 py-1.5 bg-gradient-to-r from-cyan-400 to-blue-500 text-black font-black text-xs rounded-full shadow-lg shadow-cyan-400/40 animate-pulse uppercase tracking-wider">
            <Wind className="w-4 h-4" />
            {bovType === 'stututu' ? 'Wastegate Flutter: STU-TU-TU!' : 'Blow-Off Valve: PSSSHHH!'}
          </div>
        )}
      </div>

      {/* Top Shift Lights & Active Engine Banner */}
      <div className="flex items-center justify-between pb-3 border-b border-neutral-800 text-xs text-neutral-400">
        <div className="flex items-center gap-2">
          <span className="text-xl">{activeProfile.icon}</span>
          <div>
            <span className="font-bold text-white tracking-wide">{activeProfile.name}</span>
            <span className="ml-2 text-[10px] px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
              {activeProfile.category}
            </span>
          </div>
        </div>

        {/* Shift Lights Array */}
        <div className="flex items-center gap-1.5 bg-neutral-950 px-3 py-1.5 rounded-full border border-neutral-800">
          {[0, 1, 2, 3, 4].map((i) => {
            const active = shiftStage > i;
            const isRed = i >= 3;
            const isAmber = i >= 1 && i < 3;
            return (
              <div
                key={i}
                className={`w-4 h-2.5 rounded-sm transition-all duration-75 ${
                  active
                    ? isRed
                      ? 'bg-red-500 shadow-[0_0_10px_#ef4444]'
                      : isAmber
                      ? 'bg-amber-400 shadow-[0_0_8px_#f59e0b]'
                      : 'bg-emerald-400 shadow-[0_0_8px_#10b981]'
                    : 'bg-neutral-800'
                }`}
              />
            );
          })}
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px]">
          <span className="text-neutral-500">MODE:</span>
          <span className="text-emerald-400 font-bold">{transmissionMode}</span>
        </div>
      </div>

      {/* Main Cluster Array: Speedometer (Left) - Multifunction Center Display - Tachometer (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center my-3">
        {/* Left: Speedometer Gauge (4 cols) */}
        <div className="lg:col-span-4 flex flex-col items-center">
          <div className="relative w-[220px] h-[200px] flex items-center justify-center">
            <svg viewBox="0 0 240 240" className="w-full h-full">
              {/* Outer Bezel */}
              <circle cx="120" cy="120" r="102" fill="none" stroke="#262626" strokeWidth="2" />
              <circle cx="120" cy="120" r="94" fill="none" stroke="#171717" strokeWidth="8" />

              {/* Gauge Track */}
              <path
                d={describeArc(120, 120, 84, 140, 400)}
                fill="none"
                stroke="#262626"
                strokeWidth="8"
                strokeLinecap="round"
              />

              {/* Active Speed Arc */}
              <path
                d={describeArc(120, 120, 84, 140, speedAngle)}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="8"
                strokeLinecap="round"
                style={{ filter: 'drop-shadow(0 0 6px #38bdf8)' }}
              />

              {/* Speed Ticks */}
              {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((s) => {
                const angle = 140 + (s / 320) * 260;
                const pt1 = polarToCartesian(120, 120, 80, angle);
                const pt2 = polarToCartesian(120, 120, 72, angle);
                const textPt = polarToCartesian(120, 120, 60, angle);
                return (
                  <g key={s}>
                    <line x1={pt1.x} y1={pt1.y} x2={pt2.x} y2={pt2.y} stroke="#737373" strokeWidth="2" />
                    <text
                      x={textPt.x}
                      y={textPt.y + 3}
                      fill="#a3a3a3"
                      fontSize="9"
                      fontWeight="bold"
                      textAnchor="middle"
                      fontFamily="monospace"
                    >
                      {s}
                    </text>
                  </g>
                );
              })}

              {/* Needle */}
              {(() => {
                const tip = polarToCartesian(120, 120, 76, speedAngle);
                const bLeft = polarToCartesian(120, 120, 10, speedAngle - 90);
                const bRight = polarToCartesian(120, 120, 10, speedAngle + 90);
                const tail = polarToCartesian(120, 120, 18, speedAngle + 180);
                return (
                  <g>
                    <polygon
                      points={`${tip.x},${tip.y} ${bLeft.x},${bLeft.y} ${tail.x},${tail.y} ${bRight.x},${bRight.y}`}
                      fill="#38bdf8"
                    />
                    <circle cx="120" cy="120" r="14" fill="#171717" stroke="#404040" strokeWidth="2" />
                    <circle cx="120" cy="120" r="6" fill="#38bdf8" />
                  </g>
                );
              })()}
            </svg>

            {/* Central Speed Readout */}
            <div className="absolute top-[125px] flex flex-col items-center">
              <span className="font-mono text-3xl font-black text-white">
                {Math.round(speedKmh)}
              </span>
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">
                KM / H
              </span>
            </div>
          </div>
        </div>

        {/* Center: Digital Multifunction Telemetry Display (4 cols) */}
        <div className="lg:col-span-4 bg-neutral-950/90 rounded-2xl p-4 border border-neutral-800 flex flex-col justify-between h-[210px]">
          {/* Top MFD Row: Gear & G-Force */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-12 h-12 rounded-xl bg-neutral-900 border-2 border-blue-500/50 flex items-center justify-center font-mono text-2xl font-black text-white shadow-lg">
                {gear}
              </div>
              <div>
                <span className="text-[10px] text-neutral-400 font-bold uppercase block">GEAR</span>
                <span className="text-xs text-blue-400 font-mono font-bold">
                  {transmissionMode === 'AUTO' ? '7-SPEED DUAL-CLUTCH' : 'MANUAL PADDLE'}
                </span>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] text-neutral-400 font-bold uppercase block">LATERAL G</span>
              <span className="font-mono text-base font-bold text-amber-400">
                {gForce >= 0 ? `+${gForce.toFixed(2)}` : gForce.toFixed(2)} G
              </span>
            </div>
          </div>

          {/* Center MFD: Audio Waveform Visualizer */}
          <div className="my-1">
            <div className="flex justify-between items-center text-[10px] text-neutral-400 mb-1">
              <span className="flex items-center gap-1 font-mono">
                <Activity className="w-3 h-3 text-cyan-400" />
                EXHAUST HARMONIC SPECTRUM
              </span>
              <span className="font-mono text-cyan-400">{activeProfile.cylinderCount} CYL</span>
            </div>
            <div className="h-14 w-full bg-black/60 rounded-lg p-1 border border-neutral-800/80 overflow-hidden">
              <canvas ref={canvasRef} width={260} height={48} className="w-full h-full" />
            </div>
          </div>

          {/* Bottom MFD: Boost Pressure & Telemetry Status */}
          <div className="flex items-center justify-between pt-1 border-t border-neutral-800 text-[11px]">
            <span className="text-neutral-400 font-mono">
              BOOST: <strong className="text-white">{(boostPsi || 0).toFixed(1)} PSI</strong>
            </span>
            <span className="text-neutral-400 font-mono">
              BRAKE: <strong className="text-red-400">{Math.round(brake)}%</strong>
            </span>
          </div>
        </div>

        {/* Right: Tachometer Gauge (4 cols) */}
        <div className="lg:col-span-4 flex flex-col items-center">
          <div className="relative w-[220px] h-[200px] flex items-center justify-center">
            <svg viewBox="0 0 240 240" className="w-full h-full">
              {/* Outer Bezel */}
              <circle cx="120" cy="120" r="102" fill="none" stroke="#262626" strokeWidth="2" />
              <circle cx="120" cy="120" r="94" fill="none" stroke="#171717" strokeWidth="8" />

              {/* Gauge Track */}
              <path
                d={describeArc(120, 120, 84, 140, 400)}
                fill="none"
                stroke="#262626"
                strokeWidth="8"
                strokeLinecap="round"
              />

              {/* Redline zone */}
              <path
                d={describeArc(
                  120,
                  120,
                  84,
                  140 + (redlineRpm / maxRpm) * 260,
                  400
                )}
                fill="none"
                stroke="#dc2626"
                strokeWidth="10"
                strokeOpacity="0.4"
                strokeLinecap="round"
              />

              {/* Active RPM Arc */}
              <path
                d={describeArc(120, 120, 84, 140, tachAngle)}
                fill="none"
                stroke={isRedlining ? '#ef4444' : '#f97316'}
                strokeWidth="8"
                strokeLinecap="round"
                style={{
                  filter: isRedlining ? 'drop-shadow(0 0 8px #ef4444)' : 'drop-shadow(0 0 6px #f97316)',
                }}
              />

              {/* RPM Ticks */}
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => {
                const tickRpm = k * 1000;
                if (tickRpm > maxRpm) return null;
                const angle = 140 + (tickRpm / maxRpm) * 260;
                const isRed = tickRpm >= redlineRpm;
                const pt1 = polarToCartesian(120, 120, 80, angle);
                const pt2 = polarToCartesian(120, 120, 72, angle);
                const textPt = polarToCartesian(120, 120, 60, angle);
                return (
                  <g key={k}>
                    <line x1={pt1.x} y1={pt1.y} x2={pt2.x} y2={pt2.y} stroke={isRed ? '#ef4444' : '#737373'} strokeWidth="2" />
                    <text
                      x={textPt.x}
                      y={textPt.y + 3}
                      fill={isRed ? '#ef4444' : '#a3a3a3'}
                      fontSize="9"
                      fontWeight="bold"
                      textAnchor="middle"
                      fontFamily="monospace"
                    >
                      {k}
                    </text>
                  </g>
                );
              })}

              {/* Needle */}
              {(() => {
                const tip = polarToCartesian(120, 120, 76, tachAngle);
                const bLeft = polarToCartesian(120, 120, 10, tachAngle - 90);
                const bRight = polarToCartesian(120, 120, 10, tachAngle + 90);
                const tail = polarToCartesian(120, 120, 18, tachAngle + 180);
                return (
                  <g>
                    <polygon
                      points={`${tip.x},${tip.y} ${bLeft.x},${bLeft.y} ${tail.x},${tail.y} ${bRight.x},${bRight.y}`}
                      fill={isRedlining ? '#ef4444' : '#f97316'}
                    />
                    <circle cx="120" cy="120" r="14" fill="#171717" stroke="#404040" strokeWidth="2" />
                    <circle cx="120" cy="120" r="6" fill={isRedlining ? '#ef4444' : '#f97316'} />
                  </g>
                );
              })()}
            </svg>

            {/* Central RPM Readout */}
            <div className="absolute top-[125px] flex flex-col items-center">
              <span className="font-mono text-3xl font-black text-white">
                {Math.round(rpm)}
              </span>
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">
                RPM (x1000)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Throttle & Brake Pressure Ribbons */}
      <div className="grid grid-cols-2 gap-4 pt-3 border-t border-neutral-800">
        <div className="bg-neutral-950 p-2.5 rounded-xl border border-neutral-800">
          <div className="flex justify-between text-xs text-neutral-400 mb-1 font-mono">
            <span>GAS PEDAL (THROTTLE)</span>
            <span className="text-emerald-400 font-bold">{Math.round(throttle)}%</span>
          </div>
          <div className="w-full bg-neutral-800 rounded-full h-2 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-amber-500 transition-all duration-75"
              style={{ width: `${Math.min(100, Math.max(0, throttle))}%` }}
            />
          </div>
        </div>

        <div className="bg-neutral-950 p-2.5 rounded-xl border border-neutral-800">
          <div className="flex justify-between text-xs text-neutral-400 mb-1 font-mono">
            <span>BRAKE PEDAL</span>
            <span className="text-red-400 font-bold">{Math.round(brake)}%</span>
          </div>
          <div className="w-full bg-neutral-800 rounded-full h-2 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-red-600 to-red-400 transition-all duration-75"
              style={{ width: `${Math.min(100, Math.max(0, brake))}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
