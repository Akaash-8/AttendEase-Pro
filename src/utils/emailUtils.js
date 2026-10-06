export const renderTemplate = (template, vars) => {
  return template
    .replace(/{{student_name}}/g, vars.student_name || '')
    .replace(/{{guardian_name}}/g, vars.guardian_name || '')
    .replace(/{{course_name}}/g, vars.course_name || '')
    .replace(/{{class_name}}/g, vars.class_name || '')
    .replace(/{{date}}/g, vars.date || '')
    .replace(/{{attendance_percentage}}/g, vars.attendance_percentage || '')
    .replace(/{{topic_covered}}/g, vars.topic_covered || 'General Course Syllabus')
    .replace(/{{faculty_name}}/g, vars.faculty_name || '')
    .replace(/{{faculty_designation}}/g, vars.faculty_designation || '')
    .replace(/{{department}}/g, vars.department || '');
};

export const createMailtoLink = (to, cc, subject, body) => {
  const params = new URLSearchParams();
  if (cc) params.append('cc', cc);
  params.append('subject', subject);
  params.append('body', body);
  return `mailto:${encodeURIComponent(to)}?${params.toString().replace(/\+/g, '%20')}`;
};
