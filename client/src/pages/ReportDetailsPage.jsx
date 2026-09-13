import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { reportService } from '../services/reportService';
import { adminService } from '../services/adminService';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import CategoryBadge from '../components/CategoryBadge';
import StatusTimeline from '../components/StatusTimeline';
import EvidenceViewer from '../components/EvidenceViewer';
import ReportMap from '../components/ReportMap';
import LoadingState from '../components/LoadingState';
import {
  Calendar,
  Clock,
  MapPin,
  User,
  ArrowLeft,
  Edit,
  Trash2,
  AlertCircle,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import {
  formatDateTime,
  formatDate,
  formatTime,
  formatCoordinates,
} from '../utils/formatters';
import { REPORT_STATUSES } from '../utils/constants';

const ReportDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Admin status update modal / dropdown state
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [adminFeedback, setAdminFeedback] = useState(null);

  const fetchReport = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await reportService.getReportById(id);
      setReport(res.data);
      setNewStatus(res.data.status);
    } catch (err) {
      console.error('Failed to load report:', err);
      setError(
        err.response?.data?.message ||
          'Failed to load incident report details. The report may have been deleted or the link is invalid.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this incident report? This action cannot be undone.')) {
      return;
    }
    try {
      await reportService.deleteReport(report._id);
      navigate('/dashboard');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete report.');
    }
  };

  const handleAdminStatusChange = async (e) => {
    e.preventDefault();
    if (!newStatus || newStatus === report.status) return;

    setUpdatingStatus(true);
    setAdminFeedback(null);
    try {
      const res = await adminService.updateReportStatus(
        report._id,
        newStatus,
        statusNote
      );
      setReport(res.data);
      setStatusNote('');
      setAdminFeedback({
        type: 'success',
        text: `Report status updated to ${newStatus}.`,
      });
    } catch (err) {
      setAdminFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update status.',
      });
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading incident report details..." minHeight="min-h-[400px]" />;
  }

  if (error || !report) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-800">Report Not Found</h2>
        <p className="text-xs text-slate-500 max-w-md mx-auto">{error}</p>
        <div className="pt-2">
          <Link
            to="/reports"
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition"
          >
            <ArrowLeft className="w-4 h-4" /> Return to Reports Directory
          </Link>
        </div>
      </div>
    );
  }

  const isAuthor = user && report.reportedBy && (user.id === report.reportedBy._id || user._id === report.reportedBy._id);
  const canEdit = isAuthor && ['Submitted', 'Under Review'].includes(report.status);
  const canDelete = (isAuthor && report.status === 'Submitted') || isAdmin;

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      {/* Top Breadcrumb & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition shadow-xs"
            title="Go Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <CategoryBadge category={report.category} size="sm" />
              <StatusBadge status={report.status} size="sm" />
            </div>
          </div>
        </div>

        {/* Action buttons (Edit/Delete) */}
        <div className="flex items-center gap-2">
          {canEdit && (
            <Link
              to={`/reports/${report._id}/edit`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition shadow-xs"
            >
              <Edit className="w-3.5 h-3.5 text-slate-500" /> Edit Details
            </Link>
          )}

          {canDelete && (
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-600 bg-white border border-rose-200 hover:bg-rose-50 rounded-xl transition shadow-xs"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </button>
          )}
        </div>
      </div>

      {/* Main Incident Title & Summary Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-snug">
          {report.title}
        </h1>

        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
          {report.description}
        </p>

        {/* Date & Submitter Meta Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100 text-xs">
          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px] mb-1">
              Incident Occurrence Time
            </span>
            <div className="font-semibold text-slate-800 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-civic-600" />
              <span>{formatDateTime(report.incidentDateTime || report.createdAt)}</span>
            </div>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px] mb-1">
              Submission Timestamp
            </span>
            <div className="font-semibold text-slate-800 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>{formatDateTime(report.createdAt)}</span>
            </div>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px] mb-1">
              Reported By
            </span>
            <div className="font-semibold text-slate-800 flex items-center gap-1.5 truncate">
              <User className="w-3.5 h-3.5 text-slate-500" />
              <span className="truncate">{report.reportedBy?.name || 'Verified Citizen'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Admin Quick Status Update Panel (Only visible to Administrators) */}
      {isAdmin && (
        <div className="bg-purple-50/70 border border-purple-200 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-purple-900">
            <ShieldCheck className="w-5 h-5 text-purple-700" />
            <h3 className="text-sm font-bold uppercase tracking-wider">
              Administrator Review & Status Control
            </h3>
          </div>

          {adminFeedback && (
            <div
              className={`p-3 rounded-xl text-xs font-semibold ${
                adminFeedback.type === 'success'
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  : 'bg-rose-100 text-rose-800 border border-rose-200'
              }`}
            >
              {adminFeedback.text}
            </div>
          )}

          <form onSubmit={handleAdminStatusChange} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Change Status:
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-purple-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  {REPORT_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Administrative Transition Note (Optional):
                </label>
                <input
                  type="text"
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="e.g., Assigned to Highway Patrol Sector 4..."
                  className="w-full px-3 py-2 bg-white border border-purple-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={updatingStatus || newStatus === report.status}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl transition disabled:opacity-50"
              >
                {updatingStatus ? 'Updating Status...' : 'Apply Status Update'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Grid: Status Timeline + Incident Location */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Visual Lifecycle Timeline */}
        <StatusTimeline
          currentStatus={report.status}
          statusHistory={report.statusHistory}
        />

        {/* Location Card */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-base font-bold text-slate-900">
                Incident Location
              </h3>
              <span className="text-xs font-mono font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                {formatCoordinates(
                  report.location?.latitude,
                  report.location?.longitude
                )}
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-4 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-civic-600 shrink-0" />
              <span>{report.location?.address || 'Location pinned on map'}</span>
            </p>
          </div>

          <div className="flex-1 min-h-[260px]">
            <ReportMap reports={[report]} zoom={15} height="h-full min-h-[260px]" />
          </div>
        </div>
      </div>

      {/* Evidence Attachments Section */}
      <EvidenceViewer media={report.media} />
    </div>
  );
};

export default ReportDetailsPage;
