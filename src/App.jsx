import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { LoginPage } from './components/LoginPage';
import { StatsOverview } from './components/StatsOverview';
import { AttendanceTable } from './components/AttendanceTable';
import { EmailModal } from './components/EmailModal';
import { StudentDirectoryModal } from './components/StudentDirectoryModal';
import { EditStudentModal } from './components/EditStudentModal';
import { TimetableScheduleView } from './components/TimetableScheduleView';
import { TimetableSlotModal } from './components/TimetableSlotModal';
import { HolidaysManagerView } from './components/HolidaysManagerView';
import { AnalyticsView } from './components/AnalyticsView';
import { EmailLogsView } from './components/EmailLogsView';

import {
  CLASSES_DATA,
  DEFAULT_EMAIL_TEMPLATE,
  INITIAL_TIMETABLE,
  INITIAL_HOLIDAYS,
  STAFF_ACCOUNTS,
} from './data/mockData';
import { StaffProfileModal } from './components/StaffProfileModal';
import { renderTemplate } from './utils/emailUtils';
import { exportToCSV } from './utils/exportUtils';
import { BookOpen, MapPin, Clock, Users, CheckCircle2, Building2 } from 'lucide-react';

export default function App() {
  // Current logged in faculty member
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('attendease_current_user');
      if (saved) {
        const parsed = JSON.parse(saved);
        const original = STAFF_ACCOUNTS.find((s) => s.id === parsed.id) || {};
        return { ...original, ...parsed };
      }
      return null;
    } catch {
      return null;
    }
  });

  // Dynamic class data including student rosters
  const [classesData, setClassesData] = useState(() => {
    try {
      const saved = localStorage.getItem('attendease_classes_data');
      return saved ? JSON.parse(saved) : CLASSES_DATA;
    } catch {
      return CLASSES_DATA;
    }
  });

  // Selected class ID
  const [selectedClassId, setSelectedClassId] = useState(() => {
    try {
      const savedUser = localStorage.getItem('attendease_current_user');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        if (parsed.assignedClassIds?.length > 0) {
          return parsed.assignedClassIds[0];
        }
      }
    } catch {
      // fallback
    }
    return 'cse_3a';
  });

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [activeTab, setActiveTab] = useState('attendance');

  // Attendance records map: keyed by `${classId}_${date}`
  const [recordsMap, setRecordsMap] = useState(() => {
    try {
      const saved = localStorage.getItem('attendease_attendance_records');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Class topics covered map: keyed by `${classId}_${date}`
  const [classTopics, setClassTopics] = useState(() => {
    try {
      const saved = localStorage.getItem('attendease_class_topics');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Weekly Timetable State
  const [timetable, setTimetable] = useState(() => {
    try {
      const saved = localStorage.getItem('attendease_timetable');
      return saved ? JSON.parse(saved) : INITIAL_TIMETABLE;
    } catch {
      return INITIAL_TIMETABLE;
    }
  });

  // Holiday Calendar State
  const [holidays, setHolidays] = useState(() => {
    try {
      const saved = localStorage.getItem('attendease_holidays');
      return saved ? JSON.parse(saved) : INITIAL_HOLIDAYS;
    } catch {
      return INITIAL_HOLIDAYS;
    }
  });

  const [logs, setLogs] = useState([]);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isDirectoryModalOpen, setIsDirectoryModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [isTimetableModalOpen, setIsTimetableModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState(null);
  const [isStaffProfileOpen, setIsStaffProfileOpen] = useState(false);

  // Authentication Handlers
  const handleLogin = (staff) => {
    setCurrentUser(staff);
    try {
      localStorage.setItem('attendease_current_user', JSON.stringify(staff));
    } catch {}
    if (staff.assignedClassIds?.length > 0) {
      setSelectedClassId(staff.assignedClassIds[0]);
    }
  };

  const handleSaveStaffProfile = (updatedStaff) => {
    setCurrentUser(updatedStaff);
    try {
      localStorage.setItem('attendease_current_user', JSON.stringify(updatedStaff));
    } catch {}

    try {
      const savedStaffList = localStorage.getItem('attendease_staff_accounts');
      const staffList = savedStaffList ? JSON.parse(savedStaffList) : STAFF_ACCOUNTS;
      const updatedList = staffList.map((s) => (s.id === updatedStaff.id ? updatedStaff : s));
      localStorage.setItem('attendease_staff_accounts', JSON.stringify(updatedList));
    } catch {}
  };

  const handleLogout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem('attendease_current_user');
    } catch {}
  };

  // If user is not logged in, render dedicated Login Page
  if (!currentUser) {
    return <LoginPage onLogin={handleLogin} />;
  }

  // Determine available classes for this logged-in faculty
  const availableClasses = currentUser.assignedClassIds
    .map((cid) => classesData[cid])
    .filter(Boolean);

  const currentClass =
    classesData[selectedClassId] || availableClasses[0] || Object.values(classesData)[0];
  const students = currentClass?.students || [];

  // Active Holiday check for currently selected date
  const activeHoliday = holidays.find((h) => h.date === selectedDate);

  // Active records for current class and selected date
  const currentKey = `${currentClass?.id}_${selectedDate}`;
  const rawRecords = recordsMap[currentKey] || {};
  const currentTopic = classTopics[currentKey] || '';

  const handleTopicChange = (newTopic) => {
    setClassTopics((prev) => {
      const updated = {
        ...prev,
        [currentKey]: newTopic,
      };
      try {
        localStorage.setItem('attendease_class_topics', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  // Build complete records for students (fallback to 'present' if not explicitly marked yet)
  const records = {};
  students.forEach((s) => {
    records[s.id] = rawRecords[s.id] || { studentId: s.id, status: 'present', remarks: '' };
  });

  // Attendance Status Change Handler
  const handleStatusChange = (id, status) => {
    setRecordsMap((prev) => {
      const existing = prev[currentKey] || {};
      const updated = {
        ...prev,
        [currentKey]: {
          ...existing,
          [id]: {
            ...(existing[id] || { studentId: id, remarks: '' }),
            status,
          },
        },
      };
      try {
        localStorage.setItem('attendease_attendance_records', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  // Remarks Change Handler
  const handleRemarksChange = (id, remarks) => {
    setRecordsMap((prev) => {
      const existing = prev[currentKey] || {};
      const updated = {
        ...prev,
        [currentKey]: {
          ...existing,
          [id]: {
            ...(existing[id] || { studentId: id, status: 'present' }),
            remarks,
          },
        },
      };
      try {
        localStorage.setItem('attendease_attendance_records', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  // Mark All Present / Absent Handler
  const handleMarkAll = (status) => {
    setRecordsMap((prev) => {
      const existing = prev[currentKey] || {};
      const classRecords = { ...existing };
      students.forEach((s) => {
        classRecords[s.id] = {
          ...(classRecords[s.id] || { remarks: '' }),
          studentId: s.id,
          status,
        };
      });
      const updated = {
        ...prev,
        [currentKey]: classRecords,
      };
      try {
        localStorage.setItem('attendease_attendance_records', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  // Student Roster Handlers for Current Class
  const handleAddStudent = (newStudent) => {
    const studentWithId = {
      ...newStudent,
      id: `std_${Date.now()}`,
    };
    setClassesData((prev) => {
      const updated = {
        ...prev,
        [currentClass.id]: {
          ...prev[currentClass.id],
          students: [...prev[currentClass.id].students, studentWithId],
        },
      };
      try {
        localStorage.setItem('attendease_classes_data', JSON.stringify(updated));
      } catch {}
      return updated;
    });

    setRecordsMap((prev) => {
      const existing = prev[currentKey] || {};
      const updated = {
        ...prev,
        [currentKey]: {
          ...existing,
          [studentWithId.id]: { studentId: studentWithId.id, status: 'present', remarks: '' },
        },
      };
      try {
        localStorage.setItem('attendease_attendance_records', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  // Update existing student details
  const handleUpdateStudent = (updatedStudent) => {
    setClassesData((prev) => {
      const classObj = prev[currentClass.id];
      if (!classObj) return prev;

      const updatedStudents = classObj.students.map((s) =>
        s.id === updatedStudent.id ? { ...s, ...updatedStudent } : s
      );

      const updated = {
        ...prev,
        [currentClass.id]: {
          ...classObj,
          students: updatedStudents,
        },
      };
      try {
        localStorage.setItem('attendease_classes_data', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const handleDeleteStudent = (id) => {
    setClassesData((prev) => {
      const updated = {
        ...prev,
        [currentClass.id]: {
          ...prev[currentClass.id],
          students: prev[currentClass.id].students.filter((s) => s.id !== id),
        },
      };
      try {
        localStorage.setItem('attendease_classes_data', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  // Timetable Handlers
  const handleSaveSlot = (slotData) => {
    setTimetable((prev) => {
      const exists = prev.some((s) => s.id === slotData.id);
      const updated = exists
        ? prev.map((s) => (s.id === slotData.id ? slotData : s))
        : [...prev, slotData];
      try {
        localStorage.setItem('attendease_timetable', JSON.stringify(updated));
      } catch {}
      return updated;
    });
    setEditingSlot(null);
    setIsTimetableModalOpen(false);
  };

  const handleDeleteSlot = (slotId) => {
    setTimetable((prev) => {
      const updated = prev.filter((s) => s.id !== slotId);
      try {
        localStorage.setItem('attendease_timetable', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  // Holiday Handlers
  const handleAddHoliday = (newHoliday) => {
    setHolidays((prev) => {
      const updated = [...prev, newHoliday];
      try {
        localStorage.setItem('attendease_holidays', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const handleDeleteHoliday = (holidayId) => {
    setHolidays((prev) => {
      const updated = prev.filter((h) => h.id !== holidayId);
      try {
        localStorage.setItem('attendease_holidays', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const handleToggleHoliday = (date) => {
    const existing = holidays.find((h) => h.date === date);
    if (existing) {
      handleDeleteHoliday(existing.id);
    } else {
      handleAddHoliday({
        id: `hol_${Date.now()}`,
        date: date,
        title: 'Institutional Off Day',
        type: 'Institutional Event',
        description: 'Declared non-instructional day for this date. Regular classes suspended.',
      });
    }
  };

  // Automated Email Dispatch Simulator
  const handleSendEmails = async (template, absentees, topicCovered = '') => {
    await new Promise((resolve) => setTimeout(resolve, 800)); // Simulate async network dispatch
    const topicToRecord = topicCovered || currentTopic || 'General Syllabus';

    const newLogs = absentees.map((s) => {
      const pct = s.totalClasses > 0 ? ((s.attendedClasses / s.totalClasses) * 100).toFixed(1) : '0';
      const subject = renderTemplate(template.subject, {
        student_name: s.name,
        guardian_name: s.guardianName,
        course_name: `${currentClass.courseCode} - ${currentClass.courseName}`,
        class_name: currentClass.name,
        date: selectedDate,
        attendance_percentage: pct,
        topic_covered: topicToRecord,
        faculty_name: currentUser.name,
        faculty_designation: currentUser.designation,
        department: currentUser.department,
      });

      return {
        id: `log_${Date.now()}_${s.id}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        recipientEmail: s.email,
        recipientName: s.name,
        guardianEmail: s.guardianEmail,
        courseName: `${currentClass.courseCode} (${currentClass.name})`,
        className: currentClass.name,
        subject,
        topicCovered: topicToRecord,
        status: 'sent',
        dateMarked: selectedDate,
      };
    });

    setLogs((prev) => [...newLogs, ...prev]);
  };

  // Export CSV Handler
  const handleExport = () => {
    exportToCSV(
      students,
      records,
      `${currentClass.courseCode} - ${currentClass.courseName}`,
      selectedDate,
      currentClass.name,
      currentUser.name,
      currentTopic
    );
  };

  return (
    <div className="min-h-screen bg-academic-mesh relative text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Dynamic Animated Ambient Background Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl animate-orb-1" />
        <div className="absolute top-1/4 -right-32 w-[30rem] h-[30rem] bg-purple-600/10 rounded-full blur-3xl animate-orb-2" />
        <div className="absolute bottom-10 left-1/4 w-[28rem] h-[28rem] bg-emerald-600/10 rounded-full blur-3xl animate-orb-1" />
        <div className="absolute inset-0 bg-academic-grid opacity-50" />
      </div>

      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenDirectory={() => setIsDirectoryModalOpen(true)}
        onExport={handleExport}
        currentUser={currentUser}
        availableClasses={availableClasses}
        selectedClassId={currentClass.id}
        onSelectClass={setSelectedClassId}
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
        holidayInfo={activeHoliday}
        onLogout={handleLogout}
        onOpenStaffProfile={() => setIsStaffProfileOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 relative z-10">
        {/* Class Context Banner (shown on Attendance & Analytics tabs) */}
        {(activeTab === 'attendance' || activeTab === 'analytics') && (
          <div className="glass-card rounded-2xl p-4 sm:p-5 shadow-2xl relative overflow-hidden backdrop-blur-xl border border-white/10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                    {currentClass.courseCode}
                  </span>
                  <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                    {currentClass.courseName}
                  </h2>
                  <span className="text-slate-400 text-sm font-medium">({currentClass.name})</span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-slate-500" />
                    {currentClass.department}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                    {currentClass.room}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    {currentClass.schedule}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-indigo-400" />
                    {students.length} Enrolled Students
                  </span>
                </div>
              </div>

              {/* Quick Class Switcher Chips (when staff teaches > 1 class) */}
              <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Attendance Auto-Synced for {selectedDate}</span>
                </div>

                {availableClasses.length > 1 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-slate-500 mr-1">Switch Class:</span>
                    {availableClasses.map((cls) => (
                      <button
                        key={cls.id}
                        onClick={() => setSelectedClassId(cls.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                          cls.id === currentClass.id
                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700/80 hover:text-white border border-slate-700'
                        }`}
                      >
                        {cls.courseCode} ({cls.name.split('(')[0].trim()})
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 1: Daily Attendance Table */}
        {activeTab === 'attendance' && (
          <>
            <StatsOverview students={students} records={records} />
            <AttendanceTable
              students={students}
              records={records}
              onStatusChange={handleStatusChange}
              onRemarksChange={handleRemarksChange}
              onMarkAll={handleMarkAll}
              onOpenEmailModal={() => setIsEmailModalOpen(true)}
              onOpenAddStudent={() => setIsDirectoryModalOpen(true)}
              onEditStudent={(s) => setEditingStudent(s)}
              holidayInfo={activeHoliday}
              onToggleHoliday={handleToggleHoliday}
              selectedDate={selectedDate}
              currentTopic={currentTopic}
              onTopicChange={handleTopicChange}
            />
          </>
        )}

        {/* Tab 2: Weekly Timetable View */}
        {activeTab === 'timetable' && (
          <TimetableScheduleView
            timetable={timetable}
            availableClasses={availableClasses}
            onAddSlot={() => {
              setEditingSlot(null);
              setIsTimetableModalOpen(true);
            }}
            onEditSlot={(slot) => {
              setEditingSlot(slot);
              setIsTimetableModalOpen(true);
            }}
            onDeleteSlot={handleDeleteSlot}
          />
        )}

        {/* Tab 3: Holiday Calendar Manager */}
        {activeTab === 'holidays' && (
          <HolidaysManagerView
            holidays={holidays}
            onAddHoliday={handleAddHoliday}
            onDeleteHoliday={handleDeleteHoliday}
            onSelectDateForAttendance={(d) => {
              setSelectedDate(d);
              setActiveTab('attendance');
            }}
          />
        )}

        {/* Tab 4: Comprehensive Academic Analytics & Charts */}
        {activeTab === 'analytics' && (
          <AnalyticsView
            students={students}
            currentClass={currentClass}
            records={records}
            holidays={holidays}
            classTopics={classTopics}
          />
        )}

        {/* Tab 5: Outbound Email Dispatch Logs */}
        {activeTab === 'logs' && <EmailLogsView logs={logs} />}
      </main>

      {/* Email Modal */}
      <EmailModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        students={students}
        records={records}
        course={`${currentClass.courseCode} - ${currentClass.courseName}`}
        className={currentClass.name}
        faculty={currentUser}
        date={selectedDate}
        topic={currentTopic}
        onTopicChange={handleTopicChange}
        template={DEFAULT_EMAIL_TEMPLATE}
        onSendEmails={handleSendEmails}
      />

      {/* Student Directory Management Modal (Roster View with Add/Edit/Delete) */}
      <StudentDirectoryModal
        isOpen={isDirectoryModalOpen}
        onClose={() => setIsDirectoryModalOpen(false)}
        students={students}
        className={currentClass.name}
        courseCode={currentClass.courseCode}
        onAddStudent={handleAddStudent}
        onUpdateStudent={handleUpdateStudent}
        onDeleteStudent={handleDeleteStudent}
        onOpenFullEdit={(s) => setEditingStudent(s)}
      />

      {/* Quick Edit Student Modal (accessible from row pencil icon or quick action) */}
      <EditStudentModal
        isOpen={!!editingStudent}
        student={editingStudent}
        className={currentClass.name}
        onClose={() => setEditingStudent(null)}
        onSave={handleUpdateStudent}
      />

      {/* Timetable Slot Add/Edit Modal */}
      <TimetableSlotModal
        isOpen={isTimetableModalOpen}
        onClose={() => {
          setIsTimetableModalOpen(false);
          setEditingSlot(null);
        }}
        slot={editingSlot}
        availableClasses={availableClasses}
        onSave={handleSaveSlot}
      />

      {/* Faculty Profile Modal */}
      <StaffProfileModal
        isOpen={isStaffProfileOpen}
        onClose={() => setIsStaffProfileOpen(false)}
        currentUser={currentUser}
        onSaveProfile={handleSaveStaffProfile}
        availableClasses={availableClasses}
      />
    </div>
  );
}
