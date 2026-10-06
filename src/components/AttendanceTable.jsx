import React, { useState } from 'react';
import { Search, Mail, AlertCircle, Edit3, UserPlus, Calendar, BookOpen, Phone } from 'lucide-react';
import { ProfileAvatar } from './ProfileAvatar';

export const AttendanceTable = ({
  students,
  records,
  onStatusChange,
  onRemarksChange,
  onMarkAll,
  onOpenEmailModal,
  onOpenAddStudent,
  onEditStudent,
  holidayInfo,
  onToggleHoliday,
  selectedDate,
  currentTopic = '',
  onTopicChange,
}) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const absentCount = Object.values(records).filter(r => r.status === 'absent').length;

  const filteredStudents = students.filter(student => {
    const matchesSearch =
      student.name.toLowerCase().includes(search.toLowerCase()) ||
      student.rollNo.toLowerCase().includes(search.toLowerCase()) ||
      student.email.toLowerCase().includes(search.toLowerCase());

    const studentStatus = records[student.id]?.status;
    const matchesFilter = filter === 'all' || studentStatus === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
      {/* Holiday Notice Banner (if selected date is a holiday) */}
      {holidayInfo && (
        <div className="bg-gradient-to-r from-rose-950/70 via-indigo-950/40 to-slate-900 border-b border-rose-800/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-300 text-lg shrink-0">
              🏖️
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-white">Declared Holiday: {holidayInfo.title}</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                  {holidayInfo.type}
                </span>
                <span className="text-[11px] text-slate-400 font-mono">({selectedDate})</span>
              </div>
              <p className="text-xs text-rose-200/80 mt-0.5">
                {holidayInfo.description || 'Classes are officially suspended for this day. Regular roll call is not required.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onToggleHoliday && (
              <button
                onClick={() => onToggleHoliday(selectedDate)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
                title="Cancel holiday for this date and hold class"
              >
                Cancel Holiday (Hold Class)
              </button>
            )}
          </div>
        </div>
      )}

      {/* Controls Bar */}
      <div className="p-4 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, roll no..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-xs rounded-lg pl-9 pr-3 py-2 text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 outline-none w-64"
            />
          </div>

          <div className="flex items-center bg-slate-800 p-0.5 rounded-lg border border-slate-700 text-xs">
            {['all', 'present', 'absent', 'late', 'excused'].map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`px-3 py-1.5 rounded-md capitalize transition-colors ${
                  filter === s ? 'bg-indigo-600 text-white font-medium' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenAddStudent && (
            <button
              onClick={onOpenAddStudent}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-indigo-950/40 text-indigo-300 border border-indigo-800/80 hover:bg-indigo-900/50 transition-colors"
              title="Add a new student to this class"
            >
              <UserPlus className="w-3.5 h-3.5 text-indigo-400" />
              <span>Add Student</span>
            </button>
          )}

          {!holidayInfo && onToggleHoliday && (
            <button
              onClick={() => onToggleHoliday(selectedDate)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-rose-950/30 text-rose-300 border border-rose-900/50 hover:bg-rose-900/40 transition-colors"
              title="Mark this date as an institutional holiday"
            >
              <Calendar className="w-3.5 h-3.5 text-rose-400" />
              <span>Mark as Holiday</span>
            </button>
          )}

          <button
            onClick={() => onMarkAll('present')}
            className="px-2.5 py-1.5 text-xs font-medium rounded-lg bg-emerald-950/40 text-emerald-300 border border-emerald-800 hover:bg-emerald-900/50 transition-colors"
          >
            Mark All Present
          </button>
          <button
            onClick={() => onMarkAll('absent')}
            className="px-2.5 py-1.5 text-xs font-medium rounded-lg bg-rose-950/40 text-rose-300 border border-rose-800 hover:bg-rose-900/50 transition-colors"
          >
            Mark All Absent
          </button>
          <button
            onClick={onOpenEmailModal}
            disabled={absentCount === 0}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg shadow-sm transition-all ${
              absentCount > 0
                ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            Dispatch Absentees ({absentCount})
          </button>
        </div>
      </div>

      {/* Today's Class Topic Covered Bar */}
      <div className="px-4 py-2.5 bg-slate-800/30 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 flex-1 max-w-3xl">
          <BookOpen className="w-4 h-4 text-indigo-400 shrink-0" />
          <span className="font-semibold text-slate-300 shrink-0">Topic Covered Today:</span>
          <input
            type="text"
            placeholder="e.g. Binary Search Trees, AVL Balancing & Tree Rotations (auto-embedded in absentee alerts)"
            value={currentTopic || ''}
            onChange={(e) => onTopicChange && onTopicChange(e.target.value)}
            className="bg-slate-800 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-slate-100 placeholder-slate-500 text-xs outline-none focus:border-indigo-500 w-full font-medium"
          />
        </div>
        {currentTopic?.trim() ? (
          <span className="text-[11px] text-amber-300 bg-amber-950/40 border border-amber-800/50 px-2.5 py-1 rounded-md shrink-0 flex items-center gap-1 font-medium">
            <span>✓ Embedded in absentee notices</span>
          </span>
        ) : (
          <span className="text-[11px] text-slate-500 shrink-0">
            Add topic to notify absentees what was missed
          </span>
        )}
      </div>

      {/* Roster Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-800/80 text-slate-400 font-semibold border-b border-slate-700/60 uppercase tracking-wider">
            <tr>
              <th className="py-3.5 px-4">Student</th>
              <th className="py-3.5 px-4">Guardian Contact</th>
              <th className="py-3.5 px-4 text-center">Aggregate Attendance</th>
              <th className="py-3.5 px-4 text-center">Today's Status</th>
              <th className="py-3.5 px-4">Remarks</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-500">
                  No students found matching your criteria.
                </td>
              </tr>
            ) : (
              filteredStudents.map((student) => {
                const currentStatus = records[student.id]?.status || 'present';
                const remarks = records[student.id]?.remarks || '';
                const percentage = student.totalClasses > 0
                  ? ((student.attendedClasses / student.totalClasses) * 100).toFixed(1)
                  : '0';
                const isDefaulter = Number(percentage) < 75;

                return (
                  <tr key={student.id} className="hover:bg-slate-800/30 transition-colors group">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <button
                          onClick={() => onEditStudent && onEditStudent(student)}
                          title={`Edit ${student.name}'s profile photo & details`}
                          className="cursor-pointer focus:outline-none transition-transform hover:scale-105 shrink-0"
                        >
                          <ProfileAvatar
                            name={student.name}
                            photoUrl={student.photoUrl}
                            size="md"
                            shape="rounded-xl"
                          />
                        </button>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1.5">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span
                                onClick={() => onEditStudent && onEditStudent(student)}
                                className="font-semibold text-white hover:text-indigo-300 cursor-pointer transition-colors truncate"
                              >
                                {student.name}
                              </span>
                              {student.bloodGroup && (
                                <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-rose-950/40 text-rose-300 border border-rose-800/50 shrink-0">
                                  {student.bloodGroup}
                                </span>
                              )}
                            </div>
                            {onEditStudent && (
                              <button
                                onClick={() => onEditStudent(student)}
                                title={`Edit ${student.name}'s details`}
                                className="p-1 rounded text-slate-500 hover:text-indigo-400 hover:bg-slate-800 transition-colors shrink-0"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                          <div className="text-slate-400 text-[11px] flex flex-wrap gap-x-2 gap-y-0.5 items-center mt-0.5">
                            <span className="font-mono text-slate-300">{student.rollNo}</span>
                            <span>•</span>
                            <span className="truncate max-w-[120px]">{student.email}</span>
                            {student.phone && (
                              <>
                                <span>•</span>
                                <span className="text-emerald-400 flex items-center gap-0.5">
                                  <Phone className="w-2.5 h-2.5" />
                                  {student.phone}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="text-slate-200 font-medium">
                        {student.guardianName || 'N/A'}{' '}
                        {student.guardianRelation && (
                          <span className="text-slate-500 text-[10px]">({student.guardianRelation})</span>
                        )}
                      </div>
                      <div className="text-slate-400 text-[11px] flex flex-wrap items-center gap-x-2">
                        <span>{student.guardianEmail || 'N/A'}</span>
                        {student.guardianPhone && (
                          <span className="text-slate-400 text-[10px]">📞 {student.guardianPhone}</span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <div className="inline-flex items-center gap-1.5 font-medium">
                        <span className={isDefaulter ? 'text-rose-400 font-bold' : 'text-emerald-400'}>
                          {percentage}%
                        </span>
                        {isDefaulter && (
                          <AlertCircle className="w-3.5 h-3.5 text-rose-500" title="Defaulter: Under 75%" />
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {student.attendedClasses}/{student.totalClasses} classes
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex justify-center items-center gap-1">
                        {[
                          { key: 'present', label: 'P' },
                          { key: 'absent', label: 'A' },
                          { key: 'late', label: 'L' },
                          { key: 'excused', label: 'E' },
                        ].map((item) => (
                          <button
                            key={item.key}
                            onClick={() => onStatusChange(student.id, item.key)}
                            className={`w-7 h-7 rounded-md font-bold text-xs flex items-center justify-center transition-all ${
                              currentStatus === item.key
                                ? item.key === 'present'
                                  ? 'bg-emerald-600 text-white ring-2 ring-emerald-400'
                                  : item.key === 'absent'
                                  ? 'bg-rose-600 text-white ring-2 ring-rose-400'
                                  : item.key === 'late'
                                  ? 'bg-amber-600 text-white ring-2 ring-amber-400'
                                  : 'bg-indigo-600 text-white ring-2 ring-indigo-400'
                                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                            }`}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <input
                        type="text"
                        placeholder="Add note..."
                        value={remarks}
                        onChange={(e) => onRemarksChange(student.id, e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                      />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
