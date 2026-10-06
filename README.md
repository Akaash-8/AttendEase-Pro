# AttendEase Pro - Student Attendance Management System

A production-ready React (JSX) application for managing student attendance, sending automated email alerts to absentees & parents, and viewing defaulter analytics.

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run dev server**:
   ```bash
   npm run dev
   ```

3. **Build for production**:
   ```bash
   npm run build
   ```

## Features
- **Daily Attendance Marking**: Present, Absent, Late, Excused toggles with inline remarks.
- **Email Automation**: Compose and simulate email dispatch to absent students & guardians with variable tags.
- **Mailto Fallback**: Instant local client launch (`mailto:`) with prefilled subjects, bodies, and CCs.
- **Defaulters Analytics**: Identifies students below 75% attendance and calculates recovery class counts.
- **Export to CSV**: Download official attendance records.
