import React, { useState } from 'react';
import { BarChart3, Users, Award } from 'lucide-react';

export const BarGraphChart = ({
  data = [],
  title = 'Cohort Distribution by Attendance Tier',
  subtitle = 'Number of students grouped into academic attendance performance bands',
  unit = 'students',
}) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  if (!data || data.length === 0) return null;

  const maxValue = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="glass-card rounded-2xl p-5 sm:p-6 space-y-4 border border-white/10 flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-white tracking-tight font-heading flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-indigo-400" />
            {title}
          </h3>
          {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
        </div>
      </div>

      {/* Vertical Bars Chart */}
      <div className="pt-4 pb-2">
        <div className="grid grid-cols-5 gap-2 sm:gap-4 items-end h-44 border-b border-slate-700/60 pb-3">
          {data.map((item, index) => {
            const isHovered = hoveredIndex === index;
            const barHeightPct = Math.max(10, (item.value / maxValue) * 100);

            return (
              <div
                key={item.label}
                className="flex flex-col items-center h-full justify-end group cursor-pointer"
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                {/* Value Pill above bar */}
                <div
                  className={`mb-2 text-xs font-bold font-mono transition-all duration-200 ${
                    isHovered ? 'scale-110 text-white font-extrabold' : 'text-slate-300'
                  }`}
                >
                  {item.value} {unit}
                </div>

                {/* Animated Rounded Bar */}
                <div className="w-full max-w-[48px] bg-slate-800/80 rounded-xl overflow-hidden p-1 flex items-end h-full">
                  <div
                    className={`w-full rounded-lg transition-all duration-500 shadow-md ${
                      item.colorGradient || 'bg-gradient-to-t from-indigo-600 to-violet-500'
                    } ${isHovered ? 'brightness-125 scale-y-102' : ''}`}
                    style={{ height: `${barHeightPct}%` }}
                  />
                </div>

                {/* Bar Bottom Label */}
                <div className="mt-2 text-center">
                  <div
                    className={`text-[11px] font-bold font-mono transition-colors ${
                      isHovered ? 'text-indigo-300' : 'text-slate-300'
                    }`}
                  >
                    {item.label}
                  </div>
                  <div className="text-[10px] text-slate-500 hidden sm:block truncate max-w-[70px]">
                    {item.sublabel || ''}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Dynamic Detail Card when bar is hovered */}
        <div className="min-h-[38px] mt-3 flex items-center justify-between p-2.5 rounded-xl bg-slate-800/40 border border-slate-700/60 text-xs">
          {hoveredIndex !== null ? (
            <>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-400" />
                <span className="font-semibold text-slate-200">
                  {data[hoveredIndex].label} Tier: {data[hoveredIndex].sublabel || ''}
                </span>
              </div>
              <div className="font-mono text-indigo-300 font-bold">
                {data[hoveredIndex].value} {unit} ({data[hoveredIndex].description || ''})
              </div>
            </>
          ) : (
            <div className="text-slate-500 text-xs text-center w-full">
              Hover over any cohort bar to inspect student breakdown & details
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
