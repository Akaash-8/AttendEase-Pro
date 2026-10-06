import React, { useState, useEffect } from 'react';
import { X, Save, UserCheck, AlertCircle, Percent } from 'lucide-react';

export const EditStudentModal = ({
  isOpen,
  onClose,
  student,
  className = '',
  onSave,
}) => {
  const [form, setForm] = useState({
    rollNo: '',
    name: '',
    email: '',
    guardianName: '',
    guardianEmail: '',
    attendedClasses: 0,
    totalClasses: 30,
  });

  const [error, setError] = useState('');

  useEffect(() => {
    if (student) {
      setForm({
        rollNo: student.rollNo || '',
        name: student.name || '',
        email: student.email || '',
        guardianName: student.guardianName || '',
        guardianEmail: student.guardianEmail || '',
        attendedClasses: Number(student.attendedClasses) || 0,
        totalClasses: Number(student.totalClasses) || 30,
      });
      setError('');
    }
  }, [student]);

  if (!isOpen || !student) return null;

  const total = Number(form.totalClasses) || 0;
  const attended = Number(form.attendedClasses) || 0;
  const percentage = total > 0 ? ((attended / total) * 100).toFixed(1) : '0';
  const isDefaulter = Number(percentage) < 75;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim() || !form.rollNo.trim() || !form.email.trim()) {
      setError('Please fill in Roll No, Full Name, and Student Email.');
      return;
    }

    if (attended > total) {
      setError('Attended classes cannot exceed total classes.');
      return;
    }

    onSave({
      ...student,
      ...form,
      attendedClasses: attended,
      totalClasses: total,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl max-h-[92vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white">Edit Student Details</h3>
              <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                {student.rollNo}
              </span>
            </div>
            {className && (
              <p className="text-xs text-slate-400 mt-0.5">
                Class: <span className="text-slate-200 font-medium">{className}</span>
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto text-xs">
          {error && (
            <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-800/80 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Roll Number *</label>
              <input
                type="text"
                value={form.rollNo}
                onChange={(e) => setForm({ ...form, rollNo: e.target.value })}
                required
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Full Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-1">Student Email *</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Guardian Name</label>
              <input
                type="text"
                value={form.guardianName}
                onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Guardian Email</label>
              <input
                type="email"
                value={form.guardianEmail}
                onChange={(e) => setForm({ ...form, guardianEmail: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Aggregate Attendance Stats */}
          <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-3.5 space-y-3">
            <h4 className="font-semibold text-slate-300 flex items-center gap-1.5">
              <Percent className="w-4 h-4 text-indigo-400" /> Aggregate Academic Attendance Record
            </h4>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 text-[11px] mb-1">Attended Classes</label>
                <input
                  type="number"
                  min="0"
                  value={form.attendedClasses}
                  onChange={(e) => setForm({ ...form, attendedClasses: Math.max(0, parseInt(e.target.value) || 0) })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-[11px] mb-1">Total Classes Held</label>
                <input
                  type="number"
                  min="1"
                  value={form.totalClasses}
                  onChange={(e) => setForm({ ...form, totalClasses: Math.max(1, parseInt(e.target.value) || 1) })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-slate-700/40 text-[11px]">
              <span className="text-slate-400">Calculated Percentage:</span>
              <div className="flex items-center gap-2">
                <span className={`font-bold text-sm ${isDefaulter ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {percentage}%
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                    isDefaulter
                      ? 'bg-rose-950/40 text-rose-400 border-rose-800'
                      : 'bg-emerald-950/40 text-emerald-400 border-emerald-800'
                  }`}
                >
                  {isDefaulter ? 'Defaulter (< 75%)' : 'Eligible (≥ 75%)'}
                </span>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium flex items-center gap-1.5 shadow-md shadow-indigo-600/30 transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
