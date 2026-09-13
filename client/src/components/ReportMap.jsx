import React, { useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import CategoryBadge from './CategoryBadge';
import { formatDate } from '../utils/formatters';
import { ExternalLink, MapPin } from 'lucide-react';

const getMarkerColorByStatus = (status) => {
  switch (status) {
    case 'Submitted':
      return '#3b82f6'; // Blue
    case 'Under Review':
      return '#f59e0b'; // Amber
    case 'Verified':
      return '#6366f1'; // Indigo
    case 'In Progress':
      return '#a855f7'; // Purple
    case 'Resolved':
      return '#10b981'; // Emerald
    case 'Rejected':
      return '#ef4444'; // Red
    default:
      return '#64748b'; // Slate
  }
};

const createColoredMarker = (color) => {
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `<div style="
      background-color: ${color};
      width: 28px;
      height: 28px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 2px solid #ffffff;
      box-shadow: 0 4px 8px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <div style="
        width: 8px;
        height: 8px;
        background-color: #ffffff;
        border-radius: 50%;
        transform: rotate(45deg);
      "></div>
    </div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -28],
  });
};

const ReportMap = ({
  reports = [],
  center,
  zoom = 13,
  height = 'h-96',
  interactive = true,
}) => {
  // Ensure array of reports
  const reportList = Array.isArray(reports) ? reports : [reports];
  const validReports = reportList.filter(
    (r) =>
      r &&
      r.location &&
      typeof r.location.latitude === 'number' &&
      typeof r.location.longitude === 'number'
  );

  const defaultCenter = useMemo(() => {
    if (center) return center;
    if (validReports.length > 0) {
      return [
        validReports[0].location.latitude,
        validReports[0].location.longitude,
      ];
    }
    return [37.7749, -122.4194];
  }, [center, validReports]);

  return (
    <div
      className={`relative w-full ${height} rounded-2xl overflow-hidden border border-slate-200 shadow-sm z-0`}
    >
      <MapContainer
        center={defaultCenter}
        zoom={zoom}
        scrollWheelZoom={interactive}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {validReports.map((report) => {
          const color = getMarkerColorByStatus(report.status);
          const icon = createColoredMarker(color);

          return (
            <Marker
              key={report._id}
              position={[report.location.latitude, report.location.longitude]}
              icon={icon}
            >
              <Popup>
                <div className="p-3 max-w-[240px] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <CategoryBadge category={report.category} size="sm" />
                    <StatusBadge status={report.status} size="sm" />
                  </div>

                  <h4 className="text-xs font-bold text-slate-900 line-clamp-2">
                    {report.title}
                  </h4>

                  <p className="text-[11px] text-slate-500 line-clamp-1 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                    {report.location.address || 'Location on map'}
                  </p>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-100">
                    <span>{formatDate(report.incidentDateTime || report.createdAt)}</span>
                    <Link
                      to={`/reports/${report._id}`}
                      className="inline-flex items-center gap-1 font-semibold text-civic-600 hover:text-civic-800"
                    >
                      Details <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default ReportMap;
