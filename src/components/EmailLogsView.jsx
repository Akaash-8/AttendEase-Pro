import React from 'react';
import { Mail, CheckCircle2, BookOpen } from 'lucide-react';

export const EmailLogsView = ({ logs }) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
          <Mail className="w-4 h-4 text-indigo-400" /> Outbound Absence Notice Dispatch Audit Log
        </h3>
        <span className="text-xs text-slate-400">Total Dispatches: {logs.length}</span>
      </div>
      {logs.length === 0 ? (
        <div className="text-center py-12 text-slate-500 text-xs">
          No automated emails have been dispatched during this session.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-800/80 text-slate-400 font-semibold border-b border-slate-700/60 uppercase">
              <tr>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Class & Missed Topic</th>
                <th className="py-3 px-4">Recipient</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/30">
                  <td className="py-3 px-4 text-slate-400">{log.timestamp}</td>
                  <td className="py-3 px-4">
                    <div className="text-indigo-400 font-medium">{log.courseName}</div>
                    {log.className && <div className="text-slate-500 text-[11px]">{log.className}</div>}
                    {log.topicCovered && (
                      <div className="text-amber-300 text-[10px] mt-1 flex items-center gap-1 font-medium bg-amber-950/30 px-1.5 py-0.5 rounded border border-amber-800/40 w-fit">
                        <BookOpen className="w-3 h-3 text-amber-400" />
                        <span>Missed Topic: {log.topicCovered}</span>
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <div className="text-slate-200 font-medium">{log.recipientName}</div>
                    <div className="text-slate-500 text-[11px]">{log.recipientEmail}</div>
                  </td>
                  <td className="py-3 px-4 max-w-xs truncate text-slate-300" title={log.subject}>
                    {log.subject}
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1 text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded text-[11px] border border-emerald-800/60">
                      <CheckCircle2 className="w-3 h-3" /> Delivered
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
