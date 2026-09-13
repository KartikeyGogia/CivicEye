import React from 'react';
import { Check, Clock, AlertCircle, XCircle } from 'lucide-react';
import { formatDateTime } from '../utils/formatters';

const STATUS_STEPS = [
  { key: 'Submitted', label: 'Submitted', desc: 'Incident report logged' },
  { key: 'Under Review', label: 'Under Review', desc: 'Assigned for evidence check' },
  { key: 'Verified', label: 'Verified', desc: 'Facts and footage validated' },
  { key: 'In Progress', label: 'In Progress', desc: 'Enforcement or field response' },
  { key: 'Resolved', label: 'Resolved', desc: 'Action concluded' },
];

const StatusTimeline = ({ currentStatus, statusHistory = [] }) => {
  const isRejected = currentStatus === 'Rejected';

  // Map history events by status for note/date lookup
  const historyMap = {};
  if (Array.isArray(statusHistory)) {
    statusHistory.forEach((item) => {
      historyMap[item.status] = item;
    });
  }

  const currentStepIndex = STATUS_STEPS.findIndex((s) => s.key === currentStatus);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Report Workflow & Status Timeline
          </h3>
          <p className="text-xs text-slate-500">
            Lifecycle tracking from citizen submission through authority resolution
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-400">Current:</span>
          <span
            className={`text-xs font-bold px-2.5 py-1 rounded-full ${
              isRejected
                ? 'bg-rose-100 text-rose-800'
                : currentStatus === 'Resolved'
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-blue-100 text-blue-800'
            }`}
          >
            {currentStatus}
          </span>
        </div>
      </div>

      {isRejected ? (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-3">
          <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-bold">Report Marked as Rejected</h4>
            <p className="text-xs text-rose-700 mt-1">
              {historyMap['Rejected']?.note ||
                'This report was reviewed and marked as rejected due to non-adherence to road-safety reporting criteria or lack of corroborating evidence.'}
            </p>
            {historyMap['Rejected']?.changedAt && (
              <span className="text-[11px] text-rose-500 font-medium block mt-2">
                Action recorded: {formatDateTime(historyMap['Rejected'].changedAt)}
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
          {STATUS_STEPS.map((step, idx) => {
            const isCompleted = currentStepIndex > idx;
            const isCurrent = currentStepIndex === idx;
            const isPending = currentStepIndex < idx;
            const historyItem = historyMap[step.key];

            return (
              <div key={step.key} className="relative flex items-start group">
                {/* Timeline node icon */}
                <div
                  className={`absolute -left-6 flex items-center justify-center w-6 h-6 rounded-full text-white text-xs transition-all ${
                    isCurrent
                      ? 'bg-civic-600 ring-4 ring-civic-100 scale-110 shadow-sm'
                      : isCompleted
                      ? 'bg-emerald-500'
                      : 'bg-slate-200 text-slate-400'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  ) : isCurrent ? (
                    <Clock className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-slate-400" />
                  )}
                </div>

                {/* Content */}
                <div className="ml-3 w-full">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`text-sm font-bold ${
                        isCurrent
                          ? 'text-civic-700'
                          : isCompleted
                          ? 'text-slate-900'
                          : 'text-slate-400'
                      }`}
                    >
                      {step.label}
                    </span>
                    {historyItem?.changedAt && (
                      <span className="text-xs text-slate-400 font-medium">
                        {formatDateTime(historyItem.changedAt)}
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-xs mt-0.5 ${
                      isCurrent || isCompleted
                        ? 'text-slate-600'
                        : 'text-slate-400'
                    }`}
                  >
                    {step.desc}
                  </p>
                  {historyItem?.note && (
                    <div className="mt-2 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                      <span className="font-semibold text-slate-700">Note:</span>{' '}
                      {historyItem.note}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StatusTimeline;
