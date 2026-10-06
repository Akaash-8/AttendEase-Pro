import React, { useState } from 'react';

export const DonutChart = ({
  data = [],
  title = 'Attendance Breakdown',
  subtitle = 'Status distribution for current class',
  centerLabel = 'Average',
  centerValue = '85%',
  size = 220,
}) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const total = data.reduce((acc, cur) => acc + (cur.value || 0), 0);

  const strokeWidth = 26;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  let accumulatedPercent = 0;

  const slices = data.map((item, index) => {
    const percent = total > 0 ? (item.value / total) * 100 : 0;
    const strokeDasharray = `${(percent / 100) * circumference} ${circumference}`;
    const strokeDashoffset = -((accumulatedPercent / 100) * circumference);
    accumulatedPercent += percent;

    return {
      ...item,
      percent: percent.toFixed(1),
      strokeDasharray,
      strokeDashoffset,
      index,
    };
  });

  const activeSlice = hoveredIndex !== null ? slices[hoveredIndex] : null;

  return (
    <div className="glass-card rounded-2xl p-5 sm:p-6 space-y-4 border border-white/10 flex flex-col justify-between">
      {/* Header */}
      <div>
        <h3 className="text-base font-bold text-white tracking-tight font-heading">{title}</h3>
        {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
      </div>

      {/* Donut and Legend Flex */}
      <div className="flex flex-col sm:flex-row items-center justify-around gap-6 py-2">
        {/* SVG Donut */}
        <div className="relative shrink-0" style={{ width: size, height: size }}>
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="transform -rotate-90"
          >
            {/* Background ring */}
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="transparent"
              stroke="rgba(255, 255, 255, 0.05)"
              strokeWidth={strokeWidth}
            />

            {/* Slices */}
            {slices.map((slice) => {
              const isHovered = hoveredIndex === slice.index;
              return (
                <circle
                  key={slice.label}
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="transparent"
                  stroke={slice.color}
                  strokeWidth={isHovered ? strokeWidth + 6 : strokeWidth}
                  strokeDasharray={slice.strokeDasharray}
                  strokeDashoffset={slice.strokeDashoffset}
                  strokeLinecap="round"
                  className="transition-all duration-300 cursor-pointer"
                  style={{
                    filter: isHovered ? `drop-shadow(0 0 8px ${slice.color})` : 'none',
                    opacity: hoveredIndex !== null && !isHovered ? 0.45 : 1,
                  }}
                  onMouseEnter={() => setHoveredIndex(slice.index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                />
              );
            })}
          </svg>

          {/* Central Metric Badge */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center p-2">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono">
              {activeSlice ? activeSlice.label : centerLabel}
            </span>
            <span className="text-2xl font-extrabold text-white tracking-tight font-heading mt-0.5">
              {activeSlice ? `${activeSlice.percent}%` : centerValue}
            </span>
            <span className="text-[10px] text-slate-400 font-medium">
              {activeSlice ? `${activeSlice.value} students` : `${total} total recorded`}
            </span>
          </div>
        </div>

        {/* Legend Cards */}
        <div className="flex-1 w-full space-y-2">
          {slices.map((slice) => {
            const isHovered = hoveredIndex === slice.index;
            return (
              <div
                key={slice.label}
                onMouseEnter={() => setHoveredIndex(slice.index)}
                onMouseLeave={() => setHoveredIndex(null)}
                className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between text-xs ${
                  isHovered
                    ? 'bg-slate-800/90 border-indigo-500/50 shadow-md'
                    : 'bg-slate-800/40 border-slate-700/50 hover:bg-slate-800/70'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-3 h-3 rounded-full shrink-0 shadow-sm"
                    style={{ backgroundColor: slice.color }}
                  />
                  <span className="font-semibold text-slate-200 truncate">{slice.label}</span>
                </div>
                <div className="flex items-center gap-3 shrink-0 font-mono">
                  <span className="text-slate-400 text-[11px]">{slice.value} std</span>
                  <span className="font-bold text-white text-xs w-12 text-right">
                    {slice.percent}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
