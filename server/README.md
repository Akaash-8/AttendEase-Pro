# AttendEase Pro - PostgreSQL Backend Setup

This directory contains the complete backend service for storing faculty details, class rosters, attendance records, audit history, weekly timetable slots, holidays, and outbound email dispatch logs in **PostgreSQL**.

---

## 📁 File Structure

* **`schema.sql`**: Production PostgreSQL database schema with all tables, constraints, foreign keys, and performance indexes.
* **`db.js`**: PostgreSQL connection pool setup using `pg` with connection retry and logging.
* **`server.js`**: Express REST API server exposing endpoints for authentication, classes, students, roll call records, timetable, and holiday management.
* **`seed.js`**: Automated database migration & seeding script that populates all default university faculty, classes, students, and timetable slots.
* **`.env.example`**: Environment variable template.
* **`package.json`**: Backend dependencies and scripts.

---

## 🗄️ Database Tables Overview

| Table | Purpose |
| :--- | :--- |
| **`staff`** | Faculty & staff credentials, designations, department, assigned classes |
| **`classes`** | Academic classes, course codes, lecture halls, and instructor mappings |
| **`students`** | Enrolled student rosters, guardian contacts, aggregate attendance counts |
| **`attendance_records`** | Daily roll call per student, per class, per date (`present`, `absent`, `late`, `excused`) |
| **`attendance_sessions`** | Attendance history & audit log summaries (present/absent ratios, submission timestamps) |
| **`timetable_slots`** | Weekly timetable slots across days (Monday – Saturday) |
| **`holidays`** | Institutional holidays, festival breaks, and emergency closures |
| **`email_logs`** | History of outbound absence notices dispatched to parents/guardians |

---

## 🚀 Quick Setup Instructions

### 1. Install Backend Dependencies
Open your terminal in the `server` directory:
```bash
cd server
npm install
```

### 2. Configure Database Credentials
Create a `.env` file in the `server` directory (copy from `.env.example`):
```bash
cp .env.example .env
```
Update your credentials:
```ini
PORT=5000
PGHOST=localhost
PGPORT=5432
PGDATABASE=attendease_db
PGUSER=postgres
PGPASSWORD=your_postgres_password
```
*(Or use a cloud PostgreSQL URI such as Supabase / Neon / Render / AWS RDS by setting `DATABASE_URL=...` and `DB_SSL=true`)*.

### 3. Create the Database & Seed Data
Create the database in PostgreSQL if it doesn't exist yet:
```sql
CREATE DATABASE attendease_db;
```
Then run the automated seed script:
```bash
npm run db:seed
```
This will automatically execute `schema.sql` and populate the sample faculty, classes, student rosters, timetable, and holidays!

### 4. Start the API Server
```bash
npm start
```
The API server will be live at:
**`http://localhost:5000/api`**

---

## 📡 Key REST API Endpoints

* **Authentication**: `POST /api/auth/login`
* **Classes**: `GET /api/classes`, `GET /api/classes/:id`
* **Students**: `GET /api/students?classId=...`, `POST /api/students`, `PUT /api/students/:id`, `DELETE /api/students/:id`
* **Attendance**: 
  * `GET /api/attendance?classId=...&date=...`
  * `POST /api/attendance` (bulk saves daily roll call)
  * `GET /api/attendance/history?classId=...` (audit log history)
* **Timetable**: `GET /api/timetable`, `POST /api/timetable`, `PUT /api/timetable/:id`, `DELETE /api/timetable/:id`
* **Holidays**: `GET /api/holidays`, `POST /api/holidays`, `DELETE /api/holidays/:id`
* **Email Logs**: `GET /api/email-logs`, `POST /api/email-logs`
