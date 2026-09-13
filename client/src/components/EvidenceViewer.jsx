import React, { useState } from 'react';
import {
  Image as ImageIcon,
  Video as VideoIcon,
  Maximize2,
  X,
  FileText,
  ShieldAlert,
} from 'lucide-react';
import { getMediaUrl } from '../utils/media';

const EvidenceViewer = ({ media = [] }) => {
  const [activeModalItem, setActiveModalItem] = useState(null);

  if (!media || media.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h3 className="text-base font-bold text-slate-900 mb-2">
          Evidence Attachments
        </h3>
        <div className="p-6 text-center border-2 border-dashed border-slate-200 rounded-xl">
          <ImageIcon className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-xs text-slate-500">
            No photo or video evidence was submitted with this report.
          </p>
        </div>
      </div>
    );
  }

  const images = media.filter((m) => m.type === 'image');
  const videos = media.filter((m) => m.type === 'video');

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Evidence Attachments ({media.length})
          </h3>
          <p className="text-xs text-slate-500">
            Submitted photo and video evidence for incident evaluation
          </p>
        </div>
        <div className="flex items-center gap-2">
          {images.length > 0 && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 bg-slate-100 rounded-lg text-slate-700">
              <ImageIcon className="w-3.5 h-3.5 text-civic-600" /> {images.length}{' '}
              {images.length === 1 ? 'Image' : 'Images'}
            </span>
          )}
          {videos.length > 0 && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 bg-slate-100 rounded-lg text-slate-700">
              <VideoIcon className="w-3.5 h-3.5 text-purple-600" /> {videos.length}{' '}
              {videos.length === 1 ? 'Video' : 'Videos'}
            </span>
          )}
        </div>
      </div>

      {/* Safety & Authentication Disclaimer */}
      <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs flex items-center gap-2.5">
        <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
        <span>
          Uploaded media is preserved as submitted by the reporting citizen. Evidence has not been automatically authenticated.
        </span>
      </div>

      {/* Video Players */}
      {videos.length > 0 && (
        <div className="space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Video Evidence ({videos.length})
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {videos.map((vid, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-xl border border-slate-200 bg-black aspect-video flex flex-col justify-center relative shadow-sm"
              >
                <video
                  src={getMediaUrl(vid.url)}
                  controls
                  className="w-full h-full object-contain"
                  preload="metadata"
                >
                  Your browser does not support HTML5 video streaming.
                </video>
                <div className="bg-slate-900/90 text-slate-200 text-xs px-3 py-1.5 flex items-center justify-between">
                  <span className="truncate max-w-[200px]">
                    {vid.originalName || vid.filename}
                  </span>
                  {vid.size && (
                    <span className="text-[11px] text-slate-400">
                      {(vid.size / (1024 * 1024)).toFixed(1)} MB
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Image Gallery */}
      {images.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Photo Documentation ({images.length})
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {images.map((img, idx) => (
              <div
                key={idx}
                onClick={() => setActiveModalItem(img)}
                className="group relative aspect-video sm:aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-100 cursor-pointer shadow-sm hover:shadow-md transition"
              >
                <img
                  src={getMediaUrl(img.url)}
                  alt={img.originalName || 'Incident Evidence'}
                  className="w-full h-full object-cover transition duration-300 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                  <Maximize2 className="w-5 h-5 drop-shadow" />
                </div>
                {img.originalName && (
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-2 text-[11px] text-white truncate">
                    {img.originalName}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      {activeModalItem && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 backdrop-blur-sm"
          onClick={() => setActiveModalItem(null)}
        >
          <div
            className="relative max-w-4xl max-h-[90vh] bg-slate-900 rounded-2xl overflow-hidden flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-3.5 bg-slate-800 text-white border-b border-slate-700">
              <span className="text-sm font-semibold truncate pr-4">
                {activeModalItem.originalName || 'Evidence Preview'}
              </span>
              <button
                type="button"
                onClick={() => setActiveModalItem(null)}
                className="p-1 rounded-lg hover:bg-slate-700 text-slate-300 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-2 flex items-center justify-center bg-black overflow-auto">
              <img
                src={getMediaUrl(activeModalItem.url)}
                alt="Enlarged evidence"
                className="max-h-[75vh] w-auto object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EvidenceViewer;
