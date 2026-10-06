import React, { useState } from 'react';
import {
  Calendar,
  Sparkles,
  PlusCircle,
  Trash2,
  AlertCircle,
  CheckCircle2,
  CalendarDays,
  Clock,
  ArrowRight,
} from 'lucide-react';

const HOLIDAY_TYPES = [
  'National Holiday',
  'Festival Holiday',
  'Academic Non-Instructional Day',
  'Institutional Event',
  'Emergency / Weather Closure',
  'Semester Recess / Vacation',
];

export const HolidaysManagerView = ({
  holidays = [],
  onAddHoliday,
  onDeleteHoliday,
  onSelectDateForAttendance,
}) => {
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    title: '',
    type: 'National Holiday',
    description: '',
  });

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const todayStr = new Date().toISOString().split('T')[0];

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!form.date || !form.title.trim()) {
      setError('Please provide both a date and a holiday title.');
      return;
    }

    if (holidays.some((h) => h.date === form.date)) {
      setError(`A holiday is already scheduled on ${form.date}. Please remove or change the existing one first.`);
      return;
    }

    onAddHoliday({
      id: `hol_${Date.now()}`,
      ...form,
    });

    setSuccessMsg(`Holiday "${form.title}" successfully added for ${form.date}!`);
    setForm({
      date: new Date().toISOString().split('T')[0],
      title: '',
      type: 'National Holiday',
      description: '',
    });

    setTimeout(() => setSuccessMsg(''), 4000);
  };

  // Sort holidays by date
  const sortedHolidays = [...holidays].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-indigo-400" />
              Academic Holiday & Non-Instructional Calendar
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
              {holidays.length} Declared Holidays
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Configure institutional holidays, festival vacations, and emergency closures to suspend daily roll calls
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Declare New Holiday Form */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <h4 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
              <PlusCircle className="w-4 h-4 text-indigo-400" />
              Declare a New Holiday
            </h4>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-950/40 border border-rose-800/80 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {successMsg && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-950/40 border border-emerald-800/80 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Select Date *</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  required
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-indigo-500 cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Holiday Title / Occasion *</label>
                <input
                  type="text"
                  placeholder="e.g. Diwali Festival Break or Heavy Rain Closure"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Holiday Category</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-indigo-500 cursor-pointer"
                >
                  {HOLIDAY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Notice / Remarks (Optional)</label>
                <textarea
                  rows={3}
                  placeholder="e.g. As per university notification #2026/41. Regular classes will resume on Monday."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md shadow-indigo-600/30 transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Declare Holiday
              </button>
            </form>
          </div>

          {/* Quick Notice Info */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 text-xs space-y-2 text-slate-400">
            <h5 className="font-semibold text-slate-200">How Holidays Affect Attendance:</h5>
            <p className="text-[11px] leading-relaxed">
              When a date is marked as an official holiday, the daily roll call table will automatically display a Holiday Notice banner, preventing accidental absentee markups or alerts.
            </p>
          </div>
        </div>

        {/* Right Column: List of Configured Holidays */}
        <div className="lg:col-span-7">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-400" />
                Scheduled Institutional Holidays ({sortedHolidays.length})
              </h4>
            </div>

            <div className="space-y-3">
              {sortedHolidays.length === 0 ? (
                <div className="py-12 text-center text-slate-500 text-xs">
                  No holidays declared yet. Use the form on the left to add upcoming holidays.
                </div>
              ) : (
                sortedHolidays.map((holiday) => {
                  const isToday = holiday.date === todayStr;
                  const isPast = holiday.date < todayStr;

                  const dateObj = new Date(holiday.date + 'T00:00:00');
                  const formattedDate = dateObj.toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  });

                  return (
                    <div
                      key={holiday.id}
                      className={`p-4 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isToday
                          ? 'bg-rose-950/20 border-rose-800/80 ring-1 ring-rose-500/30'
                          : isPast
                          ? 'bg-slate-800/30 border-slate-800/80 opacity-80'
                          : 'bg-slate-800/60 border-slate-700/60 hover:border-slate-600'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-white text-xs sm:text-sm">
                            {holiday.title}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-500/10 text-rose-300 border border-rose-500/20">
                            {holiday.type}
                          </span>
                          {isToday && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                              Today
                            </span>
                          )}
                          {isPast && (
                            <span className="text-[10px] text-slate-500">Past</span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 text-xs text-indigo-400 font-mono font-medium">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{formattedDate}</span>
                          <span className="text-slate-500 font-sans">({holiday.date})</span>
                        </div>

                        {holiday.description && (
                          <p className="text-[11px] text-slate-400 mt-1 max-w-md">
                            {holiday.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                        <button
                          onClick={() => onSelectDateForAttendance(holiday.date)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 flex items-center gap-1 transition-colors"
                          title="View Attendance page on this holiday date"
                        >
                          <span>Open Attendance</span>
                          <ArrowRight className="w-3 h-3 text-indigo-400" />
                        </button>

                        <button
                          onClick={() => onDeleteHoliday(holiday.id)}
                          className="p-1.5 text-rose-400 hover:bg-rose-950/40 rounded-lg transition-colors border border-transparent hover:border-rose-900/40"
                          title="Delete / cancel holiday"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
