import React, { useState, useEffect } from 'react';
import { X, Save, Clock, Calendar, MapPin, BookOpen, AlertCircle } from 'lucide-react';

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const SLOT_TYPES = [
  'Theory Lecture',
  'Practical Lab',
  'Problem Solving Tutorial',
  'Hands-on Lab',
  'Workshop / Seminar',
  'Doubt Clearing / Remedial',
];

export const TimetableSlotModal = ({
  isOpen,
  onClose,
  slot,
  availableClasses = [],
  onSave,
}) => {
  const [form, setForm] = useState({
    day: 'Monday',
    startTime: '09:00',
    endTime: '10:00',
    classId: '',
    courseCode: '',
    subject: '',
    room: '',
    type: 'Theory Lecture',
  });

  const [error, setError] = useState('');

  useEffect(() => {
    if (slot) {
      setForm({
        day: slot.day || 'Monday',
        startTime: slot.startTime || '09:00',
        endTime: slot.endTime || '10:00',
        classId: slot.classId || (availableClasses[0]?.id || ''),
        courseCode: slot.courseCode || '',
        subject: slot.subject || '',
        room: slot.room || '',
        type: slot.type || 'Theory Lecture',
      });
      setError('');
    } else {
      const defaultClass = availableClasses[0];
      setForm({
        day: 'Monday',
        startTime: '09:00',
        endTime: '10:00',
        classId: defaultClass?.id || '',
        courseCode: defaultClass?.courseCode || '',
        subject: defaultClass?.courseName || '',
        room: defaultClass?.room || '',
        type: 'Theory Lecture',
      });
      setError('');
    }
  }, [slot, availableClasses, isOpen]);

  if (!isOpen) return null;

  const handleClassChange = (selectedId) => {
    const selected = availableClasses.find((c) => c.id === selectedId);
    setForm((prev) => ({
      ...prev,
      classId: selectedId,
      courseCode: selected?.courseCode || '',
      subject: selected?.courseName || prev.subject,
      room: selected?.room || prev.room,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!form.subject.trim() || !form.room.trim() || !form.startTime || !form.endTime) {
      setError('Please fill in all required slot fields.');
      return;
    }

    if (form.startTime >= form.endTime) {
      setError('End time must be later than start time.');
      return;
    }

    const matchedClass = availableClasses.find((c) => c.id === form.classId);

    onSave({
      id: slot?.id || `slot_${Date.now()}`,
      ...form,
      courseCode: form.courseCode || matchedClass?.courseCode || 'COURSE',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg max-h-[92vh] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-slate-800">
          <div>
            <h3 className="text-base font-bold text-white">
              {slot ? 'Edit Timetable Schedule Slot' : 'Add New Timetable Slot'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Configure class schedule timing, lecture hall, and subject
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto text-xs">
          {error && (
            <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-800/80 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Day of Week *</label>
              <select
                value={form.day}
                onChange={(e) => setForm({ ...form, day: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-indigo-500 cursor-pointer"
              >
                {DAYS_OF_WEEK.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Assigned Class / Course *</label>
              <select
                value={form.classId}
                onChange={(e) => handleClassChange(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-indigo-500 cursor-pointer"
              >
                {availableClasses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.courseCode} - {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-1">Subject / Course Title *</label>
            <input
              type="text"
              placeholder="e.g. Data Structures & Algorithms"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              required
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Room / Location *</label>
              <input
                type="text"
                placeholder="e.g. Lab Block 204 or Hall 102"
                value={form.room}
                onChange={(e) => setForm({ ...form, room: e.target.value })}
                required
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Session Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-indigo-500 cursor-pointer"
              >
                {SLOT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Start Time (24h) *</label>
              <input
                type="time"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                required
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">End Time (24h) *</label>
              <input
                type="time"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                required
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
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
              {slot ? 'Update Slot' : 'Add Slot'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
