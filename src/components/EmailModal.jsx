import React, { useState, useEffect } from 'react';
import { X, Send, ExternalLink, BookOpen } from 'lucide-react';
import { renderTemplate, createMailtoLink } from '../utils/emailUtils';

export const EmailModal = ({
  isOpen,
  onClose,
  students,
  records,
  course,
  className = '',
  faculty,
  date,
  topic = '',
  onTopicChange,
  template,
  onSendEmails,
}) => {
  const [currentTemplate, setCurrentTemplate] = useState(template);
  const [currentTopic, setCurrentTopic] = useState(topic || '');
  const [ccGuardians, setCcGuardians] = useState(true);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    setCurrentTemplate(template);
  }, [template]);

  useEffect(() => {
    if (topic) {
      setCurrentTopic(topic);
    }
  }, [topic]);

  if (!isOpen) return null;

  const absentStudents = students.filter((s) => records[s.id]?.status === 'absent');

  const previewStudent = absentStudents[0] || {
    name: 'Sample Student',
    guardianName: 'Sample Guardian',
    email: 'student@example.edu',
    guardianEmail: 'guardian@example.com',
    attendedClasses: 30,
    totalClasses: 45,
  };

  const previewPercentage = ((previewStudent.attendedClasses / previewStudent.totalClasses) * 100).toFixed(1);

  const displayTopic = currentTopic.trim() || 'General Course Syllabus & Exercises';

  const templateVars = {
    student_name: previewStudent.name,
    guardian_name: previewStudent.guardianName,
    course_name: course,
    class_name: className,
    date,
    attendance_percentage: previewPercentage,
    topic_covered: displayTopic,
    faculty_name: faculty?.name || 'Department Faculty',
    faculty_designation: faculty?.designation || 'Course Instructor',
    department: faculty?.department || 'Department of Computer Science',
  };

  const previewSubject = renderTemplate(currentTemplate.subject, templateVars);
  const previewBody = renderTemplate(currentTemplate.body, templateVars);

  const handleSend = async () => {
    setIsSending(true);
    if (onTopicChange && currentTopic !== topic) {
      onTopicChange(currentTopic);
    }
    await onSendEmails(currentTemplate, absentStudents, displayTopic);
    setIsSending(false);
    onClose();
  };

  const mailtoLink = createMailtoLink(
    absentStudents.map((s) => s.email).join(','),
    ccGuardians ? absentStudents.map((s) => s.guardianEmail).join(',') : '',
    previewSubject,
    previewBody
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-slate-800">
          <div>
            <h3 className="text-base font-bold text-white">Send Class Absence Notifications</h3>
            <p className="text-xs text-slate-400">
              Notifying {absentStudents.length} student{absentStudents.length === 1 ? '' : 's'} flagged absent in {className || course}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto text-xs">
          {/* Topic Covered Input Card */}
          <div className="bg-indigo-950/20 border border-indigo-500/30 rounded-xl p-3.5 space-y-1.5">
            <label className="block text-slate-200 font-semibold flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-indigo-400" />
              Topic Covered in Class Today (Included in Absentee Alert)
            </label>
            <input
              type="text"
              placeholder="e.g. Binary Search Trees, AVL Balancing & Tree Rotations"
              value={currentTopic}
              onChange={(e) => {
                setCurrentTopic(e.target.value);
                if (onTopicChange) onTopicChange(e.target.value);
              }}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-100 placeholder-slate-500 outline-none focus:border-indigo-500 font-medium"
            />
            <p className="text-[11px] text-slate-400">
              This topic will replace <code className="text-indigo-300">{'{{topic_covered}}'}</code> in the email subject and message body.
            </p>
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-1">Email Subject</label>
            <input
              type="text"
              value={currentTemplate.subject}
              onChange={(e) => setCurrentTemplate({ ...currentTemplate, subject: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-1">Email Message Body</label>
            <textarea
              rows={8}
              value={currentTemplate.body}
              onChange={(e) => setCurrentTemplate({ ...currentTemplate, body: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 outline-none focus:border-indigo-500 font-mono text-[11px]"
            />
            <div className="text-[10px] text-slate-500 mt-1 flex flex-wrap gap-2">
              <span>Dynamic Tags:</span>
              <code className="text-amber-300 bg-amber-950/40 px-1 py-0.5 rounded">{'{{topic_covered}}'}</code>
              <code>{'{{student_name}}'}</code>
              <code>{'{{guardian_name}}'}</code>
              <code>{'{{course_name}}'}</code>
              <code>{'{{class_name}}'}</code>
              <code>{'{{date}}'}</code>
              <code>{'{{attendance_percentage}}'}</code>
              <code>{'{{faculty_name}}'}</code>
              <code>{'{{faculty_designation}}'}</code>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="ccGuardians"
              checked={ccGuardians}
              onChange={(e) => setCcGuardians(e.target.checked)}
              className="rounded bg-slate-800 border-slate-700 text-indigo-600 focus:ring-indigo-500"
            />
            <label htmlFor="ccGuardians" className="text-slate-300 font-medium cursor-pointer">
              CC Parent / Guardian on dispatch
            </label>
          </div>

          <div className="bg-slate-800/60 rounded-xl p-3 border border-slate-700/60">
            <div className="font-semibold text-slate-200 mb-1 flex items-center justify-between">
              <span>Live Preview ({previewStudent.name})</span>
              <a
                href={mailtoLink}
                className="text-indigo-400 hover:underline flex items-center gap-1 text-[11px]"
                target="_blank"
                rel="noreferrer"
              >
                Open in Email Client <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="text-[11px] text-slate-400 border-b border-slate-700 pb-1 mb-2">
              <strong>To:</strong> {previewStudent.email} {ccGuardians && `| CC: ${previewStudent.guardianEmail}`}
            </div>
            <p className="whitespace-pre-wrap text-slate-300 font-mono text-[11px] leading-relaxed">{previewBody}</p>
          </div>
        </div>

        <div className="p-4 border-t border-slate-800 flex items-center justify-between">
          <span className="text-[11px] text-slate-400">
            Sender: <strong className="text-slate-200">{faculty?.name || 'Faculty'}</strong>
          </span>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 text-xs"
            >
              Cancel
            </button>
            <button
              onClick={handleSend}
              disabled={isSending || absentStudents.length === 0}
              className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs flex items-center gap-1.5 disabled:opacity-50 shadow-md shadow-indigo-600/30"
            >
              <Send className="w-3.5 h-3.5" />
              {isSending ? 'Dispatching...' : `Send to ${absentStudents.length} Absentees`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
