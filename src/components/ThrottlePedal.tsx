import React, { useRef, useState, useEffect } from 'react';
import { Gauge, Sparkles } from 'lucide-react';

interface ThrottlePedalProps {
  throttle: number;
  onThrottleChange: (value: number) => void;
  disabled?: boolean;
}

export const ThrottlePedal: React.FC<ThrottlePedalProps> = ({
  throttle,
  onThrottleChange,
  disabled = false,
}) => {
  const [isPressing, setIsPressing] = useState(false);
  const animationFrameRef = useRef<number | null>(null);

  // Keyboard shortcut: hold Space or ArrowUp to gas
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        // Prevent page scroll when using pedal
        e.preventDefault();
        setIsPressing(true);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        setIsPressing(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Smooth pedal dynamics when pressing or releasing
  useEffect(() => {
    const step = () => {
      if (isPressing) {
        // Accelerate throttle up to 100%
        onThrottleChange(Math.min(100, throttle + 6));
      } else if (throttle > 0) {
        // Snap back down to 0% with rapid mechanical spring action
        onThrottleChange(Math.max(0, throttle - 8));
      }

      if ((isPressing && throttle < 100) || (!isPressing && throttle > 0)) {
        animationFrameRef.current = requestAnimationFrame(step);
      }
    };

    animationFrameRef.current = requestAnimationFrame(step);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPressing, throttle, onThrottleChange]);

  return (
    <div className="flex flex-col items-center bg-neutral-900/80 p-5 rounded-2xl border border-neutral-800 shadow-xl backdrop-blur-md">
      <div className="w-full flex justify-between items-center mb-3">
        <div className="flex items-center gap-2 text-sm font-bold text-neutral-200">
          <Gauge className="w-4 h-4 text-emerald-400" />
          <span>VIRTUAL THROTTLE PEDAL</span>
        </div>
        <span className="text-xs font-mono px-2 py-0.5 bg-neutral-800 text-emerald-400 rounded-md border border-neutral-700">
          {Math.round(throttle)}% PRESSED
        </span>
      </div>

      {/* Interactive 3D Pedal Graphic */}
      <div className="relative my-2 w-full flex flex-col items-center">
        <button
          type="button"
          disabled={disabled}
          onMouseDown={() => setIsPressing(true)}
          onMouseUp={() => setIsPressing(false)}
          onMouseLeave={() => setIsPressing(false)}
          onTouchStart={() => setIsPressing(true)}
          onTouchEnd={() => setIsPressing(false)}
          className={`relative w-36 h-48 rounded-2xl transition-all duration-75 transform cursor-pointer focus:outline-none select-none flex flex-col items-center justify-between p-3 border-2 ${
            isPressing || throttle > 10
              ? 'scale-95 shadow-[0_4px_15px_rgba(16,185,129,0.3)] border-emerald-500'
              : 'scale-100 shadow-[0_12px_24px_rgba(0,0,0,0.6)] border-neutral-700'
          }`}
          style={{
            background: 'linear-gradient(180deg, #2a2e39 0%, #17191e 50%, #0d0e12 100%)',
            transform: `perspective(400px) rotateX(${15 + (throttle / 100) * 25}deg)`,
            transformOrigin: 'bottom center',
          }}
        >
          {/* Metal Ribs / Grip Grooves */}
          <div className="w-full flex flex-col gap-2 items-center pt-2">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="w-4/5 h-2 rounded-full bg-gradient-to-r from-neutral-600 via-neutral-300 to-neutral-600 shadow-inner"
              />
            ))}
          </div>

          <div className="text-center">
            <span className="text-[11px] font-black tracking-widest text-neutral-400 uppercase">
              {isPressing ? 'ACCELERATING' : 'HOLD TO REV'}
            </span>
            <div className="text-[9px] text-neutral-500 font-mono mt-0.5">
              OR PRESS SPACEBAR
            </div>
          </div>

          {/* Pedal pivot hinge */}
          <div className="w-12 h-3 bg-neutral-800 rounded-t-md border-t border-neutral-600" />
        </button>

        {/* Quick Blip Button */}
        <div className="w-full flex gap-2 mt-4">
          <button
            type="button"
            onClick={() => {
              onThrottleChange(100);
              setTimeout(() => onThrottleChange(0), 180);
            }}
            className="flex-1 py-2 px-3 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white rounded-xl text-xs font-bold border border-neutral-700 transition flex items-center justify-center gap-1.5 shadow"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Quick Rev Blip (Pop!)
          </button>
        </div>
      </div>

      {/* Manual Slider Fallback */}
      <div className="w-full mt-3">
        <div className="flex justify-between text-[11px] text-neutral-400 mb-1">
          <span>Fine Slider Control</span>
          <span>{Math.round(throttle)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={throttle}
          onChange={(e) => onThrottleChange(Number(e.target.value))}
          className="w-full accent-emerald-500 cursor-pointer h-2 bg-neutral-800 rounded-lg"
        />
      </div>
    </div>
  );
};
