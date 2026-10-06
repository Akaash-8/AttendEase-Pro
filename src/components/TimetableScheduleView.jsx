import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  BookOpen,
  PlusCircle,
  Edit3,
  Trash2,
  Sparkles,
  Filter,
} from 'lucide-react';

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const TimetableScheduleView = ({
  timetable = [],
  availableClasses = [],
  onAddSlot,
  onEditSlot,
  onDeleteSlot,
}) => {
  const [selectedDayFilter, setSelectedDayFilter] = useState('All');
  const [selectedClassFilter, setSelectedClassFilter] = useState('All');

  const todayDay = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  // Filter slots
  const filteredSlots = timetable.filter((slot) => {
    const matchesDay = selectedDayFilter === 'All' || slot.day === selectedDayFilter;
    const matchesClass = selectedClassFilter === 'All' || slot.classId === selectedClassFilter;
    return matchesDay && matchesClass;
  });

  // Group by day of week
  const daysToDisplay = selectedDayFilter === 'All' ? DAYS_OF_WEEK : [selectedDayFilter];

  return (
    <div className="space-y-6">
      {/* Header Controls Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-400" />
              Weekly Academic Timetable
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              {filteredSlots.length} Scheduled Slots
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            View, add, or modify lecture halls, lab sessions, and time slots for assigned classes
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Class Filter */}
          <div className="flex items-center bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200">
            <Filter className="w-3.5 h-3.5 text-slate-400 mr-1.5 shrink-0" />
            <select
              value={selectedClassFilter}
              onChange={(e) => setSelectedClassFilter(e.target.value)}
              className="bg-transparent text-slate-200 text-xs outline-none cursor-pointer"
            >
              <option value="All" className="bg-slate-900">
                All Classes
              </option>
              {availableClasses.map((c) => (
                <option key={c.id} value={c.id} className="bg-slate-900">
                  {c.courseCode} - {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Add Slot Button */}
          <button
            onClick={onAddSlot}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/30 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Schedule Slot</span>
          </button>
        </div>
      </div>

      {/* Day Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        <button
          onClick={() => setSelectedDayFilter('All')}
          className={`px-3 py-1.5 rounded-lg font-medium transition-all shrink-0 ${
            selectedDayFilter === 'All'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-slate-800/80 text-slate-400 hover:text-white border border-slate-700/60'
          }`}
        >
          All Days
        </button>

        {DAYS_OF_WEEK.map((day) => {
          const isToday = day === todayDay;
          const isSelected = selectedDayFilter === day;
          const count = timetable.filter(
            (s) => s.day === day && (selectedClassFilter === 'All' || s.classId === selectedClassFilter)
          ).length;

          return (
            <button
              key={day}
              onClick={() => setSelectedDayFilter(day)}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all shrink-0 flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-800/80 text-slate-400 hover:text-white border border-slate-700/60'
              }`}
            >
              <span>{day}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  isSelected ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-700 text-slate-300'
                }`}
              >
                {count}
              </span>
              {isToday && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" title="Today" />
              )}
            </button>
          );
        })}
      </div>

      {/* Grid of Days and Slots */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {daysToDisplay.map((day) => {
          const daySlots = filteredSlots
            .filter((s) => s.day === day)
            .sort((a, b) => a.startTime.localeCompare(b.startTime));

          const isToday = day === todayDay;

          return (
            <div
              key={day}
              className={`bg-slate-900 border rounded-2xl p-4 flex flex-col justify-between shadow-lg transition-all ${
                isToday ? 'border-indigo-500/60 ring-1 ring-indigo-500/30' : 'border-slate-800'
              }`}
            >
              {/* Day Card Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-3">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-white">{day}</h4>
                  {isToday && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Today
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-slate-500">
                  {daySlots.length} class{daySlots.length === 1 ? '' : 'es'}
                </span>
              </div>

              {/* Slots List */}
              <div className="space-y-3 flex-1">
                {daySlots.length === 0 ? (
                  <div className="py-8 text-center text-slate-500 text-xs">
                    No classes scheduled for {day}.
                    <button
                      onClick={onAddSlot}
                      className="block mx-auto mt-2 text-indigo-400 hover:underline text-[11px]"
                    >
                      + Add a class slot
                    </button>
                  </div>
                ) : (
                  daySlots.map((slot) => {
                    const matchedClass = availableClasses.find((c) => c.id === slot.classId);

                    return (
                      <div
                        key={slot.id}
                        className="bg-slate-800/50 hover:bg-slate-800 border border-slate-700/60 hover:border-slate-600 rounded-xl p-3 space-y-2 transition-all group"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 font-mono text-[11px] text-indigo-400 font-semibold bg-indigo-950/40 px-2 py-0.5 rounded border border-indigo-800/60">
                            <Clock className="w-3 h-3 text-indigo-400" />
                            <span>
                              {slot.startTime} - {slot.endTime}
                            </span>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => onEditSlot(slot)}
                              className="p-1 rounded text-slate-400 hover:text-indigo-400 hover:bg-slate-700/60 transition-colors"
                              title="Edit slot details"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => onDeleteSlot(slot.id)}
                              className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-700/60 transition-colors"
                              title="Delete schedule slot"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-white text-xs">{slot.subject}</span>
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1.5">
                            <span className="px-1.5 py-0.2 rounded text-[10px] font-semibold bg-slate-700/80 text-slate-300">
                              {slot.courseCode}
                            </span>
                            {matchedClass && (
                              <span className="truncate max-w-[140px] text-slate-400">
                                {matchedClass.name}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-700/40 text-slate-400">
                          <span className="flex items-center gap-1 text-emerald-400 truncate">
                            <MapPin className="w-3 h-3" />
                            {slot.room}
                          </span>

                          <span className="text-[10px] text-slate-500 bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">
                            {slot.type}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
