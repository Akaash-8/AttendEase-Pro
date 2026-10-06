import React, { useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, CheckCircle2, AlertTriangle, BookOpen, Clock } from 'lucide-react';

export const MonthlyReviewHeatmap = ({
  currentMonthName = 'October 2026',
  onPrevMonth,
  onNextMonth,
  monthStats = {
    totalLectures: 22,
    avgTurnout: 86.4,
    peakDay: { date: 'Oct 14', rate: 95.8, topic: 'Binary Search Trees & AVL Balancing' },
    lowestDay: { date: 'Oct 02', rate: 68.2, topic: 'Recursion Depth & Stack Overflows' },
    holidaysCount: 2,
  },
  days = [],
}) => {
  const [selectedDay, setSelectedDay] = useState(null);

  // Intensity color generator
  const getTileColor = (day) => {
    if (!day) return 'bg-transparent border-transparent';
    if (day.isWeekend) return 'bg-slate-900/40 border-slate-800/40 text-slate-600';
    if (day.isHoliday) return 'bg-rose-950/40 border-rose-800/50 text-rose-300 font-bold';
    if (day.rate === undefined || day.rate === null) return 'bg-slate-800/40 border-slate-700/40 text-slate-500';

    if (day.rate >= 90) return 'bg-emerald-600/40 border-emerald-500/60 text-emerald-300 hover:bg-emerald-600/60';
    if (day.rate >= 75) return 'bg-indigo-600/40 border-indigo-500/60 text-indigo-200 hover:bg-indigo-600/60';
    if (day.rate >= 60) return 'bg-amber-600/40 border-amber-500/60 text-amber-300 hover:bg-amber-600/60';
    return 'bg-rose-600/40 border-rose-500/60 text-rose-300 hover:bg-rose-600/60';
  };

  const dayHeaders = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className="glass-card rounded-2xl p-5 sm:p-6 space-y-5 border border-white/10">
      {/* Month Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-700/60 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-400" />
            <h3 className="text-base font-bold text-white tracking-tight font-heading">
              Monthly Academic Attendance Review
            </h3>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-mono">
              {currentMonthName}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Day-by-day lecture attendance matrix, turnout intensity, and curriculum review
          </p>
        </div>

        {/* Legend Pills */}
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="flex items-center gap-1.5 text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800/50">
            <span className="w-2 h-2 rounded-full bg-emerald-400" /> &gt;= 90% High
          </span>
          <span className="flex items-center gap-1.5 text-indigo-300 bg-indigo-950/40 px-2 py-0.5 rounded border border-indigo-800/50">
            <span className="w-2 h-2 rounded-full bg-indigo-400" /> 75-89% Safe
          </span>
          <span className="flex items-center gap-1.5 text-amber-300 bg-amber-950/40 px-2 py-0.5 rounded border border-amber-800/50">
            <span className="w-2 h-2 rounded-full bg-amber-400" /> &lt; 75% Risk
          </span>
          <span className="flex items-center gap-1.5 text-rose-300 bg-rose-950/40 px-2 py-0.5 rounded border border-rose-800/50">
            🏖️ Holiday
          </span>
        </div>
      </div>

      {/* Monthly Summary KPI Highlights */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-slate-800/40 border border-slate-700/60 rounded-xl p-3">
          <div className="text-[11px] text-slate-400 font-medium">Lectures Conducted</div>
          <div className="text-xl font-extrabold text-white font-mono mt-1">
            {monthStats.totalLectures} <span className="text-xs text-slate-400 font-normal">sessions</span>
          </div>
        </div>

        <div className="bg-slate-800/40 border border-slate-700/60 rounded-xl p-3">
          <div className="text-[11px] text-slate-400 font-medium">Monthly Turnout Rate</div>
          <div className="text-xl font-extrabold text-indigo-400 font-mono mt-1">
            {monthStats.avgTurnout}%
          </div>
        </div>

        <div className="bg-slate-800/40 border border-slate-700/60 rounded-xl p-3">
          <div className="text-[11px] text-slate-400 font-medium">Peak Turnout Session</div>
          <div className="text-xl font-extrabold text-emerald-400 font-mono mt-1">
            {monthStats.peakDay.rate}% <span className="text-xs text-slate-400 font-normal">({monthStats.peakDay.date})</span>
          </div>
        </div>

        <div className="bg-slate-800/40 border border-slate-700/60 rounded-xl p-3">
          <div className="text-[11px] text-slate-400 font-medium">Lowest Attendance</div>
          <div className="text-xl font-extrabold text-rose-400 font-mono mt-1">
            {monthStats.lowestDay.rate}% <span className="text-xs text-slate-400 font-normal">({monthStats.lowestDay.date})</span>
          </div>
        </div>
      </div>

      {/* Calendar Grid Matrix */}
      <div>
        <div className="grid grid-cols-7 gap-2 mb-2 text-center text-xs font-semibold text-slate-400">
          {dayHeaders.map((d) => (
            <div key={d} className="py-1">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {days.map((day, idx) => {
            if (!day) {
              return <div key={`empty_${idx}`} className="h-16 rounded-xl bg-transparent" />;
            }

            const isSelected = selectedDay?.date === day.date;

            return (
              <div
                key={day.date}
                onClick={() => setSelectedDay(day)}
                className={`h-16 p-2 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${getTileColor(
                  day
                )} ${isSelected ? 'ring-2 ring-indigo-400 scale-102 shadow-lg shadow-indigo-500/20' : ''}`}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold font-mono">{day.dayNum}</span>
                  {day.isHoliday && <span title={day.holidayTitle || 'Declared Holiday'}>🏖️</span>}
                </div>

                <div className="text-right font-mono">
                  {day.rate !== undefined && day.rate !== null ? (
                    <span className="text-xs font-bold leading-none">{day.rate}%</span>
                  ) : day.isWeekend ? (
                    <span className="text-[10px] text-slate-600">Off</span>
                  ) : (
                    <span className="text-[10px] text-slate-500">—</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Day Inspector Drawer */}
      {selectedDay && (
        <div className="p-4 rounded-xl bg-slate-800/70 border border-indigo-500/40 space-y-2 transition-all">
          <div className="flex items-center justify-between border-b border-slate-700/60 pb-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white font-mono">{selectedDay.date}</span>
              {selectedDay.isHoliday ? (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                  Declared Holiday: {selectedDay.holidayTitle || 'Off Day'}
                </span>
              ) : selectedDay.rate !== undefined ? (
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                  selectedDay.rate >= 75
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                }`}>
                  {selectedDay.rate}% Attendance Turnout
                </span>
              ) : null}
            </div>

            <button
              onClick={() => setSelectedDay(null)}
              className="text-xs text-slate-400 hover:text-white"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
            <div className="flex items-center gap-2 text-slate-300">
              <BookOpen className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>
                <strong>Topic Covered:</strong>{' '}
                {selectedDay.topic || 'Regular curriculum exercises & revision'}
              </span>
            </div>

            <div className="flex items-center gap-2 text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                <strong>Student Attendance:</strong>{' '}
                {selectedDay.presentCount !== undefined
                  ? `${selectedDay.presentCount} Present / ${selectedDay.absentCount || 0} Absent`
                  : 'Classes suspended (institutional off day)'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
