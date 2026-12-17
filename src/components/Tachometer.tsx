import React from 'react';
import { Flame, Wind } from 'lucide-react';

interface TachometerProps {
  rpm: number;
  throttle: number;
  maxRpm?: number;
  redlineRpm?: number;
  boostPsi?: number;
  isTurbo?: boolean;
  popBangActive?: boolean;
  bovActive?: boolean;
}

export const Tachometer: React.FC<TachometerProps> = ({
  rpm,
  throttle,
  maxRpm = 8000,
  redlineRpm = 6500,
  boostPsi = 0,
  isTurbo = false,
  popBangActive = false,
  bovActive = false,
}) => {
  // Gauge geometry: 240 degrees sweep from 150 to 390
  const startAngle = 140;
  const sweepAngle = 260;
  const radius = 120;
  const center = 150;

  const clampedRpm = Math.max(0, Math.min(maxRpm, rpm));
  const fraction = clampedRpm / maxRpm;
  const needleAngle = startAngle + sweepAngle * fraction;

  const isRedlining = rpm >= redlineRpm;
  const isNearRedline = rpm >= redlineRpm - 700;

  // Convert polar to cartesian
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

  // Shift light calculation (5 segments)
  const shiftStage = Math.min(5, Math.max(0, Math.floor(((clampedRpm - 4500) / (redlineRpm - 4500)) * 5)));

  return (
    <div className="relative flex flex-col items-center justify-center p-4 bg-gradient-to-b from-neutral-900 via-neutral-950 to-black rounded-3xl border border-neutral-800 shadow-2xl overflow-hidden select-none">
      {/* Background ambient glow when redlining or pop/bang */}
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

      {/* Pop & Bang / Blow-Off Valve Toast Indicator */}
      <div className="absolute top-4 left-0 right-0 flex justify-center items-center gap-2 pointer-events-none z-10">
        {popBangActive && (
          <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-500 text-black font-black text-xs rounded-full shadow-lg animate-bounce uppercase tracking-wider">
            <Flame className="w-4 h-4 fill-black" /> Overrun Pop & Bang!
          </div>
        )}
        {bovActive && (
          <div className="flex items-center gap-1.5 px-3 py-1 bg-cyan-400 text-black font-black text-xs rounded-full shadow-lg animate-pulse uppercase tracking-wider">
            <Wind className="w-4 h-4" /> Blow-Off Valve: PSSHH!
          </div>
        )}
      </div>

      {/* F1 Style Shift Lights */}
      <div className="flex items-center gap-2 mb-2 z-10">
        {[0, 1, 2, 3, 4].map((index) => {
          const isActive = shiftStage > index;
          const isRed = index >= 3;
          const isAmber = index >= 1 && index < 3;
          return (
            <div
              key={index}
              className={`w-5 h-2.5 rounded-full transition-all duration-75 ${
                isActive
                  ? isRed
                    ? 'bg-red-500 shadow-[0_0_12px_#ef4444]'
                    : isAmber
                    ? 'bg-amber-400 shadow-[0_0_10px_#f59e0b]'
                    : 'bg-emerald-400 shadow-[0_0_8px_#10b981]'
                  : 'bg-neutral-800'
              }`}
            />
          );
        })}
      </div>

      {/* Gauge SVG */}
      <div className="relative w-[300px] h-[260px] flex items-center justify-center">
        <svg viewBox="0 0 300 300" className="w-full h-full">
          {/* Outer bezel */}
          <circle cx={center} cy={center} r={radius + 18} fill="none" stroke="#262626" strokeWidth="2" />
          <circle cx={center} cy={center} r={radius + 8} fill="none" stroke="#171717" strokeWidth="12" />

          {/* Background track */}
          <path
            d={describeArc(center, center, radius, startAngle, startAngle + sweepAngle)}
            fill="none"
            stroke="#262626"
            strokeWidth="10"
            strokeLinecap="round"
          />

          {/* Redline zone */}
          <path
            d={describeArc(
              center,
              center,
              radius,
              startAngle + sweepAngle * (redlineRpm / maxRpm),
              startAngle + sweepAngle
            )}
            fill="none"
            stroke="#dc2626"
            strokeWidth="12"
            strokeOpacity="0.4"
            strokeLinecap="round"
          />

          {/* Active RPM arc */}
          <path
            d={describeArc(center, center, radius, startAngle, needleAngle)}
            fill="none"
            stroke={isRedlining ? '#ef4444' : isNearRedline ? '#f59e0b' : '#3b82f6'}
            strokeWidth="10"
            strokeLinecap="round"
            className="transition-all duration-75"
            style={{
              filter: isRedlining
                ? 'drop-shadow(0 0 8px #ef4444)'
                : 'drop-shadow(0 0 6px #3b82f6)',
            }}
          />

          {/* Tick marks */}
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => {
            const tickRpm = k * 1000;
            if (tickRpm > maxRpm) return null;
            const tickAngle = startAngle + (tickRpm / maxRpm) * sweepAngle;
            const isTickRed = tickRpm >= redlineRpm;
            const pt1 = polarToCartesian(center, center, radius - 4, tickAngle);
            const pt2 = polarToCartesian(center, center, radius - 16, tickAngle);
            const textPt = polarToCartesian(center, center, radius - 28, tickAngle);

            return (
              <g key={k}>
                <line
                  x1={pt1.x}
                  y1={pt1.y}
                  x2={pt2.x}
                  y2={pt2.y}
                  stroke={isTickRed ? '#ef4444' : '#737373'}
                  strokeWidth="2.5"
                />
                <text
                  x={textPt.x}
                  y={textPt.y + 4}
                  fill={isTickRed ? '#ef4444' : '#a3a3a3'}
                  fontSize="12"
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
            const needleTip = polarToCartesian(center, center, radius - 10, needleAngle);
            const needleBaseLeft = polarToCartesian(center, center, 14, needleAngle - 90);
            const needleBaseRight = polarToCartesian(center, center, 14, needleAngle + 90);
            const needleTail = polarToCartesian(center, center, 24, needleAngle + 180);

            return (
              <g className="transition-all duration-75">
                <polygon
                  points={`${needleTip.x},${needleTip.y} ${needleBaseLeft.x},${needleBaseLeft.y} ${needleTail.x},${needleTail.y} ${needleBaseRight.x},${needleBaseRight.y}`}
                  fill={isRedlining ? '#ef4444' : '#f97316'}
                  style={{
                    filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.8))',
                  }}
                />
                <circle cx={center} cy={center} r={18} fill="#171717" stroke="#404040" strokeWidth="3" />
                <circle cx={center} cy={center} r={8} fill={isRedlining ? '#ef4444' : '#f97316'} />
              </g>
            );
          })()}
        </svg>

        {/* Digital Central Readout */}
        <div className="absolute top-[165px] flex flex-col items-center">
          <div className="flex items-baseline gap-1">
            <span className="font-mono text-3xl font-black text-white tracking-wider">
              {Math.round(rpm)}
            </span>
            <span className="text-xs font-bold text-neutral-400">RPM</span>
          </div>
          <div className="text-[10px] uppercase font-mono tracking-widest text-neutral-500">
            x1000 r/min
          </div>
        </div>
      </div>

      {/* Bottom Telemetry Bar: Throttle & Boost */}
      <div className="w-full grid grid-cols-2 gap-3 mt-1 pt-3 border-t border-neutral-800/80">
        <div className="bg-neutral-900/90 rounded-xl p-2.5 border border-neutral-800 flex flex-col">
          <div className="flex justify-between items-center text-xs text-neutral-400 mb-1">
            <span>THROTTLE (TPS)</span>
            <span className="font-mono font-bold text-emerald-400">{Math.round(throttle)}%</span>
          </div>
          <div className="w-full bg-neutral-800 rounded-full h-2 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-amber-500 transition-all duration-75"
              style={{ width: `${Math.min(100, Math.max(0, throttle))}%` }}
            />
          </div>
        </div>

        <div className="bg-neutral-900/90 rounded-xl p-2.5 border border-neutral-800 flex flex-col">
          <div className="flex justify-between items-center text-xs text-neutral-400 mb-1">
            <span>{isTurbo ? 'BOOST PRESSURE' : 'ENGINE LOAD'}</span>
            <span className="font-mono font-bold text-cyan-400">
              {isTurbo ? `${(boostPsi || 0).toFixed(1)} PSI` : `${Math.round(throttle * 0.95)}%`}
            </span>
          </div>
          <div className="w-full bg-neutral-800 rounded-full h-2 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-75"
              style={{
                width: isTurbo
                  ? `${Math.min(100, Math.max(0, ((boostPsi || 0) / 24) * 100))}%`
                  : `${Math.min(100, Math.max(0, throttle * 0.95))}%`,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
