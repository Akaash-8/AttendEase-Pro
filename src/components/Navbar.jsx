import React from 'react';
import {
  Users,
  Mail,
  BarChart3,
  Download,
  PlusCircle,
  LogOut,
  BookOpen,
  Calendar,
  CalendarDays,
  Clock,
  Sparkles,
  User,
} from 'lucide-react';
import { ProfileAvatar } from './ProfileAvatar';

export const Navbar = ({
  activeTab,
  setActiveTab,
  onOpenDirectory,
  onExport,
  currentUser,
  availableClasses = [],
  selectedClassId,
  onSelectClass,
  selectedDate,
  setSelectedDate,
  holidayInfo,
  onLogout,
  onOpenStaffProfile,
}) => {
  const currentClass = availableClasses.find((c) => c.id === selectedClassId) || availableClasses[0];

  return (
    <header className="glass-card border-b border-white/10 sticky top-0 z-30 shadow-2xl backdrop-blur-2xl bg-slate-950/85">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between py-3 gap-4">
          {/* Logo & Portal Info */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/20">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg font-bold text-white tracking-tight">AttendEase Pro</h1>
                  <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    Faculty Portal
                  </span>
                </div>
                <p className="text-xs text-slate-400">Automated Attendance, Timetable & Academic Calendar</p>
              </div>
            </div>

            {/* Mobile Profile & Logout (shown only on small screens) */}
            <div className="flex lg:hidden items-center gap-2">
              {currentUser && (
                <button
                  onClick={onOpenStaffProfile}
                  title="My Faculty Profile"
                  className="p-1 rounded-lg bg-slate-800 border border-slate-700 transition-colors"
                >
                  <ProfileAvatar
                    name={currentUser.name}
                    photoUrl={currentUser.photoUrl}
                    size="xs"
                    avatarColor={currentUser.avatarColor}
                  />
                </button>
              )}
              <button
                onClick={onLogout}
                title="Log out"
                className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-rose-400 hover:bg-slate-700/60 border border-slate-700 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Controls: Class Selector, Date, Action Buttons & Faculty Profile */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Assigned Class Dropdown */}
            <div className="flex items-center bg-slate-800 border border-slate-700 rounded-lg pl-2 pr-1 py-1 focus-within:ring-2 focus-within:ring-indigo-500">
              <BookOpen className="w-3.5 h-3.5 text-indigo-400 shrink-0 mr-1.5" />
              <select
                value={selectedClassId}
                onChange={(e) => onSelectClass(e.target.value)}
                className="bg-transparent text-slate-200 text-xs outline-none cursor-pointer pr-2 font-medium"
                title="Select assigned class"
              >
                {availableClasses.map((cls) => (
                  <option key={cls.id} value={cls.id} className="bg-slate-900 text-slate-200">
                    {cls.courseCode}: {cls.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Picker & Holiday Indicator */}
            <div className="flex items-center gap-1.5">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer"
              />
              {holidayInfo && (
                <span
                  className="px-2 py-1 rounded-lg text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30 flex items-center gap-1 shrink-0 cursor-pointer"
                  onClick={() => setActiveTab('holidays')}
                  title={`Holiday: ${holidayInfo.title} (${holidayInfo.type}) - Click to manage`}
                >
                  🏖️ Holiday
                </span>
              )}
            </div>

            {/* Manage Roster */}
            <button
              onClick={onOpenDirectory}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
              title="Manage student roster for this class"
            >
              <PlusCircle className="w-4 h-4 text-indigo-400" />
              <span className="hidden sm:inline">Class</span> Roster
            </button>

            {/* Export CSV */}
            <button
              onClick={onExport}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
              title="Export class attendance report"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">Export</span> CSV
            </button>

            {/* Staff Profile Pill & Logout (Desktop) */}
            {currentUser && (
              <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-slate-800">
                <button
                  type="button"
                  onClick={onOpenStaffProfile}
                  className="flex items-center gap-2 bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 hover:border-indigo-500/50 rounded-xl px-2.5 py-1 transition-all group text-left cursor-pointer"
                  title="Click to view & edit your faculty profile details and photo"
                >
                  <ProfileAvatar
                    name={currentUser.name}
                    photoUrl={currentUser.photoUrl}
                    size="sm"
                    avatarColor={currentUser.avatarColor}
                  />
                  <div className="text-left">
                    <div className="text-xs font-bold text-white leading-tight truncate max-w-[130px] group-hover:text-indigo-300 transition-colors">
                      {currentUser.name}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate max-w-[130px]">
                      {currentUser.staffId || currentUser.designation}
                    </div>
                  </div>
                </button>

                <button
                  onClick={onLogout}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/40 text-slate-400 hover:text-rose-400 border border-slate-700 hover:border-rose-800/60 transition-colors text-xs font-medium"
                  title="Sign out of portal"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex space-x-1 border-t border-slate-800/60 pt-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('attendance')}
            className={`px-3.5 py-2.5 text-xs font-semibold rounded-t-lg transition-all border-b-2 shrink-0 ${
              activeTab === 'attendance'
                ? 'border-indigo-500 text-indigo-400 bg-slate-800/40'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Daily Attendance
          </button>

          <button
            onClick={() => setActiveTab('timetable')}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold rounded-t-lg transition-all border-b-2 shrink-0 ${
              activeTab === 'timetable'
                ? 'border-indigo-500 text-indigo-400 bg-slate-800/40'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            Weekly Timetable
          </button>

          <button
            onClick={() => setActiveTab('holidays')}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold rounded-t-lg transition-all border-b-2 shrink-0 ${
              activeTab === 'holidays'
                ? 'border-indigo-500 text-indigo-400 bg-slate-800/40'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            Holiday Calendar
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold rounded-t-lg transition-all border-b-2 shrink-0 ${
              activeTab === 'analytics'
                ? 'border-indigo-500 text-indigo-400 bg-slate-800/60 shadow-inner'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Academic Analytics &amp; Charts</span>
          </button>

          <button
            onClick={() => setActiveTab('logs')}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold rounded-t-lg transition-all border-b-2 shrink-0 ${
              activeTab === 'logs'
                ? 'border-indigo-500 text-indigo-400 bg-slate-800/40'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            Dispatched Emails
          </button>
        </nav>
      </div>
    </header>
  );
};
