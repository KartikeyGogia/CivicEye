import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { categoryService } from '../services/categoryService';
import { reportService } from '../services/reportService';
import MapPicker from '../components/MapPicker';
import LoadingState from '../components/LoadingState';
import { ArrowLeft, Save, AlertCircle } from 'lucide-react';

const ReportEditPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [address, setAddress] = useState('');
  const [incidentDateTime, setIncidentDateTime] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, repRes] = await Promise.all([
          categoryService.getCategories(),
          reportService.getReportById(id),
        ]);

        setCategories(catRes.data || []);
        const rep = repRes.data;

        setTitle(rep.title);
        setDescription(rep.description);
        setSelectedCategory(rep.category?._id || rep.category);
        if (rep.location) {
          setLatitude(rep.location.latitude);
          setLongitude(rep.location.longitude);
          setAddress(rep.location.address || '');
        }
        if (rep.incidentDateTime) {
          const date = new Date(rep.incidentDateTime);
          const tzOffset = date.getTimezoneOffset() * 60000;
          setIncidentDateTime(new Date(date - tzOffset).toISOString().slice(0, 16));
        }
      } catch (err) {
        setFormError(err.response?.data?.message || 'Failed to load report data.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setFormError('Please fill in title and description.');
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('category', selectedCategory);
      formData.append('latitude', latitude);
      formData.append('longitude', longitude);
      formData.append('address', address.trim());
      if (incidentDateTime) {
        formData.append('incidentDateTime', new Date(incidentDateTime).toISOString());
      }

      const res = await reportService.updateReport(id, formData);
      if (res.success) {
        navigate(`/reports/${id}`);
      } else {
        setFormError(res.message || 'Update failed.');
      }
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to update report.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading incident report details for editing..." />;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="text-2xl font-black text-slate-900">
          Edit Incident Report
        </h1>
      </div>

      {formError && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-3 text-rose-800 text-xs">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            Incident Category
          </label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-civic-500"
          >
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            Incident Title
          </label>
          <input
            type="text"
            required
            maxLength={140}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-civic-500"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            Description
          </label>
          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-civic-500"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            Incident Time
          </label>
          <input
            type="datetime-local"
            value={incidentDateTime}
            onChange={(e) => setIncidentDateTime(e.target.value)}
            className="w-full sm:w-72 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-civic-500"
          />
        </div>

        <div className="pt-4 border-t border-slate-100">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
            Incident Location Coordinates
          </label>
          <MapPicker
            latitude={latitude}
            longitude={longitude}
            address={address}
            onLocationChange={(lat, lng) => {
              setLatitude(lat);
              setLongitude(lng);
            }}
            onAddressChange={(addr) => setAddress(addr)}
          />
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-5 py-2.5 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 bg-civic-600 hover:bg-civic-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-xs disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{isSubmitting ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default ReportEditPage;
