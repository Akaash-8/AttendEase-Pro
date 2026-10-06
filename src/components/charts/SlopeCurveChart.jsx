import React, { useState } from 'react';
import { TrendingUp, TrendingDown, Target, Info } from 'lucide-react';

export const SlopeCurveChart = ({
  data = [],
  threshold = 75,
  height = 260,
  title = 'Semester Attendance Trajectory & Slope Curve',
  subtitle = 'Progression of class attendance rate over successive academic weeks',
}) => {
  const [activePoint, setActivePoint] = useState(null);

  if (!data || data.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-6 text-center text-slate-500 text-xs">
        No progression data available yet for this semester.
      </div>
    );
  }

  const width = 800;
  const paddingX = 55;
  const paddingTop = 30;
  const paddingBottom = 45;
  const chartWidth = width - paddingX * 2;
  const chartHeight = height - paddingTop - paddingBottom;

  const minRate = 50;
  const maxRate = 100;

  // Convert data points to SVG coordinates
  const points = data.map((d, i) => {
    const x = paddingX + (i / Math.max(1, data.length - 1)) * chartWidth;
    const y = paddingTop + (1 - (d.rate - minRate) / (maxRate - minRate)) * chartHeight;
    return { ...d, x, y, index: i };
  });

  // Calculate Threshold line Y
  const thresholdY = paddingTop + (1 - (threshold - minRate) / (maxRate - minRate)) * chartHeight;

  // Generate cubic bezier curve path through points
  const generateBezierPath = (pts) => {
    if (pts.length === 0) return '';
    if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;

    let path = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      path += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
    }
    return path;
  };

  const curvePath = generateBezierPath(points);
  const areaPath = points.length > 1
    ? `${curvePath} L ${points[points.length - 1].x} ${height - paddingBottom} L ${points[0].x} ${height - paddingBottom} Z`
    : '';

  // Calculate current slope trend (comparing last 2 points)
  const lastPoint = points[points.length - 1];
  const prevPoint = points[Math.max(0, points.length - 2)];
  const slopeDelta = lastPoint && prevPoint ? (lastPoint.rate - prevPoint.rate).toFixed(1) : 0;
  const isSlopePositive = Number(slopeDelta) >= 0;

  return (
    <div className="glass-card rounded-2xl p-5 sm:p-6 space-y-4 relative overflow-hidden border border-white/10">
      {/* Chart Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-white tracking-tight font-heading">{title}</h3>
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
              isSlopePositive
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
            }`}>
              {isSlopePositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {isSlopePositive ? `+${slopeDelta}%` : `${slopeDelta}%`} Slope Trajectory
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-400 shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 shadow-sm shadow-indigo-500/50" />
            <span className="text-slate-300 font-medium">Recorded Turnout</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-0.5 bg-amber-400 border-b border-dashed border-amber-400" />
            <span className="text-amber-300 font-medium">{threshold}% Required Cutoff</span>
          </div>
        </div>
      </div>

      {/* SVG Canvas */}
      <div className="relative w-full overflow-hidden select-none">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible"
        >
          <defs>
            {/* Area Fill Gradient */}
            <linearGradient id="curveGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#818cf8" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#4338ca" stopOpacity="0.0" />
            </linearGradient>

            {/* Glowing line filter */}
            <filter id="glowFilter" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#6366f1" floodOpacity="0.6" />
            </filter>
          </defs>

          {/* Horizontal Grid lines */}
          {[60, 70, 80, 90, 100].map((rate) => {
            const y = paddingTop + (1 - (rate - minRate) / (maxRate - minRate)) * chartHeight;
            return (
              <g key={rate}>
                <line
                  x1={paddingX}
                  y1={y}
                  x2={width - paddingX}
                  y2={y}
                  stroke="rgba(255, 255, 255, 0.06)"
                  strokeDasharray={rate === 100 ? '0' : '4 4'}
                  strokeWidth="1"
                />
                <text
                  x={paddingX - 10}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-slate-500 text-[10px] font-mono font-medium"
                >
                  {rate}%
                </text>
              </g>
            );
          })}

          {/* Institutional Cutoff Threshold Reference Line */}
          <g>
            <line
              x1={paddingX}
              y1={thresholdY}
              x2={width - paddingX}
              y2={thresholdY}
              stroke="#fbbf24"
              strokeDasharray="6 4"
              strokeWidth="1.5"
              opacity="0.85"
            />
            <rect
              x={width - paddingX - 95}
              y={thresholdY - 10}
              width="90"
              height="18"
              rx="4"
              fill="#1e1b4b"
              stroke="#fbbf24"
              strokeWidth="0.8"
            />
            <text
              x={width - paddingX - 50}
              y={thresholdY + 3}
              textAnchor="middle"
              className="fill-amber-300 text-[9px] font-bold tracking-wider uppercase font-mono"
            >
              {threshold}% Min Cutoff
            </text>
          </g>

          {/* Area Fill */}
          {areaPath && (
            <path
              d={areaPath}
              fill="url(#curveGradient)"
            />
          )}

          {/* Main Slope Curve Path */}
          {curvePath && (
            <path
              d={curvePath}
              fill="none"
              stroke="#818cf8"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#glowFilter)"
            />
          )}

          {/* Data Points / Inflection Markers */}
          {points.map((pt) => {
            const isHovered = activePoint?.index === pt.index;
            const isBelowThreshold = pt.rate < threshold;

            return (
              <g
                key={pt.index}
                className="cursor-pointer"
                onMouseEnter={() => setActivePoint(pt)}
                onMouseLeave={() => setActivePoint(null)}
              >
                {/* Invisible larger hover hit area */}
                <circle cx={pt.x} cy={pt.y} r="18" fill="transparent" />

                {/* Outer Pulse ring on active */}
                {isHovered && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="10"
                    fill="none"
                    stroke={isBelowThreshold ? '#f43f5e' : '#6366f1'}
                    strokeWidth="2"
                    className="animate-ping opacity-75"
                  />
                )}

                {/* Outer Circle */}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 7 : 4.5}
                  fill={isBelowThreshold ? '#e11d48' : '#4f46e5'}
                  stroke="#ffffff"
                  strokeWidth="2"
                  className="transition-all duration-200"
                />

                {/* X Axis Week Label */}
                <text
                  x={pt.x}
                  y={height - paddingBottom + 18}
                  textAnchor="middle"
                  className={`text-[10px] font-mono transition-colors ${
                    isHovered ? 'fill-indigo-300 font-bold' : 'fill-slate-400'
                  }`}
                >
                  {pt.label}
                </text>
                <text
                  x={pt.x}
                  y={height - paddingBottom + 30}
                  textAnchor="middle"
                  className="fill-slate-600 text-[8px] font-mono"
                >
                  {pt.date}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Floating Glass Tooltip */}
        {activePoint && (
          <div
            className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-full z-20 transition-all duration-150"
            style={{
              left: `${(activePoint.x / width) * 100}%`,
              top: `${(activePoint.y / height) * 100 - 8}%`,
            }}
          >
            <div className="glass-card rounded-xl p-3 border border-indigo-500/40 shadow-2xl backdrop-blur-xl min-w-[170px] space-y-1">
              <div className="flex items-center justify-between gap-2 border-b border-slate-700/60 pb-1">
                <span className="text-[11px] font-bold text-white">{activePoint.label}</span>
                <span className="text-[10px] text-slate-400 font-mono">{activePoint.date}</span>
              </div>
              <div className="flex items-baseline justify-between pt-0.5">
                <span className="text-[11px] text-slate-300">Class Turnout:</span>
                <span className={`text-sm font-extrabold ${
                  activePoint.rate >= threshold ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  {activePoint.rate}%
                </span>
              </div>
              {activePoint.topic && (
                <div className="text-[10px] text-indigo-300 bg-indigo-950/40 rounded px-1.5 py-0.5 border border-indigo-800/40 truncate max-w-[190px]">
                  Topic: {activePoint.topic}
                </div>
              )}
              {activePoint.classesHeld && (
                <div className="text-[9px] text-slate-400">
                  {activePoint.classesHeld} lectures delivered this week
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
