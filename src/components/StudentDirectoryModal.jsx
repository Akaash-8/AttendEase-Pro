import React, { useState } from 'react';
import {
  X,
  Trash2,
  UserPlus,
  Users,
  Edit3,
  Check,
  RotateCcw,
  Phone,
  Heart,
  ChevronDown,
  ChevronUp,
  Camera,
} from 'lucide-react';
import { ProfileAvatar } from './ProfileAvatar';
import { PhotoUploadControl } from './PhotoUploadControl';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
const GENDERS = ['Male', 'Female', 'Non-Binary', 'Other'];

export const StudentDirectoryModal = ({
  isOpen,
  onClose,
  students,
  className = '',
  courseCode = '',
  onAddStudent,
  onUpdateStudent,
  onDeleteStudent,
  onOpenFullEdit,
}) => {
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [showPersonalDetails, setShowPersonalDetails] = useState(false);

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
    guardianRelation: 'Parent',
    guardianEmail: '',
    guardianPhone: '',
    photoUrl: '',
    attendedClasses: 0,
    totalClasses: 30,
  });

  if (!isOpen) return null;

  const handleStartEdit = (student) => {
    setEditingStudentId(student.id);
    setShowPersonalDetails(true);
    setForm({
      rollNo: student.rollNo,
      name: student.name,
      email: student.email,
      phone: student.phone || '',
      dob: student.dob || '',
      gender: student.gender || 'Male',
      bloodGroup: student.bloodGroup || 'O+',
      address: student.address || '',
      guardianName: student.guardianName || '',
      guardianRelation: student.guardianRelation || 'Parent',
      guardianEmail: student.guardianEmail || '',
      guardianPhone: student.guardianPhone || '',
      photoUrl: student.photoUrl || '',
      attendedClasses: student.attendedClasses || 0,
      totalClasses: student.totalClasses || 30,
    });
  };

  const handleCancelEdit = () => {
    setEditingStudentId(null);
    setShowPersonalDetails(false);
    setForm({
      rollNo: '',
      name: '',
      email: '',
      phone: '',
      dob: '',
      gender: 'Male',
      bloodGroup: 'O+',
      address: '',
      guardianName: '',
      guardianRelation: 'Parent',
      guardianEmail: '',
      guardianPhone: '',
      photoUrl: '',
      attendedClasses: 0,
      totalClasses: 30,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.rollNo) return;

    if (editingStudentId) {
      onUpdateStudent({
        id: editingStudentId,
        ...form,
        attendedClasses: Number(form.attendedClasses) || 0,
        totalClasses: Number(form.totalClasses) || 30,
      });
      handleCancelEdit();
    } else {
      onAddStudent(form);
      setForm({
        rollNo: '',
        name: '',
        email: '',
        phone: '',
        dob: '',
        gender: 'Male',
        bloodGroup: 'O+',
        address: '',
        guardianName: '',
        guardianRelation: 'Parent',
        guardianEmail: '',
        guardianPhone: '',
        photoUrl: '',
        attendedClasses: 0,
        totalClasses: 30,
      });
      setShowPersonalDetails(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white">Student Roster & Directory</h3>
              {courseCode && (
                <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                  {courseCode}
                </span>
              )}
            </div>
            {className && (
              <p className="text-xs text-slate-400 mt-0.5">
                Class: <span className="text-slate-200 font-medium">{className}</span> • ({students.length} Enrolled)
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

        <div className="p-5 overflow-y-auto space-y-6 text-xs">
          {/* Add or Edit Student Form */}
          <form
            onSubmit={handleSubmit}
            className={`p-4 border rounded-xl space-y-3 transition-colors ${
              editingStudentId
                ? 'bg-indigo-950/20 border-indigo-500/40'
                : 'bg-slate-800/40 border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-slate-200 flex items-center gap-1.5">
                {editingStudentId ? (
                  <>
                    <Edit3 className="w-4 h-4 text-amber-400" />
                    <span>Edit Student Profile & Photo</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4 text-indigo-400" />
                    <span>Enroll New Student</span>
                  </>
                )}
              </h4>

              {editingStudentId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" /> Cancel Edit
                </button>
              )}
            </div>

            {/* Profile Photo Uploader */}
            <PhotoUploadControl
              name={form.name}
              photoUrl={form.photoUrl}
              onChangePhoto={(newPhoto) => setForm({ ...form, photoUrl: newPhoto })}
              onResetPhoto={() => setForm({ ...form, photoUrl: '' })}
            />

            {/* Mandatory Academic Info */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Roll No (e.g. CS-008) *"
                value={form.rollNo}
                onChange={(e) => setForm({ ...form, rollNo: e.target.value })}
                required
                className="bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 outline-none focus:border-indigo-500 font-mono"
              />
              <input
                type="text"
                placeholder="Full Name *"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                className="bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 outline-none focus:border-indigo-500"
              />
              <input
                type="email"
                placeholder="Student Email *"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                className="bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="tel"
                placeholder="Student Mobile Number"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 outline-none focus:border-indigo-500"
              />
              <input
                type="text"
                placeholder="Guardian Name"
                value={form.guardianName}
                onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                className="bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 outline-none focus:border-indigo-500"
              />
              <input
                type="email"
                placeholder="Guardian Email"
                value={form.guardianEmail}
                onChange={(e) => setForm({ ...form, guardianEmail: e.target.value })}
                className="bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 outline-none focus:border-indigo-500"
              />
            </div>

            {/* Toggle Additional Personal & Medical Details */}
            <div>
              <button
                type="button"
                onClick={() => setShowPersonalDetails(!showPersonalDetails)}
                className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-medium transition-colors"
              >
                <span>{showPersonalDetails ? 'Hide' : 'Add'} Personal, Medical & Address Details</span>
                {showPersonalDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>

            {showPersonalDetails && (
              <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-xl space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Date of Birth</label>
                    <input
                      type="date"
                      value={form.dob}
                      onChange={(e) => setForm({ ...form, dob: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Gender</label>
                    <select
                      value={form.gender}
                      onChange={(e) => setForm({ ...form, gender: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 outline-none focus:border-indigo-500"
                    >
                      {GENDERS.map((g) => (
                        <option key={g} value={g} className="bg-slate-900 text-slate-200">
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Blood Group</label>
                    <select
                      value={form.bloodGroup}
                      onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 outline-none focus:border-indigo-500 font-bold"
                    >
                      {BLOOD_GROUPS.map((bg) => (
                        <option key={bg} value={bg} className="bg-slate-900 text-slate-200">
                          {bg}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Guardian Phone</label>
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={form.guardianPhone}
                      onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <input
                    type="text"
                    placeholder="Residential Address (e.g. 12 Green Park, Bangalore)"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                className={`px-4 py-2 text-white rounded-lg font-medium text-xs transition-colors shadow-md flex items-center gap-1.5 ${
                  editingStudentId
                    ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/30'
                    : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/30'
                }`}
              >
                {editingStudentId ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Save Student Changes
                  </>
                ) : (
                  <>
                    <UserPlus className="w-3.5 h-3.5" />
                    Add Student to Class
                  </>
                )}
              </button>

              {editingStudentId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-medium text-xs transition-colors"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* Enrolled Students List */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-slate-400" /> Enrolled Students ({students.length})
              </span>
              <span className="text-[11px] text-slate-500">Includes profile photo, phone, and medical tags</span>
            </div>

            <div className="divide-y divide-slate-800 border border-slate-800 rounded-xl overflow-hidden bg-slate-900/60">
              {students.length === 0 ? (
                <div className="p-6 text-center text-slate-500">No students enrolled in this class yet.</div>
              ) : (
                students.map((s) => {
                  const isCurrentEditing = editingStudentId === s.id;
                  const pct = s.totalClasses > 0 ? ((s.attendedClasses / s.totalClasses) * 100).toFixed(1) : '0';
                  const isDefaulter = Number(pct) < 75;

                  return (
                    <div
                      key={s.id}
                      className={`p-3 flex items-center justify-between transition-colors ${
                        isCurrentEditing ? 'bg-indigo-950/40 border-l-4 border-amber-400' : 'hover:bg-slate-800/40'
                      }`}
                    >
                      {/* Avatar & Student Details */}
                      <div className="flex items-center gap-3 min-w-0 flex-1 pr-3">
                        <ProfileAvatar
                          name={s.name}
                          photoUrl={s.photoUrl}
                          size="md"
                          shape="rounded-xl"
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-slate-200 truncate">{s.name}</span>
                            <span className="text-slate-400 font-mono text-[11px]">({s.rollNo})</span>

                            {s.bloodGroup && (
                              <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-rose-950/40 text-rose-300 border border-rose-800/50">
                                {s.bloodGroup}
                              </span>
                            )}

                            <span
                              className={`px-1.5 py-0.2 rounded text-[10px] font-semibold ${
                                isDefaulter ? 'text-rose-400 bg-rose-950/40' : 'text-emerald-400 bg-emerald-950/40'
                              }`}
                            >
                              {pct}% ({s.attendedClasses}/{s.totalClasses})
                            </span>
                          </div>

                          <div className="text-slate-400 text-[11px] mt-0.5 truncate flex flex-wrap items-center gap-x-3">
                            <span>{s.email}</span>
                            {s.phone && (
                              <span className="text-slate-300 flex items-center gap-1">
                                <Phone className="w-3 h-3 text-emerald-400" />
                                {s.phone}
                              </span>
                            )}
                            <span className="text-slate-500">
                              Guardian: {s.guardianName || 'N/A'} {s.guardianPhone ? `(${s.guardianPhone})` : ''}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => {
                            if (onOpenFullEdit) {
                              onOpenFullEdit(s);
                            } else {
                              handleStartEdit(s);
                            }
                          }}
                          className={`p-1.5 rounded-lg transition-colors flex items-center gap-1 text-xs ${
                            isCurrentEditing
                              ? 'bg-amber-500 text-white'
                              : 'text-indigo-400 hover:bg-indigo-950/40 hover:text-indigo-300'
                          }`}
                          title="View / Edit complete student profile"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline text-[11px]">Edit</span>
                        </button>

                        <button
                          onClick={() => onDeleteStudent(s.id)}
                          className="p-1.5 text-rose-400 hover:bg-rose-950/40 rounded-lg transition-colors"
                          title="Remove student from this class"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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
