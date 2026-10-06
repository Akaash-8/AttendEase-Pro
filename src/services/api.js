// API Client Service for AttendEase Pro Backend
const API_BASE = 'http://localhost:5000/api';

const handleResponse = async (res) => {
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `Request failed with status ${res.status}`);
  }
  return res.json();
};

export const api = {
  // Check if PostgreSQL server is online
  async checkHealth() {
    try {
      const res = await fetch(`${API_BASE}/health`, { signal: AbortSignal.timeout(2000) });
      return await res.json();
    } catch {
      return { status: 'offline', database: 'disconnected' };
    }
  },

  // Auth
  async login(emailOrId, password) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ emailOrId, password }),
    });
    return handleResponse(res);
  },

  // Classes
  async getClasses() {
    const res = await fetch(`${API_BASE}/classes`);
    return handleResponse(res);
  },

  async getClass(id) {
    const res = await fetch(`${API_BASE}/classes/${id}`);
    return handleResponse(res);
  },

  // Students
  async getStudents(classId) {
    const url = classId ? `${API_BASE}/students?classId=${classId}` : `${API_BASE}/students`;
    const res = await fetch(url);
    return handleResponse(res);
  },

  async addStudent(studentData) {
    const res = await fetch(`${API_BASE}/students`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(studentData),
    });
    return handleResponse(res);
  },

  async updateStudent(id, studentData) {
    const res = await fetch(`${API_BASE}/students/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(studentData),
    });
    return handleResponse(res);
  },

  async deleteStudent(id) {
    const res = await fetch(`${API_BASE}/students/${id}`, {
      method: 'DELETE',
    });
    return handleResponse(res);
  },

  // Attendance Records
  async getAttendance(classId, date) {
    const res = await fetch(`${API_BASE}/attendance?classId=${classId}&date=${date}`);
    return handleResponse(res);
  },

  async saveAttendance(classId, date, records, staffId, notes = '') {
    const res = await fetch(`${API_BASE}/attendance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ classId, date, records, staffId, notes }),
    });
    return handleResponse(res);
  },

  async getAttendanceHistory(classId) {
    const url = classId ? `${API_BASE}/attendance/history?classId=${classId}` : `${API_BASE}/attendance/history`;
    const res = await fetch(url);
    return handleResponse(res);
  },

  // Timetable
  async getTimetable() {
    const res = await fetch(`${API_BASE}/timetable`);
    return handleResponse(res);
  },

  async addTimetableSlot(slot) {
    const res = await fetch(`${API_BASE}/timetable`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(slot),
    });
    return handleResponse(res);
  },

  async updateTimetableSlot(id, slot) {
    const res = await fetch(`${API_BASE}/timetable/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(slot),
    });
    return handleResponse(res);
  },

  async deleteTimetableSlot(id) {
    const res = await fetch(`${API_BASE}/timetable/${id}`, {
      method: 'DELETE',
    });
    return handleResponse(res);
  },

  // Holidays
  async getHolidays() {
    const res = await fetch(`${API_BASE}/holidays`);
    return handleResponse(res);
  },

  async addHoliday(holiday) {
    const res = await fetch(`${API_BASE}/holidays`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(holiday),
    });
    return handleResponse(res);
  },

  async deleteHoliday(id) {
    const res = await fetch(`${API_BASE}/holidays/${id}`, {
      method: 'DELETE',
    });
    return handleResponse(res);
  },

  // Email Logs
  async getEmailLogs() {
    const res = await fetch(`${API_BASE}/email-logs`);
    return handleResponse(res);
  },

  async saveEmailLogs(logs) {
    const res = await fetch(`${API_BASE}/email-logs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ logs }),
    });
    return handleResponse(res);
  },
};
