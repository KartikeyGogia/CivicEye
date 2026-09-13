import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { categoryService } from '../services/categoryService';
import { reportService } from '../services/reportService';
import MapPicker from '../components/MapPicker';
import CategoryBadge from '../components/CategoryBadge';
import {
  ShieldAlert,
  Upload,
  X,
  FileImage,
  FileVideo,
  Clock,
  Calendar,
  MapPin,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
} from 'lucide-react';
import { SAFETY_REMINDER } from '../utils/constants';

const ReportCreatePage = () => {
  const navigate = useNavigate();

  // Categories loaded dynamically from backend
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [incidentDateTime, setIncidentDateTime] = useState(() => {
    // Current local datetime string for input format YYYY-MM-DDTHH:MM
    const now = new Date();
    const tzOffset = now.getTimezoneOffset() * 60000;
    const localISOTime = new Date(now - tzOffset).toISOString().slice(0, 16);
    return localISOTime;
  });

  // Location
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [address, setAddress] = useState('');

  // Media attachments
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [filePreviews, setFilePreviews] = useState([]);

  // Submission
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  // Fetch dynamic categories
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await categoryService.getCategories();
        setCategories(res.data || []);
        if (res.data && res.data.length > 0) {
          setSelectedCategory(res.data[0]._id);
        }
      } catch (err) {
        console.error('Failed to load categories:', err);
        setFormError('Failed to load incident categories from server.');
      } finally {
        setCategoriesLoading(false);
      }
    };
    fetchCats();
  }, []);

  // Handle file selection
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    // Maximum 6 files check
    if (selectedFiles.length + files.length > 6) {
      setFormError('You can attach a maximum of 6 files per incident report.');
      return;
    }

    const updatedFiles = [...selectedFiles, ...files];
    setSelectedFiles(updatedFiles);

    // Create object URLs for previews
    const newPreviews = files.map((file) => ({
      name: file.name,
      size: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
      type: file.type.startsWith('video') ? 'video' : 'image',
      url: URL.createObjectURL(file),
      rawFile: file,
    }));

    setFilePreviews((prev) => [...prev, ...newPreviews]);
    setFormError(null);
  };

  // Remove file before submission
  const handleRemoveFile = (indexToRemove) => {
    // Revoke object URL
    if (filePreviews[indexToRemove]?.url) {
      URL.revokeObjectURL(filePreviews[indexToRemove].url);
    }
    setSelectedFiles((prev) => prev.filter((_, idx) => idx !== indexToRemove));
    setFilePreviews((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleLocationChange = (lat, lng) => {
    setLatitude(lat);
    setLongitude(lng);
    setFormError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    // Validation
    if (!title.trim()) {
      setFormError('Please enter a brief incident title.');
      return;
    }
    if (title.trim().length > 140) {
      setFormError('Incident title cannot exceed 140 characters.');
      return;
    }
    if (!description.trim()) {
      setFormError('Please provide a description of the observed incident.');
      return;
    }
    if (!selectedCategory) {
      setFormError('Please select an incident category.');
      return;
    }
    if (latitude === '' || longitude === '') {
      setFormError('Please provide the incident location using device GPS or by clicking the map.');
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('category', selectedCategory);
      formData.append('latitude', latitude);
      formData.append('longitude', longitude);
      formData.append('address', address.trim() || 'Location specified on map');
      formData.append('incidentDateTime', new Date(incidentDateTime).toISOString());

      // Append files
      selectedFiles.forEach((file) => {
        formData.append('media', file);
      });

      const res = await reportService.createReport(formData);

      if (res.success && res.data) {
        navigate(`/reports/${res.data._id}`);
      } else {
        setFormError(res.message || 'Failed to submit incident report.');
      }
    } catch (err) {
      console.error('Submission failed:', err);
      setFormError(
        err.response?.data?.message ||
          'Failed to submit report. Please check the network connection and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Report a Road Safety Incident
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Provide structured observations, photo or video evidence, and location coordinates.
        </p>
      </div>

      {/* Safety Advisory Banner */}
      <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3 text-amber-900 shadow-xs">
        <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xs space-y-1">
          <span className="font-bold block uppercase tracking-wider text-amber-800">
            Safety Reminder
          </span>
          <p className="text-amber-900/90 leading-relaxed font-medium">
            {SAFETY_REMINDER}
          </p>
          <p className="text-amber-700 text-[11px]">
            Never confront dangerous drivers, and do not handle your phone while operating a vehicle.
          </p>
        </div>
      </div>

      {/* Error alert */}
      {formError && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-3 text-rose-800 text-xs">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="font-semibold">{formError}</div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Section 1: Incident Classification */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
            <span>1. Incident Classification</span>
          </h2>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Incident Category <span className="text-rose-500">*</span>
            </label>
            <p className="text-xs text-slate-400 mb-3">
              Categories are loaded dynamically from the platform. Select the primary road-safety violation:
            </p>

            {categoriesLoading ? (
              <div className="text-xs text-slate-500 italic">
                Loading categories...
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {categories.map((cat) => {
                  const isSelected = selectedCategory === cat._id;
                  return (
                    <div
                      key={cat._id}
                      onClick={() => setSelectedCategory(cat._id)}
                      className={`p-4 rounded-2xl border cursor-pointer transition flex flex-col justify-between ${
                        isSelected
                          ? 'border-civic-600 bg-civic-50/50 ring-2 ring-civic-100'
                          : 'border-slate-200 hover:border-slate-300 bg-slate-50/30'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <CategoryBadge category={cat} size="sm" />
                        <span
                          className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                            isSelected
                              ? 'border-civic-600 bg-civic-600 text-white'
                              : 'border-slate-300'
                          }`}
                        >
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 line-clamp-2">
                        {cat.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Incident Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              maxLength={140}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Rash driving observed near main intersection"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-civic-500 focus:bg-white text-slate-800 transition"
            />
            <span className="text-[11px] text-slate-400 block text-right mt-1">
              {title.length}/140 characters
            </span>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Detailed Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what occurred, vehicle characteristics (make, model, color), road conditions, maneuvers, and relevant context..."
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-civic-500 focus:bg-white text-slate-800 transition"
            />
          </div>

          {/* Incident Date & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Approximate Incident Time <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="datetime-local"
                  required
                  value={incidentDateTime}
                  onChange={(e) => setIncidentDateTime(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-civic-500 text-slate-700"
                />
              </div>
              <span className="text-[11px] text-slate-400 mt-1 block">
                Time when incident actually occurred (distinct from submission time).
              </span>
            </div>
          </div>
        </div>

        {/* Section 2: Evidence Upload */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
            <span>2. Photo & Video Evidence</span>
          </h2>

          <div className="space-y-4">
            <div className="border-2 border-dashed border-slate-200 hover:border-civic-400 rounded-2xl p-6 text-center transition bg-slate-50/50">
              <input
                type="file"
                id="mediaUpload"
                multiple
                accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
                onChange={handleFileChange}
                className="hidden"
              />
              <label
                htmlFor="mediaUpload"
                className="cursor-pointer flex flex-col items-center justify-center space-y-2"
              >
                <div className="w-12 h-12 rounded-2xl bg-civic-50 text-civic-600 flex items-center justify-center">
                  <Upload className="w-6 h-6" />
                </div>
                <div className="text-sm font-bold text-slate-800">
                  Click to select photos or videos
                </div>
                <p className="text-xs text-slate-400 max-w-sm">
                  Supports JPEG, PNG, WebP, MP4, WebM, MOV. Up to 6 files, max 50MB per file.
                </p>
              </label>
            </div>

            {/* Selected files preview list */}
            {filePreviews.length > 0 && (
              <div className="space-y-2 pt-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Attached Files ({filePreviews.length}/6)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {filePreviews.map((preview, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 p-2.5 bg-slate-50 border border-slate-200 rounded-xl relative group"
                    >
                      <div className="w-12 h-12 rounded-lg bg-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                        {preview.type === 'image' ? (
                          <img
                            src={preview.url}
                            alt="preview"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <FileVideo className="w-6 h-6 text-purple-600" />
                        )}
                      </div>
                      <div className="overflow-hidden flex-1">
                        <span className="block text-xs font-semibold text-slate-800 truncate">
                          {preview.name}
                        </span>
                        <span className="text-[10px] text-slate-400 block">
                          {preview.size} • {preview.type}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveFile(idx)}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                        title="Remove file"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Section 3: Incident Location */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
            <span>3. Incident Location</span>
          </h2>

          <MapPicker
            latitude={latitude}
            longitude={longitude}
            address={address}
            onLocationChange={handleLocationChange}
            onAddressChange={(newAddr) => setAddress(newAddr)}
          />
        </div>

        {/* Submit Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto px-6 py-3 border border-slate-200 text-slate-600 hover:bg-slate-100 font-bold text-sm rounded-xl transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto px-8 py-3.5 bg-civic-600 hover:bg-civic-700 text-white font-bold text-sm rounded-xl shadow-md shadow-civic-600/20 hover:shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isSubmitting ? (
              'Submitting Incident Report...'
            ) : (
              <>
                <span>Submit Incident Report</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ReportCreatePage;
