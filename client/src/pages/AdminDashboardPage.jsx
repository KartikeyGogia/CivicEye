import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../services/adminService';
import DashboardCard from '../components/DashboardCard';
import StatusBadge from '../components/StatusBadge';
import CategoryBadge from '../components/CategoryBadge';
import LoadingState from '../components/LoadingState';
import {
  FileText,
  Clock,
  Search,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  XCircle,
  ShieldAlert,
  Map,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  CartesianGrid,
  Legend,
} from 'recharts';
import { formatDate } from '../utils/formatters';

const STATUS_COLORS = {
  Submitted: '#3b82f6',
  'Under Review': '#f59e0b',
  Verified: '#6366f1',
  'In Progress': '#a855f7',
  Resolved: '#10b981',
  Rejected: '#ef4444',
};

const AdminDashboardPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const res = await adminService.getAnalytics();
      setAnalytics(res.data);
    } catch (err) {
      console.error('Failed to load admin analytics:', err);
      setError('Could not load administrative analytics metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return <LoadingState message="Generating administrative analytics and metrics..." minHeight="min-h-[400px]" />;
  }

  if (error || !analytics) {
    return (
      <div className="p-8 text-center bg-white rounded-3xl border border-slate-200">
        <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-2" />
        <p className="text-xs text-slate-600">{error || 'No data available'}</p>
      </div>
    );
  }

  const { totalReports, statusCounts, categoryDistribution, timelineData, recentReports } = analytics;

  // Transform statusCounts for PieChart
  const pieData = Object.keys(statusCounts).map((key) => ({
    name: key,
    value: statusCounts[key],
  })).filter((item) => item.value > 0);

  // Transform categoryDistribution for BarChart
  const barData = categoryDistribution.map((item) => ({
    name: item.name,
    count: item.count,
  }));

  return (
    <div className="space-y-8 pb-12">
      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-50 px-2.5 py-1 rounded-md border border-purple-200">
            Administrator Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-2">
            Operations & Safety Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time incident distribution, verification queues, and road-safety metrics.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/admin/map"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl shadow-xs transition"
          >
            <Map className="w-4 h-4 text-purple-600" />
            <span>Interactive Map</span>
          </Link>
          <Link
            to="/admin/reports"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-xs transition"
          >
            <span>Manage All Reports</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* KPI Metric Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4">
        <DashboardCard
          title="Total Reports"
          value={totalReports}
          icon={FileText}
          color="blue"
          subtitle="All submissions"
        />
        <DashboardCard
          title="Submitted"
          value={statusCounts['Submitted']}
          icon={Clock}
          color="blue"
          subtitle="Pending intake"
        />
        <DashboardCard
          title="Under Review"
          value={statusCounts['Under Review']}
          icon={Search}
          color="amber"
          subtitle="Assigned queue"
        />
        <DashboardCard
          title="Verified"
          value={statusCounts['Verified']}
          icon={ShieldAlert}
          color="indigo"
          subtitle="Corroborated"
        />
        <DashboardCard
          title="In Progress"
          value={statusCounts['In Progress']}
          icon={TrendingUp}
          color="purple"
          subtitle="Under enforcement"
        />
        <DashboardCard
          title="Resolved"
          value={statusCounts['Resolved']}
          icon={CheckCircle2}
          color="emerald"
          subtitle="Completed"
        />
        <DashboardCard
          title="Rejected"
          value={statusCounts['Rejected']}
          icon={XCircle}
          color="rose"
          subtitle="Not qualifying"
        />
      </div>

      {/* Recharts Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Reports by Category */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900">
              Reports by Incident Category
            </h3>
            <p className="text-xs text-slate-500">
              Distribution across initial 5 categories (Rash Driving, Accident, Drunk Driving, Overspeeding, Hit-and-Run)
            </p>
          </div>

          <div className="h-64 w-full">
            {barData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      borderRadius: '0.75rem',
                      border: 'none',
                      color: '#ffffff',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No category data available yet.
              </div>
            )}
          </div>
        </div>

        {/* Chart 2: Reports by Status */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900">
              Report Status Distribution
            </h3>
            <p className="text-xs text-slate-500">
              Current operational status of submitted reports
            </p>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry) => (
                      <Cell
                        key={`cell-${entry.name}`}
                        fill={STATUS_COLORS[entry.name] || '#94a3b8'}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      borderRadius: '0.75rem',
                      border: 'none',
                      color: '#ffffff',
                      fontSize: '12px',
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    iconType="circle"
                    formatter={(val) => (
                      <span className="text-xs text-slate-600 font-medium mr-2">
                        {val}
                      </span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-xs text-slate-400">
                No status data available yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Chart 3: Incident Submissions Over Time */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Report Submissions Over Time
          </h3>
          <p className="text-xs text-slate-500">
            Daily intake volume of road-safety reports
          </p>
        </div>

        <div className="h-56 w-full">
          {timelineData && timelineData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={timelineData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0284c7" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#0284c7" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    borderRadius: '0.75rem',
                    border: 'none',
                    color: '#ffffff',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#0284c7"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#areaGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-slate-400">
              Not enough temporal submissions recorded yet.
            </div>
          )}
        </div>
      </div>

      {/* Recent Incoming Reports Table */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-6 pb-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Incoming Incident Queue
            </h3>
            <p className="text-xs text-slate-500">
              Recent road-safety incident reports awaiting administrative triage
            </p>
          </div>
          <Link
            to="/admin/reports"
            className="text-xs font-bold text-purple-600 hover:text-purple-800 flex items-center gap-1"
          >
            <span>View All Reports</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-6">Incident Title</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Reported By</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {recentReports && recentReports.length > 0 ? (
                recentReports.map((report) => (
                  <tr key={report._id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-6 font-semibold text-slate-900 max-w-xs truncate">
                      <Link
                        to={`/reports/${report._id}`}
                        className="hover:text-purple-700"
                      >
                        {report.title}
                      </Link>
                    </td>
                    <td className="py-3.5 px-4">
                      <CategoryBadge category={report.category} size="sm" />
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={report.status} size="sm" />
                    </td>
                    <td className="py-3.5 px-4 truncate max-w-[140px]">
                      {report.reportedBy?.name || 'Citizen'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {formatDate(report.createdAt)}
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <Link
                        to={`/reports/${report._id}`}
                        className="inline-flex items-center gap-1 font-bold text-purple-600 hover:text-purple-800"
                      >
                        Review <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No recent reports found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
