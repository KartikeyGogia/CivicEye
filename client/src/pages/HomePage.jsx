import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Eye,
  Camera,
  FileCheck2,
  Activity,
  ShieldAlert,
  ArrowRight,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Sparkles,
  Zap,
} from 'lucide-react';
import { reportService } from '../services/reportService';
import ReportCard from '../components/ReportCard';
import LoadingState from '../components/LoadingState';
import { SAFETY_REMINDER, PRODUCT_TAGLINE } from '../utils/constants';

const HomePage = () => {
  const [recentReports, setRecentReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecent = async () => {
      try {
        const res = await reportService.getReports({ limit: 3 });
        setRecentReports(res.data || []);
      } catch (err) {
        console.warn('Could not fetch recent reports:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchRecent();
  }, []);

  return (
    <div className="space-y-20 pb-12">
      {/* Hero Section */}
      <section className="relative pt-6 sm:pt-12 text-center max-w-4xl mx-auto space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-civic-50 border border-civic-200 text-civic-700 text-xs font-semibold shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-civic-500" />
          <span>Unified Road Safety Incident Reporting</span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-tight">
          See it. Report it. <br className="hidden sm:inline" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-civic-600 to-indigo-600">
            Make roads safer.
          </span>
        </h1>

        <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Civic Eye helps citizens report road-safety incidents using structured
          information, evidence, and location-aware reporting.
        </p>

        {/* Hero CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            to="/reports/new"
            className="w-full sm:w-auto px-6 py-3.5 bg-civic-600 hover:bg-civic-700 text-white font-bold text-sm rounded-2xl shadow-md shadow-civic-600/20 hover:shadow-lg transition flex items-center justify-center gap-2"
          >
            <span>Report an Incident</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/reports"
            className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-bold text-sm rounded-2xl shadow-xs transition flex items-center justify-center"
          >
            View Reports
          </Link>
        </div>

        {/* Product Positioning Quote */}
        <div className="pt-4 max-w-2xl mx-auto text-xs text-slate-400 font-medium italic border-t border-slate-100">
          "{PRODUCT_TAGLINE}"
        </div>
      </section>

      {/* 4-Step Workflow: How Civic Eye Works */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            How Civic Eye Works
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-2">
            A simple 4-step workflow connecting road observers with safety authorities
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Step 1: Witness */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col space-y-3 relative hover:border-civic-300 transition">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <Eye className="w-5 h-5" />
            </div>
            <div className="text-xs font-bold uppercase tracking-wider text-civic-600">
              Step 01
            </div>
            <h3 className="text-base font-bold text-slate-900">Witness</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Observe a road-safety incident such as rash driving, speeding, or a collision.
            </p>
          </div>

          {/* Step 2: Capture */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col space-y-3 relative hover:border-amber-300 transition">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <Camera className="w-5 h-5" />
            </div>
            <div className="text-xs font-bold uppercase tracking-wider text-amber-600">
              Step 02
            </div>
            <h3 className="text-base font-bold text-slate-900">Capture</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Collect relevant photo or video evidence when it is safe and appropriate to do so.
            </p>
          </div>

          {/* Step 3: Report */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col space-y-3 relative hover:border-indigo-300 transition">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Step 03
            </div>
            <h3 className="text-base font-bold text-slate-900">Report</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Submit structured incident classification, evidence files, and precise map location.
            </p>
          </div>

          {/* Step 4: Track */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col space-y-3 relative hover:border-emerald-300 transition">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <Activity className="w-5 h-5" />
            </div>
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              Step 04
            </div>
            <h3 className="text-base font-bold text-slate-900">Track</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Follow real-time status updates through review, validation, and administrative resolution.
            </p>
          </div>
        </div>
      </section>

      {/* Why Civic Eye: 5 Core Strengths */}
      <section className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 space-y-8 shadow-xl">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-wider text-civic-400">
            Platform Strengths
          </span>
          <h2 className="text-2xl sm:text-3xl font-black mt-1">
            Why Civic Eye Works
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-2">
            Engineered to replace unstructured complaints with objective, evidence-based workflows.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-2 p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60">
            <div className="text-civic-400 font-bold text-sm flex items-center gap-2">
              <Camera className="w-4 h-4" /> Evidence-Based
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Reports allow citizens to attach direct photo and video evidence to support their observations.
            </p>
          </div>

          <div className="space-y-2 p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60">
            <div className="text-civic-400 font-bold text-sm flex items-center gap-2">
              <MapPin className="w-4 h-4" /> Location-Aware
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Exact latitude and longitude coordinates are pinned using interactive maps or device GPS.
            </p>
          </div>

          <div className="space-y-2 p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60">
            <div className="text-civic-400 font-bold text-sm flex items-center gap-2">
              <Layers className="w-4 h-4" /> Structured
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Incident information is organized into defined fields and dynamic categories for consistent evaluation.
            </p>
          </div>

          <div className="space-y-2 p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60">
            <div className="text-civic-400 font-bold text-sm flex items-center gap-2">
              <Activity className="w-4 h-4" /> Trackable
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Citizens follow clear timeline steps from initial submission to verified status and resolution.
            </p>
          </div>

          <div className="space-y-2 p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 sm:col-span-2 lg:col-span-2">
            <div className="text-civic-400 font-bold text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> Unified Workflow
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Instead of fragmented reports on social media or email, all stakeholders work inside a single, coordinated dashboard pipeline.
            </p>
          </div>
        </div>
      </section>

      {/* Recent Incidents Section */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Recent Incident Reports
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Latest road-safety incident logs submitted by verified citizens
            </p>
          </div>
          <Link
            to="/reports"
            className="text-xs font-bold text-civic-600 hover:text-civic-800 flex items-center gap-1"
          >
            <span>Explore All Reports</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <LoadingState message="Loading recent incident reports..." />
        ) : recentReports.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recentReports.map((report) => (
              <ReportCard key={report._id} report={report} />
            ))}
          </div>
        ) : (
          <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-500 text-xs">
            No incident reports found yet. Be the first to report an incident!
          </div>
        )}
      </section>
    </div>
  );
};

export default HomePage;
