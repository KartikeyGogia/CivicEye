import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { reportService } from '../services/reportService';
import { categoryService } from '../services/categoryService';
import ReportCard from '../components/ReportCard';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import { Search, Filter, PlusCircle, FileText, SlidersHorizontal } from 'lucide-react';

const CitizenReportsPage = () => {
  const [reports, setReports] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');

  const fetchReports = async () => {
    try {
      setLoading(true);
      const [repRes, catRes] = await Promise.all([
        reportService.getReports({
          search: search || undefined,
          category: category || undefined,
          status: status || undefined,
          limit: 30,
        }),
        categoryService.getCategories(),
      ]);

      setReports(repRes.data || []);
      setCategories(catRes.data || []);
    } catch (err) {
      console.error('Failed to load reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [category, status]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchReports();
  };

  const clearFilters = () => {
    setSearch('');
    setCategory('');
    setStatus('');
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Incident Directory
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Browse verified and active road-safety incident documentation
          </p>
        </div>

        <Link
          to="/reports/new"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-civic-600 hover:bg-civic-700 text-white font-bold text-xs rounded-xl shadow-xs transition"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Report an Incident</span>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <form onSubmit={handleSearchSubmit} className="w-full md:w-96 relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by keywords, location..."
              className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-civic-500"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          </form>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="text-xs font-semibold px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-civic-500"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="text-xs font-semibold px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-civic-500"
            >
              <option value="">All Statuses</option>
              <option value="Submitted">Submitted</option>
              <option value="Under Review">Under Review</option>
              <option value="Verified">Verified</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Rejected">Rejected</option>
            </select>

            {(search || category || status) && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs text-rose-600 hover:text-rose-800 font-bold px-3 py-2 rounded-lg hover:bg-rose-50 transition"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Directory Grid */}
      <div>
        {loading ? (
          <LoadingState message="Filtering incident reports..." />
        ) : reports.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reports.map((report) => (
              <ReportCard key={report._id} report={report} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No incidents found"
            description={
              search || category || status
                ? 'No reports match your selected search or filter options. Try clearing filters.'
                : 'No incidents have been recorded in the platform yet.'
            }
            actionText="Report an Incident"
            actionLink="/reports/new"
          />
        )}
      </div>
    </div>
  );
};

export default CitizenReportsPage;
