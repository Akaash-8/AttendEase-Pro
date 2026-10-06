import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { query, testConnection } from './db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// ------------------------------------------------------------------------------
// Health Check
// ------------------------------------------------------------------------------
app.get('/api/health', async (req, res) => {
  try {
    const dbHealthy = await testConnection();
    res.json({
      status: 'ok',
      service: 'AttendEase Pro PostgreSQL API',
      database: dbHealthy ? 'connected' : 'disconnected',
      time: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ status: 'error', error: err.message });
  }
});

// ------------------------------------------------------------------------------
// 1. Authentication
// ------------------------------------------------------------------------------
app.post('/api/auth/login', async (req, res) => {
  const { emailOrId, password } = req.body;
  if (!emailOrId || !password) {
    return res.status(400).json({ error: 'Email/Staff ID and password are required' });
  }

  try {
    const cleanInput = emailOrId.trim().toLowerCase();
    const result = await query(
      `SELECT id, staff_id as "staffId", name, email, password_hash, designation, department,
              avatar, avatar_color as "avatarColor", assigned_class_ids as "assignedClassIds"
       FROM staff
       WHERE (LOWER(email) = $1 OR LOWER(staff_id) = $1)
       LIMIT 1;`,
      [cleanInput]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid faculty credentials' });
    }

    const staff = result.rows[0];

    // Password comparison (direct or hash)
    if (staff.password_hash !== password) {
      return res.status(401).json({ error: 'Invalid password' });
    }

    delete staff.password_hash;
    res.json({ message: 'Login successful', staff });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ------------------------------------------------------------------------------
// 2. Classes & Rosters
// ------------------------------------------------------------------------------
app.get('/api/classes', async (req, res) => {
  try {
    const result = await query(
      `SELECT c.id, c.name, c.course_code as "courseCode", c.course_name as "courseName",
              c.department, c.room, c.schedule, c.instructor_id as "instructorId",
              COUNT(s.id)::int as "studentCount"
       FROM classes c
       LEFT JOIN students s ON c.id = s.class_id
       GROUP BY c.id
       ORDER BY c.course_code ASC;`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/classes/:id', async (req, res) => {
  try {
    const classRes = await query(
      `SELECT id, name, course_code as "courseCode", course_name as "courseName",
              department, room, schedule, instructor_id as "instructorId"
       FROM classes
       WHERE id = $1;`,
      [req.params.id]
    );

    if (classRes.rows.length === 0) {
      return res.status(404).json({ error: 'Class not found' });
    }

    const studentsRes = await query(
      `SELECT id, roll_no as "rollNo", name, email, guardian_name as "guardianName",
              guardian_email as "guardianEmail", total_classes as "totalClasses",
              attended_classes as "attendedClasses"
       FROM students
       WHERE class_id = $1
       ORDER BY roll_no ASC;`,
      [req.params.id]
    );

    const classData = classRes.rows[0];
    classData.students = studentsRes.rows;

    res.json(classData);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ------------------------------------------------------------------------------
// 3. Students
// ------------------------------------------------------------------------------
app.get('/api/students', async (req, res) => {
  const { classId } = req.query;
  try {
    const queryText = classId
      ? `SELECT id, roll_no as "rollNo", name, email, guardian_name as "guardianName",
                guardian_email as "guardianEmail", class_id as "classId",
                total_classes as "totalClasses", attended_classes as "attendedClasses"
         FROM students WHERE class_id = $1 ORDER BY roll_no ASC;`
      : `SELECT id, roll_no as "rollNo", name, email, guardian_name as "guardianName",
                guardian_email as "guardianEmail", class_id as "classId",
                total_classes as "totalClasses", attended_classes as "attendedClasses"
         FROM students ORDER BY class_id, roll_no ASC;`;

    const params = classId ? [classId] : [];
    const result = await query(queryText, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/students', async (req, res) => {
  const { rollNo, name, email, guardianName, guardianEmail, classId, totalClasses, attendedClasses } = req.body;
  if (!rollNo || !name || !email || !classId) {
    return res.status(400).json({ error: 'Roll No, Name, Email, and Class ID are required' });
  }

  try {
    const id = `std_${Date.now()}`;
    const result = await query(
      `INSERT INTO students (id, roll_no, name, email, guardian_name, guardian_email, class_id, total_classes, attended_classes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id, roll_no as "rollNo", name, email, guardian_name as "guardianName",
                 guardian_email as "guardianEmail", class_id as "classId",
                 total_classes as "totalClasses", attended_classes as "attendedClasses";`,
      [id, rollNo, name, email, guardianName || '', guardianEmail || '', classId, totalClasses || 30, attendedClasses || 0]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/students/:id', async (req, res) => {
  const { rollNo, name, email, guardianName, guardianEmail, totalClasses, attendedClasses } = req.body;
  try {
    const result = await query(
      `UPDATE students
       SET roll_no = COALESCE($1, roll_no),
           name = COALESCE($2, name),
           email = COALESCE($3, email),
           guardian_name = COALESCE($4, guardian_name),
           guardian_email = COALESCE($5, guardian_email),
           total_classes = COALESCE($6, total_classes),
           attended_classes = COALESCE($7, attended_classes),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $8
       RETURNING id, roll_no as "rollNo", name, email, guardian_name as "guardianName",
                 guardian_email as "guardianEmail", class_id as "classId",
                 total_classes as "totalClasses", attended_classes as "attendedClasses";`,
      [rollNo, name, email, guardianName, guardianEmail, totalClasses, attendedClasses, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/students/:id', async (req, res) => {
  try {
    const result = await query(`DELETE FROM students WHERE id = $1 RETURNING id;`, [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }
    res.json({ message: 'Student removed successfully', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ------------------------------------------------------------------------------
// 4. Attendance Daily Records & Audit History
// ------------------------------------------------------------------------------
app.get('/api/attendance', async (req, res) => {
  const { classId, date } = req.query;
  if (!classId || !date) {
    return res.status(400).json({ error: 'Both classId and date are required' });
  }

  try {
    const result = await query(
      `SELECT student_id as "studentId", status, remarks, attendance_date as "date"
       FROM attendance_records
       WHERE class_id = $1 AND attendance_date = $2;`,
      [classId, date]
    );

    // Map into object format: { [studentId]: { studentId, status, remarks } }
    const recordsMap = {};
    result.rows.forEach((row) => {
      recordsMap[row.studentId] = {
        studentId: row.studentId,
        status: row.status,
        remarks: row.remarks || '',
      };
    });

    res.json(recordsMap);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/attendance', async (req, res) => {
  const { classId, date, records, staffId, notes } = req.body;
  if (!classId || !date || !records) {
    return res.status(400).json({ error: 'classId, date, and records dictionary are required' });
  }

  try {
    let presentCount = 0;
    let absentCount = 0;
    let lateCount = 0;
    let excusedCount = 0;

    for (const [studentId, rec] of Object.entries(records)) {
      const status = rec.status || 'present';
      const remarks = rec.remarks || '';

      if (status === 'present') presentCount++;
      else if (status === 'absent') absentCount++;
      else if (status === 'late') lateCount++;
      else if (status === 'excused') excusedCount++;

      const recordId = `att_${classId}_${studentId}_${date}`;

      await query(
        `INSERT INTO attendance_records (id, class_id, student_id, attendance_date, status, remarks, marked_by_staff_id, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP)
         ON CONFLICT (class_id, student_id, attendance_date) DO UPDATE SET
           status = EXCLUDED.status,
           remarks = EXCLUDED.remarks,
           marked_by_staff_id = EXCLUDED.marked_by_staff_id,
           updated_at = CURRENT_TIMESTAMP;`,
        [recordId, classId, studentId, date, status, remarks, staffId || null]
      );
    }

    // Record session audit summary
    const totalStudents = Object.keys(records).length;
    const sessionId = `sess_${classId}_${date}`;
    await query(
      `INSERT INTO attendance_sessions (id, class_id, attendance_date, marked_by_staff_id, total_students,
                                        present_count, absent_count, late_count, excused_count, notes, submitted_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, CURRENT_TIMESTAMP)
       ON CONFLICT (class_id, attendance_date) DO UPDATE SET
         total_students = EXCLUDED.total_students,
         present_count = EXCLUDED.present_count,
         absent_count = EXCLUDED.absent_count,
         late_count = EXCLUDED.late_count,
         excused_count = EXCLUDED.excused_count,
         notes = EXCLUDED.notes,
         submitted_at = CURRENT_TIMESTAMP;`,
      [sessionId, classId, date, staffId || null, totalStudents, presentCount, absentCount, lateCount, excusedCount, notes || '']
    );

    res.json({
      message: 'Attendance records successfully saved to PostgreSQL',
      classId,
      date,
      summary: { totalStudents, presentCount, absentCount, lateCount, excusedCount },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/attendance/history', async (req, res) => {
  const { classId } = req.query;
  try {
    const queryText = classId
      ? `SELECT id, class_id as "classId", attendance_date as "date",
                total_students as "totalStudents", present_count as "presentCount",
                absent_count as "absentCount", late_count as "lateCount",
                excused_count as "excusedCount", notes, submitted_at as "submittedAt"
         FROM attendance_sessions
         WHERE class_id = $1
         ORDER BY attendance_date DESC;`
      : `SELECT id, class_id as "classId", attendance_date as "date",
                total_students as "totalStudents", present_count as "presentCount",
                absent_count as "absentCount", late_count as "lateCount",
                excused_count as "excusedCount", notes, submitted_at as "submittedAt"
         FROM attendance_sessions
         ORDER BY attendance_date DESC;`;

    const params = classId ? [classId] : [];
    const result = await query(queryText, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ------------------------------------------------------------------------------
// 5. Timetable Schedule
// ------------------------------------------------------------------------------
app.get('/api/timetable', async (req, res) => {
  try {
    const result = await query(
      `SELECT id, day, start_time as "startTime", end_time as "endTime",
              class_id as "classId", course_code as "courseCode",
              subject, room, type
       FROM timetable_slots
       ORDER BY day, start_time ASC;`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/timetable', async (req, res) => {
  const { id, day, startTime, endTime, classId, courseCode, subject, room, type } = req.body;
  try {
    const slotId = id || `slot_${Date.now()}`;
    const result = await query(
      `INSERT INTO timetable_slots (id, day, start_time, end_time, class_id, course_code, subject, room, type)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id, day, start_time as "startTime", end_time as "endTime",
                 class_id as "classId", course_code as "courseCode",
                 subject, room, type;`,
      [slotId, day, startTime, endTime, classId, courseCode, subject, room, type || 'Theory Lecture']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/timetable/:id', async (req, res) => {
  const { day, startTime, endTime, classId, courseCode, subject, room, type } = req.body;
  try {
    const result = await query(
      `UPDATE timetable_slots
       SET day = COALESCE($1, day),
           start_time = COALESCE($2, start_time),
           end_time = COALESCE($3, end_time),
           class_id = COALESCE($4, class_id),
           course_code = COALESCE($5, course_code),
           subject = COALESCE($6, subject),
           room = COALESCE($7, room),
           type = COALESCE($8, type)
       WHERE id = $9
       RETURNING id, day, start_time as "startTime", end_time as "endTime",
                 class_id as "classId", course_code as "courseCode",
                 subject, room, type;`,
      [day, startTime, endTime, classId, courseCode, subject, room, type, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Timetable slot not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/timetable/:id', async (req, res) => {
  try {
    const result = await query(`DELETE FROM timetable_slots WHERE id = $1 RETURNING id;`, [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Timetable slot not found' });
    }
    res.json({ message: 'Slot deleted successfully', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ------------------------------------------------------------------------------
// 6. Holidays Calendar
// ------------------------------------------------------------------------------
app.get('/api/holidays', async (req, res) => {
  try {
    const result = await query(
      `SELECT id, to_char(date, 'YYYY-MM-DD') as "date", title, type, description
       FROM holidays
       ORDER BY date ASC;`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/holidays', async (req, res) => {
  const { id, date, title, type, description } = req.body;
  if (!date || !title) {
    return res.status(400).json({ error: 'Date and Title are required' });
  }

  try {
    const holId = id || `hol_${Date.now()}`;
    const result = await query(
      `INSERT INTO holidays (id, date, title, type, description)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (date) DO UPDATE SET
         title = EXCLUDED.title,
         type = EXCLUDED.type,
         description = EXCLUDED.description
       RETURNING id, to_char(date, 'YYYY-MM-DD') as "date", title, type, description;`,
      [holId, date, title, type || 'National Holiday', description || '']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/holidays/:id', async (req, res) => {
  try {
    const result = await query(`DELETE FROM holidays WHERE id = $1 RETURNING id;`, [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Holiday not found' });
    }
    res.json({ message: 'Holiday deleted successfully', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ------------------------------------------------------------------------------
// 7. Email Dispatch Audit Logs
// ------------------------------------------------------------------------------
app.get('/api/email-logs', async (req, res) => {
  try {
    const result = await query(
      `SELECT id, timestamp_str as "timestamp", recipient_name as "recipientName",
              recipient_email as "recipientEmail", guardian_email as "guardianEmail",
              course_name as "courseName", class_name as "className",
              subject, status, to_char(date_marked, 'YYYY-MM-DD') as "dateMarked",
              created_at as "createdAt"
       FROM email_logs
       ORDER BY created_at DESC
       LIMIT 100;`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/email-logs', async (req, res) => {
  const { logs } = req.body;
  if (!Array.isArray(logs)) {
    return res.status(400).json({ error: 'logs array is required' });
  }

  try {
    const inserted = [];
    for (const log of logs) {
      const id = log.id || `log_${Date.now()}`;
      const resLog = await query(
        `INSERT INTO email_logs (id, timestamp_str, recipient_name, recipient_email, guardian_email,
                                 course_name, class_name, subject, status, date_marked)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         RETURNING id;`,
        [
          id,
          log.timestamp || new Date().toLocaleTimeString(),
          log.recipientName,
          log.recipientEmail,
          log.guardianEmail || '',
          log.courseName || '',
          log.className || '',
          log.subject,
          log.status || 'sent',
          log.dateMarked || new Date().toISOString().split('T')[0],
        ]
      );
      inserted.push(resLog.rows[0].id);
    }
    res.status(201).json({ message: `Saved ${inserted.length} email logs to PostgreSQL`, ids: inserted });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ------------------------------------------------------------------------------
// Start Server
// ------------------------------------------------------------------------------
app.listen(PORT, async () => {
  console.log(`=======================================================`);
  console.log(`🚀 AttendEase Pro PostgreSQL Server running on port ${PORT}`);
  console.log(`   API Base URL: http://localhost:${PORT}/api`);
  console.log(`=======================================================`);
  await testConnection();
});
