import React, { useState, useEffect } from 'react';
import {
  X,
  Save,
  User,
  Mail,
  Phone,
  Calendar,
  Heart,
  MapPin,
  AlertCircle,
  Percent,
  Users,
} from 'lucide-react';
import { PhotoUploadControl } from './PhotoUploadControl';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
const GENDERS = ['Male', 'Female', 'Non-Binary', 'Other', 'Prefer not to say'];
const GUARDIAN_RELATIONS = ['Father', 'Mother', 'Guardian', 'Grandparent', 'Sibling', 'Other'];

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
    phone: '',
    dob: '',
    gender: 'Male',
    bloodGroup: 'O+',
    address: '',
    guardianName: '',
    guardianRelation: 'Parent / Guardian',
    guardianEmail: '',
    guardianPhone: '',
    photoUrl: '',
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
        phone: student.phone || '',
        dob: student.dob || '',
        gender: student.gender || 'Male',
        bloodGroup: student.bloodGroup || 'O+',
        address: student.address || '',
        guardianName: student.guardianName || '',
        guardianRelation: student.guardianRelation || 'Parent / Guardian',
        guardianEmail: student.guardianEmail || '',
        guardianPhone: student.guardianPhone || '',
        photoUrl: student.photoUrl || '',
        attendedClasses: Number(student.attendedClasses) || 0,
        totalClasses: Number(student.totalClasses) || 30,
      });
      setError('');
    }
  }, [student, isOpen]);

  if (!isOpen || !student) return null;

  const total = Number(form.totalClasses) || 0;
  const attended = Number(form.attendedClasses) || 0;
  const percentage = total > 0 ? ((attended / total) * 100).toFixed(1) : '0';
  const isDefaulter = Number(percentage) < 75;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim() || !form.rollNo.trim() || !form.email.trim()) {
      setError('Please fill in Roll Number, Full Name, and Student Email.');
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
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white">Student Profile & Personal Details</h3>
              <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 font-mono">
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto text-xs">
          {error && (
            <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-800/80 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Profile Photo Uploader */}
          <PhotoUploadControl
            name={form.name}
            photoUrl={form.photoUrl}
            onChangePhoto={(newPhoto) => setForm({ ...form, photoUrl: newPhoto })}
            onResetPhoto={() => setForm({ ...form, photoUrl: '' })}
          />

          {/* Section: Academic Identity */}
          <div className="space-y-3 pt-1">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800 pb-1">
              <User className="w-3.5 h-3.5 text-indigo-400" /> Student Identity & Academic Record
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Roll Number *</label>
                <input
                  type="text"
                  value={form.rollNo}
                  onChange={(e) => setForm({ ...form, rollNo: e.target.value })}
                  required
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-indigo-500 font-mono"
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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

              <div>
                <label className="block text-slate-300 font-medium mb-1">Student Mobile Number</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Section: Personal Details */}
          <div className="space-y-3 pt-2">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800 pb-1">
              <Heart className="w-3.5 h-3.5 text-rose-400" /> Personal & Medical Information
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Date of Birth</label>
                <input
                  type="date"
                  value={form.dob}
                  onChange={(e) => setForm({ ...form, dob: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-indigo-500 cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Gender</label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-indigo-500 cursor-pointer"
                >
                  {GENDERS.map((g) => (
                    <option key={g} value={g} className="bg-slate-900 text-slate-200">
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Blood Group</label>
                <select
                  value={form.bloodGroup}
                  onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-indigo-500 cursor-pointer font-bold"
                >
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg} className="bg-slate-900 text-slate-200">
                      {bg}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Residential Address</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="House / Flat No, Street, Locality, City, State"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Section: Guardian & Emergency Contact */}
          <div className="space-y-3 pt-2">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800 pb-1">
              <Users className="w-3.5 h-3.5 text-indigo-400" /> Guardian & Emergency Contacts
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Guardian Name</label>
                <input
                  type="text"
                  value={form.guardianName}
                  onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                  placeholder="e.g. Ramesh Sharma"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Relationship</label>
                <select
                  value={form.guardianRelation}
                  onChange={(e) => setForm({ ...form, guardianRelation: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-indigo-500 cursor-pointer"
                >
                  {GUARDIAN_RELATIONS.map((r) => (
                    <option key={r} value={r} className="bg-slate-900 text-slate-200">
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Guardian Email (for alerts)</label>
                <input
                  type="email"
                  value={form.guardianEmail}
                  onChange={(e) => setForm({ ...form, guardianEmail: e.target.value })}
                  placeholder="guardian@example.com"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Guardian Phone / Emergency Contact</label>
                <input
                  type="tel"
                  value={form.guardianPhone}
                  onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Section: Aggregate Attendance Counters */}
          <div className="bg-slate-800/50 border border-slate-700/80 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                <Percent className="w-3.5 h-3.5 text-indigo-400" /> Aggregate Term Attendance
              </span>
              <span
                className={`px-2 py-0.5 rounded text-xs font-bold ${
                  isDefaulter
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                }`}
              >
                {percentage}% {isDefaulter ? '(Attendance Shortage)' : '(Regular)'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 text-[11px] mb-1">Attended Classes</label>
                <input
                  type="number"
                  min="0"
                  value={form.attendedClasses}
                  onChange={(e) => setForm({ ...form, attendedClasses: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 outline-none focus:border-indigo-500 font-medium"
                />
              </div>
              <div>
                <label className="block text-slate-400 text-[11px] mb-1">Total Classes Held</label>
                <input
                  type="number"
                  min="1"
                  value={form.totalClasses}
                  onChange={(e) => setForm({ ...form, totalClasses: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 outline-none focus:border-indigo-500 font-medium"
                />
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-medium text-xs transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-xl font-semibold text-xs transition-colors shadow-lg shadow-indigo-600/30 flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              Save Student Record
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
