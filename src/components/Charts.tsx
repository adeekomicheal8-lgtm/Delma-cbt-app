import React, { useState } from 'react';

interface ProgressPoint {
  label: string;
  score: number;
  subject: string;
}

export const ProgressLineChart: React.FC<{ data: ProgressPoint[] }> = ({ data }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="h-52 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
        Complete an exam to visualize your score trend.
      </div>
    );
  }

  const width = 620;
  const height = 220;
  const padL = 38;
  const padR = 20;
  const padT = 20;
  const padB = 34;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const points = data.map((d, idx) => {
    const x = data.length === 1 ? padL + innerW / 2 : padL + (idx / (data.length - 1)) * innerW;
    const y = padT + innerH - (Math.max(0, Math.min(100, d.score)) / 100) * innerH;
    return { ...d, x, y };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padT + innerH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padT + innerH).toFixed(1)} Z`
      : '';

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-52 overflow-visible" role="img" aria-label="Exam score progress chart">
        <defs>
          <linearGradient id="aceScoreArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {[0, 25, 50, 75, 100].map((tick) => {
          const y = padT + innerH - (tick / 100) * innerH;
          return (
            <g key={tick}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                className="stroke-slate-200 dark:stroke-slate-800"
                strokeDasharray="3 3"
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-400 dark:fill-slate-500 text-[11px] font-mono tabular-nums"
              >
                {tick}%
              </text>
            </g>
          );
        })}

        {areaPath && <path d={areaPath} fill="url(#aceScoreArea)" />}

        {points.length > 1 && (
          <path
            d={linePath}
            fill="none"
            className="stroke-blue-600 dark:stroke-blue-400"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {points.map((p, idx) => (
          <g
            key={idx}
            className="cursor-pointer"
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            <circle cx={p.x} cy={p.y} r="14" fill="transparent" />
            <circle
              cx={p.x}
              cy={p.y}
              r={hoveredIdx === idx ? 6 : 4.5}
              className="fill-white dark:fill-[#111C33] stroke-blue-600 dark:stroke-blue-400 transition-all"
              strokeWidth="2.5"
            />
            <text
              x={p.x}
              y={height - 10}
              textAnchor="middle"
              className="fill-slate-500 dark:fill-slate-400 text-[11px]"
            >
              {p.label}
            </text>
          </g>
        ))}
      </svg>

      {hoveredIdx !== null && points[hoveredIdx] && (
        <div
          className="pointer-events-none absolute top-2 right-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1729] px-3 py-1.5 shadow-sm text-xs"
        >
          <div className="font-semibold text-slate-900 dark:text-white">{points[hoveredIdx].subject}</div>
          <div className="font-mono tabular-nums text-blue-700 dark:text-blue-400">
            Score: {points[hoveredIdx].score}%
          </div>
        </div>
      )}
    </div>
  );
};

export const CircularScoreChart: React.FC<{ percentage: number; grade: string }> = ({ percentage, grade }) => {
  const size = 176;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percentage));
  const dashOffset = circumference - (clamped / 100) * circumference;

  const ringColor =
    clamped >= 75
      ? 'stroke-emerald-600 dark:stroke-emerald-400'
      : clamped >= 50
      ? 'stroke-blue-600 dark:stroke-blue-400'
      : 'stroke-amber-600 dark:stroke-amber-400';

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90" role="img" aria-label={`Score ${clamped}%`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-slate-200 dark:stroke-slate-800"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          className={`${ringColor} transition-all duration-700 ease-out`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white">
          {clamped}%
        </span>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">
          Grade {grade}
        </span>
      </div>
    </div>
  );
};

interface BarItem {
  label: string;
  value: number;
  max: number;
  colorClass: string;
}

export const PerformanceBarChart: React.FC<{ items: BarItem[] }> = ({ items }) => {
  return (
    <div className="space-y-3.5 w-full">
      {items.map((item) => {
        const pct = item.max > 0 ? Math.round((item.value / item.max) * 100) : 0;
        return (
          <div key={item.label} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300 truncate pr-3">{item.label}</span>
              <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400 shrink-0">
                {item.value}/{item.max} ({pct}%)
              </span>
            </div>
            <div className="h-2.5 w-full rounded-md bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-md transition-all duration-500 ${item.colorClass}`}
                style={{ width: `${Math.max(pct, item.value > 0 ? 4 : 0)}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
