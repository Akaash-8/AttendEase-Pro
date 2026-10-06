import React from 'react';
import { AlertTriangle, TrendingDown } from 'lucide-react';

export const AnalyticsView = ({ students }) => {
  const defaulters = students.filter((s) => {
    const rate = (s.attendedClasses / s.totalClasses) * 100;
    return rate < 75;
  });

  return (
    <div className="space-y-6">
      <div className="bg-rose-950/20 border border-rose-900/40 rounded-xl p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-rose-500/10 flex items-center justify-center text-rose-400">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-rose-300">Attendance Defaulter Warning</h3>
          <p className="text-xs text-rose-400/80">
            {defaulters.length} student(s) currently sit below the required 75% institutional attendance cutoff.
          </p>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl p-4">
        <h4 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
          <TrendingDown className="w-4 h-4 text-rose-400" /> Defaulter Breakdown
        </h4>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-800/80 text-slate-400 font-semibold border-b border-slate-700/60 uppercase">
              <tr>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Attended / Total</th>
                <th className="py-3 px-4">Percentage</th>
                <th className="py-3 px-4">Classes Needed for 75%</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {defaulters.map((s) => {
                const pct = ((s.attendedClasses / s.totalClasses) * 100).toFixed(1);
                const needed = Math.max(0, 3 * s.totalClasses - 4 * s.attendedClasses);

                return (
                  <tr key={s.id} className="hover:bg-slate-800/30">
                    <td className="py-3 px-4 font-medium text-white">
                      {s.name} <span className="text-slate-400 font-normal">({s.rollNo})</span>
                    </td>
                    <td className="py-3 px-4">
                      {s.attendedClasses} / {s.totalClasses}
                    </td>
                    <td className="py-3 px-4 font-bold text-rose-400">{pct}%</td>
                    <td className="py-3 px-4 text-amber-400">
                      Attend next <strong>{needed}</strong> class{needed > 1 ? 'es' : ''} consecutively
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
