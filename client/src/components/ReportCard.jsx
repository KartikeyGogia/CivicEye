import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Clock, Image, Video, ArrowRight } from 'lucide-react';
import StatusBadge from './StatusBadge';
import CategoryBadge from './CategoryBadge';
import { formatDate, formatRelativeTime } from '../utils/formatters';
import { getMediaUrl } from '../utils/media';

const ReportCard = ({ report, onEdit, onDelete, showActions = false }) => {
  const hasMedia = report.media && report.media.length > 0;
  const firstMedia = hasMedia ? report.media[0] : null;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col group">
      {/* Top Banner with Badges */}
      <div className="p-4 pb-3 flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/50">
        <CategoryBadge category={report.category} size="sm" />
        <StatusBadge status={report.status} size="sm" />
      </div>

      {/* Media Preview if available */}
      {firstMedia && (
        <div className="relative h-44 w-full bg-slate-900 overflow-hidden">
          {firstMedia.type === 'video' ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 bg-slate-800">
              <Video className="w-10 h-10 mb-1 text-purple-400" />
              <span className="text-xs font-medium">Video Attached</span>
            </div>
          ) : (
            <img
              src={getMediaUrl(firstMedia.url)}
              alt={report.title}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
              loading="lazy"
            />
          )}
          {report.media.length > 1 && (
            <span className="absolute bottom-2 right-2 bg-slate-950/70 text-white text-[11px] px-2 py-0.5 rounded-md font-medium backdrop-blur-xs flex items-center gap-1">
              <Image className="w-3 h-3" /> +{report.media.length - 1} more
            </span>
          )}
        </div>
      )}

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900 mb-2 line-clamp-2 group-hover:text-civic-700 transition">
            <Link to={`/reports/${report._id}`}>{report.title}</Link>
          </h3>
          <p className="text-xs text-slate-500 line-clamp-2 mb-4 leading-relaxed">
            {report.description}
          </p>
        </div>

        <div className="space-y-2 pt-3 border-t border-slate-100 text-xs text-slate-500">
          <div className="flex items-center gap-1.5 truncate">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">
              {report.location?.address || 'Pinned on map'}
            </span>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <div className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>
                Occurred: {formatDate(report.incidentDateTime || report.createdAt)}
              </span>
            </div>
            <span>{formatRelativeTime(report.createdAt)}</span>
          </div>
        </div>
      </div>

      {/* Card Footer CTA */}
      <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
        <Link
          to={`/reports/${report._id}`}
          className="text-xs font-bold text-civic-600 hover:text-civic-800 flex items-center gap-1 group/link"
        >
          <span>View Full Report</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover/link:translate-x-0.5 transition" />
        </Link>

        {showActions && (
          <div className="flex items-center gap-2">
            {onEdit && ['Submitted', 'Under Review'].includes(report.status) && (
              <button
                type="button"
                onClick={() => onEdit(report)}
                className="text-xs text-slate-600 hover:text-slate-900 font-medium px-2 py-1 rounded hover:bg-slate-200 transition"
              >
                Edit
              </button>
            )}
            {onDelete && report.status === 'Submitted' && (
              <button
                type="button"
                onClick={() => onDelete(report._id)}
                className="text-xs text-rose-600 hover:text-rose-800 font-medium px-2 py-1 rounded hover:bg-rose-50 transition"
              >
                Delete
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportCard;
