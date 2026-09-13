import React, { useEffect, useState } from 'react';
import { adminService } from '../services/adminService';
import { categoryService } from '../services/categoryService';
import ReportMap from '../components/ReportMap';
import LoadingState from '../components/LoadingState';
import { Map, Filter, Layers, CheckCircle2 } from 'lucide-react';
import { REPORT_STATUSES } from '../utils/constants';

const AdminMapViewPage = () => {
  const [reports, setReports] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  useEffect(() => {
    const loadMapData = async () => {
      try {
        setLoading(true);
        const [repRes, catRes] = await Promise.all([
          adminService.getAllReports({
            category: selectedCategory || undefined,
            status: selectedStatus || undefined,
            limit: 200,
          }),
          categoryService.getCategories(),
        ]);

        setReports(repRes.data || []);
        setCategories(catRes.data || []);
      } catch (err) {
        console.error('Failed to load map data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadMapData();
  }, [selectedCategory, selectedStatus]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-50 px-2.5 py-1 rounded-md border border-purple-200">
            Geospatial Intelligence
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-2">
            Incident Geospatial Map
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Visual distribution of road safety reports plotted with GPS coordinates and status pins.
          </p>
        </div>

        {/* Legend pills */}
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
          <span className="flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-1 rounded-lg border border-blue-200">
            <span className="w-2 h-2 rounded-full bg-blue-500" /> Submitted
          </span>
          <span className="flex items-center gap-1 bg-amber-50 text-amber-700 px-2 py-1 rounded-lg border border-amber-200">
            <span className="w-2 h-2 rounded-full bg-amber-500" /> Under Review
          </span>
          <span className="flex items-center gap-1 bg-indigo-50 text-indigo-700 px-2 py-1 rounded-lg border border-indigo-200">
            <span className="w-2 h-2 rounded-full bg-indigo-500" /> Verified
          </span>
          <span className="flex items-center gap-1 bg-purple-50 text-purple-700 px-2 py-1 rounded-lg border border-purple-200">
            <span className="w-2 h-2 rounded-full bg-purple-500" /> In Progress
          </span>
          <span className="flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2 py-1 rounded-lg border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500" /> Resolved
          </span>
        </div>
      </div>

      {/* Filter Control Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-slate-700 font-semibold">
          <Filter className="w-4 h-4 text-purple-600" />
          <span>Filter Plotted Markers:</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="">All Categories ({categories.length})</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="">All Statuses</option>
            {REPORT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          {(selectedCategory || selectedStatus) && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('');
                setSelectedStatus('');
              }}
              className="text-xs text-rose-600 hover:text-rose-800 font-bold px-2 py-1"
            >
              Reset Filters
            </button>
          )}

          <span className="text-xs font-semibold text-slate-400 pl-2">
            Showing {reports.length} pinned incident{reports.length === 1 ? '' : 's'}
          </span>
        </div>
      </div>

      {/* Interactive Map */}
      {loading ? (
        <LoadingState message="Plotting incident coordinates onto map..." minHeight="min-h-[500px]" />
      ) : (
        <ReportMap reports={reports} height="h-[600px]" zoom={12} />
      )}
    </div>
  );
};

export default AdminMapViewPage;
