import React from 'react';
import { CheckCircle2, XCircle, Clock, Percent, Users, TrendingUp } from 'lucide-react';

export const StatsOverview = ({ students, records }) => {
  const counts = Object.values(records).reduce(
    (acc, curr) => {
      acc[curr.status] = (acc[curr.status] || 0) + 1;
      return acc;
    },
    { present: 0, absent: 0, late: 0, excused: 0 }
  );

  const total = students.length;
  const attendanceRate = total > 0 ? (((counts.present + counts.late) / total) * 100).toFixed(0) : '0';

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
      {/* Present Card */}
      <div className="glass-card glass-card-hover rounded-2xl p-4 sm:p-5 flex items-center justify-between relative overflow-hidden group">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Present in Class
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-white font-heading tracking-tight">{counts.present}</span>
            <span className="text-xs text-slate-400 font-mono">/ {total}</span>
          </div>
          <p className="text-[10px] text-slate-400">
            {total > 0 ? ((counts.present / total) * 100).toFixed(0) : 0}% seated on time
          </p>
        </div>
        <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform shadow-lg shadow-emerald-500/10">
          <CheckCircle2 className="w-5 h-5" />
        </div>
      </div>

      {/* Absent Card */}
      <div className="glass-card glass-card-hover rounded-2xl p-4 sm:p-5 flex items-center justify-between relative overflow-hidden group">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400" /> Flagged Absent
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-rose-400 font-heading tracking-tight">{counts.absent}</span>
            <span className="text-xs text-slate-400 font-mono">absentees</span>
          </div>
          <p className="text-[10px] text-slate-400">
            {counts.absent > 0 ? 'Pending email alerts' : 'Full attendance today'}
          </p>
        </div>
        <div className="w-11 h-11 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 group-hover:scale-110 transition-transform shadow-lg shadow-rose-500/10">
          <XCircle className="w-5 h-5" />
        </div>
      </div>

      {/* Late / Excused Card */}
      <div className="glass-card glass-card-hover rounded-2xl p-4 sm:p-5 flex items-center justify-between relative overflow-hidden group">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" /> Late / Excused
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-amber-300 font-heading tracking-tight">{counts.late + counts.excused}</span>
            <span className="text-xs text-slate-400 font-mono">students</span>
          </div>
          <p className="text-[10px] text-slate-400">
            {counts.late} Late • {counts.excused} Excused
          </p>
        </div>
        <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform shadow-lg shadow-amber-500/10">
          <Clock className="w-5 h-5" />
        </div>
      </div>

      {/* Daily Attendance Rate Card */}
      <div className="glass-card glass-card-hover rounded-2xl p-4 sm:p-5 flex items-center justify-between relative overflow-hidden group">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" /> Daily Session Rate
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-indigo-300 font-heading tracking-tight">{attendanceRate}%</span>
            <span className="text-xs font-semibold text-emerald-400 flex items-center gap-0.5">
              <TrendingUp className="w-3.5 h-3.5" /> Optimal
            </span>
          </div>
          <p className="text-[10px] text-slate-400">
            {Number(attendanceRate) >= 75 ? 'Above 75% cutoff threshold' : 'Below cutoff threshold'}
          </p>
        </div>
        <div className="w-11 h-11 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform shadow-lg shadow-indigo-500/10">
          <Percent className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
};
