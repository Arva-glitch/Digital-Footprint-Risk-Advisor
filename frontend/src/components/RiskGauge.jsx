import { useEffect, useState } from 'react';
import { levelColor } from '../services/risk';

// Animated circular progress gauge for the 0-100 risk score.
export default function RiskGauge({ score, level, size = 220 }) {
  const [shown, setShown] = useState(0);
  const stroke = 16;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const color = levelColor(score);

  useEffect(() => {
    let frame;
    const start = performance.now();
    const duration = 1200;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(Math.round(eased * score));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [score]);

  return (
    <div className="relative mx-auto" style={{ width: size, height: size }}>
      <div className="absolute inset-6 rounded-full blur-2xl" style={{ background: `${color}33` }} />
      <svg width={size} height={size} className="relative -rotate-90">
        <defs>
          <linearGradient id="gaugeGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor={color} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,.07)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke="url(#gaugeGrad)" strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c - (shown / 100) * c}
          style={{ filter: `drop-shadow(0 0 8px ${color}aa)` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-display text-5xl font-bold text-white">{shown}</span>
        <span className="text-xs text-slate-400">out of 100</span>
        {level && (
          <span className="mt-2 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: `${color}22`, color }}>
            {level}
          </span>
        )}
      </div>
    </div>
  );
}
