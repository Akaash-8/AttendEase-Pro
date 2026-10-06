import React, { useState } from 'react';
import {
  Users,
  Lock,
  Mail,
  Eye,
  EyeOff,
  LogIn,
  ShieldCheck,
  BookOpen,
  GraduationCap,
  Sparkles,
  ArrowRight,
  AlertCircle,
  Building2,
  Clock,
} from 'lucide-react';
import { STAFF_ACCOUNTS, CLASSES_DATA } from '../data/mockData';
import { ProfileAvatar } from './ProfileAvatar';

export const LoginPage = ({ onLogin }) => {
  const staffList = (() => {
    try {
      const saved = localStorage.getItem('attendease_staff_accounts');
      return saved ? JSON.parse(saved) : STAFF_ACCOUNTS;
    } catch {
      return STAFF_ACCOUNTS;
    }
  })();

  const [emailOrId, setEmailOrId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!emailOrId.trim() || !password) {
      setError('Please enter both faculty email/ID and password.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const trimmed = emailOrId.trim().toLowerCase();
      const staff = staffList.find(
        (s) =>
          (s.email.toLowerCase() === trimmed || s.staffId.toLowerCase() === trimmed) &&
          s.password === password
      );

      if (staff) {
        setIsLoading(false);
        onLogin(staff);
      } else {
        setIsLoading(false);
        setError('Invalid faculty credentials. Try selecting a demo profile below or check password.');
      }
    }, 400);
  };

  const handleQuickLogin = (staff) => {
    setEmailOrId(staff.email);
    setPassword(staff.password);
    setError('');
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onLogin(staff);
    }, 300);
  };

  return (
    <div className="min-h-screen bg-academic-mesh relative text-slate-100 flex flex-col justify-between selection:bg-indigo-500 selection:text-white overflow-x-hidden">
      {/* Ambient Glowing Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl animate-orb-1" />
        <div className="absolute top-1/3 -right-32 w-[28rem] h-[28rem] bg-purple-600/12 rounded-full blur-3xl animate-orb-2" />
        <div className="absolute -bottom-32 left-1/3 w-[30rem] h-[30rem] bg-emerald-600/10 rounded-full blur-3xl animate-orb-1" />
        <div className="absolute inset-0 bg-academic-grid opacity-40" />
      </div>

      {/* Top Banner / Navbar */}
      <header className="glass-card border-b border-white/10 sticky top-0 z-20 backdrop-blur-2xl bg-slate-950/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/25">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-white tracking-tight">AttendEase Pro</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  Staff Portal
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Institutional Faculty Attendance & Dispatch Management</p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-4 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Role-Based Class Access
            </span>
            <span className="text-slate-700">|</span>
            <span className="flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-indigo-400" />
              Academic Year 2026-27
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Welcome & Info */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              Faculty Attendance Management Portal
            </div>

            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                Sign in to mark attendance for your assigned classes.
              </h1>
              <p className="mt-3 text-sm text-slate-400 leading-relaxed">
                Log in as a faculty member to view your designated class rosters, record daily attendance, review 75% defaulter warnings, and dispatch automated absence notices to guardians.
              </p>
            </div>

            {/* Quick Benefits / Highlights */}
            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3 bg-slate-900/60 border border-slate-800/80 rounded-xl p-3.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-200">Respected Class Roster Isolation</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Staff members exclusively view and mark students enrolled in their assigned semester sections and courses.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-slate-900/60 border border-slate-800/80 rounded-xl p-3.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-200">Per-Class Daily State Tracking</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Records and remarks are stored separately per course and date, eliminating cross-class overwrites.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-slate-900/60 border border-slate-800/80 rounded-xl p-3.5">
                <div className="w-8 h-8 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-200">Personalized Faculty Alerts</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Automated absence emails carry the logged-in professor’s designation, department, and course details.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Login Form & Quick Select */}
          <div className="lg:col-span-7 space-y-6 relative z-10">
            {/* Login Card */}
            <div className="glass-card rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-2xl relative overflow-hidden border border-white/10">
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -z-10 pointer-events-none" />

              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-white">Faculty Sign In</h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Enter institutional credentials or pick a demo faculty profile below
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-indigo-400">
                  <Lock className="w-5 h-5" />
                </div>
              </div>

              {error && (
                <div className="mb-5 p-3 rounded-xl bg-rose-950/40 border border-rose-800/80 text-rose-300 text-xs flex items-center gap-2.5 animate-fadeIn">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Faculty Email or Staff ID
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      type="text"
                      placeholder="e.g. rajesh.sharma@attend.edu or FAC-CSE-012"
                      value={emailOrId}
                      onChange={(e) => setEmailOrId(e.target.value)}
                      className="w-full bg-slate-800/90 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your portal password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-slate-800/90 border border-slate-700/80 rounded-xl pl-10 pr-10 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <label className="flex items-center gap-2 text-slate-400 cursor-pointer">
                    <input
                      type="checkbox"
                      defaultChecked
                      className="rounded bg-slate-800 border-slate-700 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>Remember on this computer</span>
                  </label>
                  <span className="text-slate-500 text-[11px]">Faculty ID default: password123</span>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full mt-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold text-xs transition-all shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <LogIn className="w-4 h-4" />
                      Sign In as Faculty
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Quick Demo Staff Login Cards */}
            <div className="glass-card rounded-2xl p-5 border border-white/10">
              <div className="flex items-center justify-between mb-3.5">
                <div>
                  <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 text-indigo-400" />
                    Quick Staff Selector (1-Click Demo Logins)
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Click any respected staff profile below to sign in directly and view their allocated classes
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {staffList.map((staff) => {
                  const assignedClasses = staff.assignedClassIds.map((cid) => CLASSES_DATA[cid]);
                  return (
                    <button
                      key={staff.id}
                      onClick={() => handleQuickLogin(staff)}
                      className="group text-left p-3 rounded-xl bg-slate-800/50 hover:bg-slate-800 border border-slate-700/60 hover:border-indigo-500/50 transition-all duration-200 flex flex-col justify-between"
                    >
                      <div className="flex items-center gap-2.5">
                        <ProfileAvatar
                          name={staff.name}
                          photoUrl={staff.photoUrl}
                          size="md"
                          avatarColor={staff.avatarColor}
                          shape="rounded-lg"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-white group-hover:text-indigo-300 transition-colors truncate">
                              {staff.name}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all shrink-0 ml-1" />
                          </div>
                          <p className="text-[10px] text-slate-400 truncate">{staff.designation}</p>
                        </div>
                      </div>

                      <div className="mt-2.5 pt-2 border-t border-slate-700/40 flex items-center justify-between text-[10px]">
                        <span className="text-indigo-400 font-medium">
                          {assignedClasses.length} {assignedClasses.length === 1 ? 'Class' : 'Classes'}:
                        </span>
                        <span className="text-slate-400 truncate max-w-[170px]">
                          {assignedClasses.map((c) => c?.courseCode).join(', ')}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-900/40 py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>AttendEase Pro Institutional Attendance System • Secure Faculty Access Portal</span>
          <span className="text-[11px] text-slate-600">
            Compliant with University Academic Regulations • 75% Attendance Requirement Enforced
          </span>
        </div>
      </footer>
    </div>
  );
};
