import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { reportService } from '../services/reportService';
import { categoryService } from '../services/categoryService';
import { useAuth } from '../context/AuthContext';
import DashboardCard from '../components/DashboardCard';
import ReportCard from '../components/ReportCard';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import {
  FileText,
  Clock,
  Search,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  ArrowRight,
  TrendingUp,
  ShieldAlert,
} from 'lucide-react';

const CitizenDashboardPage = () => {
  const { user } = useAuth();

  const [reports, setReports] = useState([]);
  const [counts, setCounts] = useState({
    total: 0,
    submitted: 0,
    underReview: 0,
    verified: 0,
    inProgress: 0,
    resolved: 0,
    rejected: 0,
  });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [reportsRes, catRes] = await Promise.all([
        reportService.getMyReports({
          status: selectedStatus || undefined,
          category: selectedCategory || undefined,
          search: searchQuery || undefined,
        }),
        categoryService.getCategories(),
      ]);

      setReports(reportsRes.data || []);
      if (reportsRes.counts) {
        setCounts(reportsRes.counts);
      }
      setCategories(catRes.data || []);
    } catch (err) {
      console.error('Failed to load citizen dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [selectedStatus, selectedCategory]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchDashboardData();
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-civic-900 text-white rounded-3xl p-6 sm:p-8 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-civic-300">
            Citizen Dashboard
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Welcome back, {user?.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
            Track and manage your submitted road safety reports, view investigation updates, and document hazardous traffic incidents.
          </p>
        </div>

        <Link
          to="/reports/new"
          className="shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-civic-500 hover:bg-civic-400 text-white font-bold text-sm rounded-2xl shadow-md transition"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Report an Incident</span>
        </Link>
      </div>

      {/* Summary Stat Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        <DashboardCard
          title="Total Reports"
          value={counts.total}
          icon={FileText}
          color="blue"
          active={selectedStatus === ''}
          onClick={() => setSelectedStatus('')}
          subtitle="All submissions"
        />
        <DashboardCard
          title="Submitted"
          value={counts.submitted}
          icon={Clock}
          color="blue"
          active={selectedStatus === 'Submitted'}
          onClick={() => setSelectedStatus('Submitted')}
          subtitle="Awaiting review"
        />
        <DashboardCard
          title="Under Review"
          value={counts.underReview}
          icon={Search}
          color="amber"
          active={selectedStatus === 'Under Review'}
          onClick={() => setSelectedStatus('Under Review')}
          subtitle="Assigned to admin"
        />
        <DashboardCard
          title="Verified"
          value={counts.verified}
          icon={ShieldAlert}
          color="indigo"
          active={selectedStatus === 'Verified'}
          onClick={() => setSelectedStatus('Verified')}
          subtitle="Evidence confirmed"
        />
        <DashboardCard
          title="In Progress"
          value={counts.inProgress}
          icon={TrendingUp}
          color="purple"
          active={selectedStatus === 'In Progress'}
          onClick={() => setSelectedStatus('In Progress')}
          subtitle="Field action"
        />
        <DashboardCard
          title="Resolved"
          value={counts.resolved}
          icon={CheckCircle2}
          color="emerald"
          active={selectedStatus === 'Resolved'}
          onClick={() => setSelectedStatus('Resolved')}
          subtitle="Case concluded"
        />
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="w-full md:w-80 relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, landmark..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-civic-500"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </form>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-civic-500"
          >
            <option value="">All Incident Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-civic-500"
          >
            <option value="">All Statuses</option>
            <option value="Submitted">Submitted</option>
            <option value="Under Review">Under Review</option>
            <option value="Verified">Verified</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Rejected">Rejected</option>
          </select>

          {(selectedCategory || selectedStatus || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('');
                setSelectedStatus('');
                setSearchQuery('');
              }}
              className="text-xs text-rose-600 hover:text-rose-800 font-semibold px-2 py-1"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Reports Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            My Submitted Incident Reports ({reports.length})
          </h2>
        </div>

        {loading ? (
          <LoadingState message="Loading your submitted reports..." />
        ) : reports.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reports.map((report) => (
              <ReportCard key={report._id} report={report} showActions={true} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="You haven't reported any incidents yet"
            description="When you observe dangerous driving, collisions, or road hazards, submit a structured incident report to alert safety administrators."
            actionText="Report an Incident"
            actionLink="/reports/new"
          />
        )}
      </div>
    </div>
  );
};

export default CitizenDashboardPage;
