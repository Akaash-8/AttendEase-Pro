export const exportToCSV = (
  students,
  records,
  course,
  date,
  className = '',
  facultyName = '',
  topicCovered = ''
) => {
  const metaRows = [
    `# AttendEase Pro Attendance Report`,
    `# Course: ${course}`,
    ...(className ? [`# Class / Section: ${className}`] : []),
    ...(facultyName ? [`# Instructor: ${facultyName}`] : []),
    ...(topicCovered ? [`# Class Topic Covered: ${topicCovered}`] : []),
    `# Date: ${date}`,
    `# Generated: ${new Date().toLocaleString()}`,
    '',
  ];

  const headers = [
    'Roll Number',
    'Student Name',
    'Email',
    'Guardian Name',
    'Guardian Email',
    'Daily Status',
    'Overall Attendance %',
    'Remarks'
  ];

  const rows = students.map((s) => {
    const status = records[s.id]?.status || 'unmarked';
    const remarks = records[s.id]?.remarks || '';
    const pct = s.totalClasses > 0 ? ((s.attendedClasses / s.totalClasses) * 100).toFixed(1) : '0';
    return [
      `"${s.rollNo}"`,
      `"${s.name}"`,
      `"${s.email}"`,
      `"${s.guardianName || ''}"`,
      `"${s.guardianEmail || ''}"`,
      `"${status.toUpperCase()}"`,
      `"${pct}%"`,
      `"${remarks.replace(/"/g, '""')}"`
    ];
  });

  const csvContent = [...metaRows, headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  const filePrefix = className ? `${className.replace(/[^a-zA-Z0-9_-]/g, '_')}_` : '';
  link.setAttribute('download', `Attendance_${filePrefix}${course.replace(/[^a-zA-Z0-9_-]/g, '_')}_${date}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
