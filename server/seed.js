import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { query, pool } from './db.js';
import {
  STAFF_ACCOUNTS,
  CLASSES_DATA,
  INITIAL_TIMETABLE,
  INITIAL_HOLIDAYS,
} from '../src/data/mockData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function seedDatabase() {
  console.log('--- Initializing AttendEase Pro PostgreSQL Database ---');

  try {
    // 1. Run schema.sql
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    console.log('[1/6] Applying table schemas and indexes...');
    await query(schemaSql);
    console.log('✓ Tables & indexes verified.');

    // 2. Seed Staff Accounts
    console.log('[2/6] Seeding faculty/staff profiles...');
    for (const staff of STAFF_ACCOUNTS) {
      await query(
        `INSERT INTO staff (id, staff_id, name, email, password_hash, designation, department, phone, qualification, office_room, joining_date, emergency_contact, bio, photo_url, avatar, avatar_color, assigned_class_ids)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
         ON CONFLICT (id) DO UPDATE SET
           name = EXCLUDED.name,
           email = EXCLUDED.email,
           designation = EXCLUDED.designation,
           department = EXCLUDED.department,
           phone = EXCLUDED.phone,
           qualification = EXCLUDED.qualification,
           office_room = EXCLUDED.office_room,
           photo_url = EXCLUDED.photo_url,
           assigned_class_ids = EXCLUDED.assigned_class_ids;`,
        [
          staff.id,
          staff.staffId,
          staff.name,
          staff.email,
          staff.password, // In a prod environment with bcrypt, hash this
          staff.designation,
          staff.department,
          staff.phone || null,
          staff.qualification || null,
          staff.officeRoom || null,
          staff.joiningDate || null,
          staff.emergencyContact || null,
          staff.bio || null,
          staff.photoUrl || null,
          staff.avatar,
          staff.avatarColor,
          staff.assignedClassIds,
        ]
      );
    }
    console.log(`✓ Seeded ${STAFF_ACCOUNTS.length} staff accounts.`);

    // 3. Seed Classes
    console.log('[3/6] Seeding academic classes and courses...');
    for (const [classId, cls] of Object.entries(CLASSES_DATA)) {
      await query(
        `INSERT INTO classes (id, name, course_code, course_name, department, room, schedule, instructor_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (id) DO UPDATE SET
           name = EXCLUDED.name,
           course_code = EXCLUDED.course_code,
           course_name = EXCLUDED.course_name,
           room = EXCLUDED.room,
           schedule = EXCLUDED.schedule;`,
        [
          cls.id,
          cls.name,
          cls.courseCode,
          cls.courseName,
          cls.department,
          cls.room,
          cls.schedule,
          cls.instructorId || null,
        ]
      );

      // Seed Students for this class
      for (const student of cls.students) {
        await query(
          `INSERT INTO students (id, roll_no, name, email, phone, dob, gender, blood_group, address, guardian_name, guardian_relation, guardian_phone, guardian_email, photo_url, class_id, total_classes, attended_classes)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
           ON CONFLICT (id) DO UPDATE SET
             name = EXCLUDED.name,
             roll_no = EXCLUDED.roll_no,
             email = EXCLUDED.email,
             phone = EXCLUDED.phone,
             blood_group = EXCLUDED.blood_group,
             guardian_name = EXCLUDED.guardian_name,
             guardian_phone = EXCLUDED.guardian_phone,
             guardian_email = EXCLUDED.guardian_email,
             photo_url = EXCLUDED.photo_url,
             total_classes = EXCLUDED.total_classes,
             attended_classes = EXCLUDED.attended_classes;`,
          [
            student.id,
            student.rollNo,
            student.name,
            student.email,
            student.phone || null,
            student.dob || null,
            student.gender || null,
            student.bloodGroup || null,
            student.address || null,
            student.guardianName || null,
            student.guardianRelation || null,
            student.guardianPhone || null,
            student.guardianEmail || null,
            student.photoUrl || null,
            classId,
            student.totalClasses || 40,
            student.attendedClasses || 30,
          ]
        );
      }
    }
    console.log(`✓ Seeded ${Object.keys(CLASSES_DATA).length} classes with enrolled student rosters.`);

    // 4. Seed Timetable Slots
    console.log('[4/6] Seeding weekly timetable schedule...');
    for (const slot of INITIAL_TIMETABLE) {
      await query(
        `INSERT INTO timetable_slots (id, day, start_time, end_time, class_id, course_code, subject, room, type)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         ON CONFLICT (id) DO UPDATE SET
           day = EXCLUDED.day,
           start_time = EXCLUDED.start_time,
           end_time = EXCLUDED.end_time,
           subject = EXCLUDED.subject,
           room = EXCLUDED.room,
           type = EXCLUDED.type;`,
        [
          slot.id,
          slot.day,
          slot.startTime,
          slot.endTime,
          slot.classId,
          slot.courseCode,
          slot.subject,
          slot.room,
          slot.type || 'Theory Lecture',
        ]
      );
    }
    console.log(`✓ Seeded ${INITIAL_TIMETABLE.length} weekly timetable slots.`);

    // 5. Seed Holidays
    console.log('[5/6] Seeding institutional holidays calendar...');
    for (const hol of INITIAL_HOLIDAYS) {
      await query(
        `INSERT INTO holidays (id, date, title, type, description)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (date) DO UPDATE SET
           title = EXCLUDED.title,
           type = EXCLUDED.type,
           description = EXCLUDED.description;`,
        [hol.id, hol.date, hol.title, hol.type, hol.description]
      );
    }
    console.log(`✓ Seeded ${INITIAL_HOLIDAYS.length} holidays.`);

    // 6. Seed Sample Attendance Record for Today
    console.log('[6/6] Initializing sample roll call for today...');
    const todayStr = new Date().toISOString().split('T')[0];
    const defaultStudents = CLASSES_DATA.cse_3a.students;
    for (const s of defaultStudents) {
      await query(
        `INSERT INTO attendance_records (id, class_id, student_id, attendance_date, status, remarks)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (class_id, student_id, attendance_date) DO NOTHING;`,
        [`rec_init_${s.id}`, 'cse_3a', s.id, todayStr, 'present', '']
      );
    }
    console.log('✓ Sample daily attendance verified.');

    console.log('\n======================================================');
    console.log('🎉 PostgreSQL Database successfully seeded and ready!');
    console.log('======================================================\n');
  } catch (err) {
    console.error('❌ Error during PostgreSQL database seeding:', err);
  } finally {
    await pool.end();
  }
}

seedDatabase();
