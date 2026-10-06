-- ==============================================================================
-- AttendEase Pro - PostgreSQL Production Database Schema
-- Multi-Faculty Attendance, Roster Management, Timetable & Academic Calendar
-- ==============================================================================

-- Enable UUID extension (optional, for systems generating UUID keys)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. STAFF / FACULTY TABLE
-- Stores faculty credentials, assigned departments, and allocated classes
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS staff (
    id VARCHAR(50) PRIMARY KEY,
    staff_id VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    designation VARCHAR(150) NOT NULL,
    department VARCHAR(150) NOT NULL,
    phone VARCHAR(50),
    qualification VARCHAR(255),
    office_room VARCHAR(100),
    joining_date DATE,
    emergency_contact VARCHAR(100),
    bio TEXT,
    photo_url TEXT,
    avatar VARCHAR(10) DEFAULT 'FA',
    avatar_color VARCHAR(100) DEFAULT 'from-indigo-600 to-violet-600',
    assigned_class_ids TEXT[] DEFAULT '{}',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------------------------
-- 2. CLASSES / SECTIONS TABLE
-- Stores semester section details, room numbers, course codes, and assigned faculty
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS classes (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    course_code VARCHAR(50) NOT NULL,
    course_name VARCHAR(150) NOT NULL,
    department VARCHAR(150) NOT NULL,
    room VARCHAR(100) NOT NULL,
    schedule VARCHAR(150) NOT NULL,
    instructor_id VARCHAR(50) REFERENCES staff(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------------------------
-- 3. STUDENTS TABLE
-- Stores enrolled student roster, guardian contacts, personal details, and past attendance ratios
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS students (
    id VARCHAR(50) PRIMARY KEY,
    roll_no VARCHAR(50) NOT NULL,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL,
    phone VARCHAR(50),
    dob DATE,
    gender VARCHAR(20),
    blood_group VARCHAR(10),
    address TEXT,
    guardian_name VARCHAR(150),
    guardian_relation VARCHAR(50),
    guardian_phone VARCHAR(50),
    guardian_email VARCHAR(150),
    photo_url TEXT,
    class_id VARCHAR(50) NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    total_classes INTEGER DEFAULT 0,
    attended_classes INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_student_roll_class UNIQUE (roll_no, class_id)
);

-- ------------------------------------------------------------------------------
-- 4. ATTENDANCE DAILY RECORDS TABLE
-- Stores daily roll call status per student, per class, per date
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS attendance_records (
    id VARCHAR(50) PRIMARY KEY,
    class_id VARCHAR(50) NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    student_id VARCHAR(50) NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    attendance_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('present', 'absent', 'late', 'excused')),
    remarks TEXT DEFAULT '',
    marked_by_staff_id VARCHAR(50) REFERENCES staff(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_class_student_date UNIQUE (class_id, student_id, attendance_date)
);

-- ------------------------------------------------------------------------------
-- 5. ATTENDANCE SESSIONS AUDIT / HISTORY LOGS TABLE
-- Stores aggregate roll-call session summaries for compliance and reporting
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS attendance_sessions (
    id VARCHAR(50) PRIMARY KEY,
    class_id VARCHAR(50) NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    attendance_date DATE NOT NULL,
    marked_by_staff_id VARCHAR(50) REFERENCES staff(id) ON DELETE SET NULL,
    total_students INTEGER DEFAULT 0,
    present_count INTEGER DEFAULT 0,
    absent_count INTEGER DEFAULT 0,
    late_count INTEGER DEFAULT 0,
    excused_count INTEGER DEFAULT 0,
    notes TEXT DEFAULT '',
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_class_session_date UNIQUE (class_id, attendance_date)
);

-- ------------------------------------------------------------------------------
-- 6. TIMETABLE SCHEDULE SLOTS TABLE
-- Stores weekly class timetable schedules across days of the week
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS timetable_slots (
    id VARCHAR(50) PRIMARY KEY,
    day VARCHAR(20) NOT NULL CHECK (day IN ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday')),
    start_time VARCHAR(10) NOT NULL,
    end_time VARCHAR(10) NOT NULL,
    class_id VARCHAR(50) NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    course_code VARCHAR(50) NOT NULL,
    subject VARCHAR(150) NOT NULL,
    room VARCHAR(100) NOT NULL,
    type VARCHAR(100) DEFAULT 'Theory Lecture',
    faculty_id VARCHAR(50) REFERENCES staff(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------------------------
-- 7. HOLIDAYS & NON-INSTRUCTIONAL CALENDAR TABLE
-- Stores institutional holidays, festival vacations, and emergency closures
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS holidays (
    id VARCHAR(50) PRIMARY KEY,
    date DATE UNIQUE NOT NULL,
    title VARCHAR(150) NOT NULL,
    type VARCHAR(100) DEFAULT 'National Holiday',
    description TEXT DEFAULT '',
    created_by_staff_id VARCHAR(50) REFERENCES staff(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------------------------
-- 8. EMAIL DISPATCH AUDIT LOGS TABLE
-- Stores history of automated absentee warning notices dispatched to guardians
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS email_logs (
    id VARCHAR(50) PRIMARY KEY,
    timestamp_str VARCHAR(50) NOT NULL,
    recipient_name VARCHAR(150) NOT NULL,
    recipient_email VARCHAR(150) NOT NULL,
    guardian_email VARCHAR(150),
    course_name VARCHAR(150),
    class_name VARCHAR(150),
    subject VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'sent',
    date_marked DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------------------------
-- PERFORMANCE INDEXES
-- ------------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_students_class ON students(class_id);
CREATE INDEX IF NOT EXISTS idx_attendance_class_date ON attendance_records(class_id, attendance_date);
CREATE INDEX IF NOT EXISTS idx_attendance_student ON attendance_records(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance_records(attendance_date);
CREATE INDEX IF NOT EXISTS idx_timetable_day ON timetable_slots(day);
CREATE INDEX IF NOT EXISTS idx_timetable_class ON timetable_slots(class_id);
CREATE INDEX IF NOT EXISTS idx_holidays_date ON holidays(date);
CREATE INDEX IF NOT EXISTS idx_email_logs_date ON email_logs(date_marked);
