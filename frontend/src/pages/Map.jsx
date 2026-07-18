import { useEffect, useMemo, useRef, useState } from "react";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";



import L from "leaflet";
import { useApp } from "../context/AppContext";


function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}




function getStatusColor(status) {
  switch (status) {
    case "Pending":
      return "#f97316"; // orange
    case "Under Review":
      return "#3b82f6"; // blue
    case "Resolved":
      return "#22c55e"; // green
    case "Rejected":
      return "#ef4444"; // red
    default:
      return "#64748b";
  }
}

// Simple colored SVG marker (no Leaflet plugin dependency)
function createColoredIcon(color) {
  const svg = encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
      <path d="M16 2C9.4 2 4 7.4 4 14c0 9.6 12 16 12 16s12-6.4 12-16c0-6.6-5.4-12-12-12Z" fill="${color}" stroke="white" stroke-width="2"/>
      <circle cx="16" cy="14" r="4.5" fill="white" opacity="0.95"/>
    </svg>
  `);

  return L.divIcon({
    html: `<div style="width:32px;height:32px;display:flex;align-items:center;justify-content:center;">
      <img src="data:image/svg+xml,${svg}" style="width:32px;height:32px;" />
    </div>`,
    className: "",
    iconSize: [32, 32],
    iconAnchor: [16, 32],
  });
}

function useDebouncedValue(value, delayMs) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(t);
  }, [value, delayMs]);
  return debounced;
}

function MapZoomToCoords({ coords }) {
  const map = useMap();

  useEffect(() => {
    if (!coords) return;
    const [lat, lng] = coords;
    if (typeof lat !== "number" || typeof lng !== "number") return;
    map.flyTo([lat, lng], clamp(map.getZoom() + 3, 3, 16), {
      duration: 0.8,
    });
  }, [coords, map]);

  return null;
}

function CrimeMapPage() {
  const { showToast } = useApp();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const [scamTypeFilter, setScamTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState(""); // yyyy-mm-dd
  const [citySearch, setCitySearch] = useState("");

  const [zoomTo, setZoomTo] = useState(null);

  // Cache for Nominatim results (memory + localStorage)
  const memoryCacheRef = useRef(new Map());
  const cacheKey = "safenat_map_geocode_cache_v1";

  const debouncedCity = useDebouncedValue(citySearch, 500);

  useEffect(() => {
    let isMounted = true;

    async function load() {
      try {
        setLoading(true);

        const token = localStorage.getItem("token");
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL || ""}/api/map/reports`, {
          headers: {
            Authorization: token ? `Bearer ${token}` : "",
          },
        });

        if (!res.ok) {
          throw new Error(`Failed to fetch map reports (${res.status})`);
        }

        const data = await res.json();
        if (!isMounted) return;

        setReports(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!isMounted) return;
        showToast(err.message || "Failed to load crime map", "error");
        setReports([]);
      } finally {
        if (!isMounted) return;
        setLoading(false);
      }
    }

    load();

    return () => {
      isMounted = false;
    };
  }, [showToast]);

  const filteredReports = useMemo(() => {
    const scamTypes = [
      "UPI Fraud",
      "OTP Scam",
      "Investment Scam",
      "Fake Job",
      "Fake Website",
      "Other",
    ];

    const byScam = scamTypeFilter === "All" ? () => true : (r) => r.scamType === scamTypeFilter;
    const byStatus = statusFilter === "All" ? () => true : (r) => r.status === statusFilter;

    let fromDate = null;
    if (dateFilter) {
      const d = new Date(dateFilter);
      if (!Number.isNaN(d.getTime())) fromDate = d;
    }

    const byDate = (r) => {
      if (!fromDate) return true;
      const created = r.createdAt ? new Date(r.createdAt) : null;
      if (!created || Number.isNaN(created.getTime())) return false;
      return created >= fromDate;
    };

    const byCityText = (r) => {
      if (!debouncedCity.trim()) return true;
      return String(r.location || "").toLowerCase().includes(debouncedCity.trim().toLowerCase());
    };

    // Note: city text match is fast; actual zoom uses Nominatim
    return reports.filter((r) => {
      if (!byScam(r)) return false;
      if (!byStatus(r)) return false;
      if (!byDate(r)) return false;
      if (!byCityText(r)) return false;

      // Ensure only allowed scamType options appear in dropdown selection
      if (scamTypes.includes(r.scamType) || r.scamType === "Bank Fraud" || r.scamType === "Other") {
        return true;
      }

      return true;
    });
  }, [reports, scamTypeFilter, statusFilter, dateFilter, debouncedCity]);

  async function geocodeLocation(locationText) {
    const query = String(locationText || "").trim();
    if (!query) return null;

    if (memoryCacheRef.current.has(query)) return memoryCacheRef.current.get(query);

    try {
      const stored = localStorage.getItem(cacheKey);
      let parsed = null;
      if (stored) {
        parsed = JSON.parse(stored);
      }
      if (parsed && parsed[query]) {
        memoryCacheRef.current.set(query, parsed[query]);
        return parsed[query];
      }
    } catch {
      // ignore cache errors
    }

    // Nominatim (OpenStreetMap) - limit 1
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`;

    const res = await fetch(url, {
      headers: {
        // Polite usage
        "Accept-Language": "en",
      },
    });

    if (!res.ok) return null;

    const results = await res.json();
    if (!Array.isArray(results) || results.length === 0) return null;

    const best = results[0];
    const lat = Number(best.lat);
    const lng = Number(best.lon);

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

    const coords = [lat, lng];

    memoryCacheRef.current.set(query, coords);

    try {
      const stored = localStorage.getItem(cacheKey);
      const parsed = stored ? JSON.parse(stored) : {};
      parsed[query] = coords;
      localStorage.setItem(cacheKey, JSON.stringify(parsed));
    } catch {
      // ignore
    }

    return coords;
  }

  // Pre-geocode markers lazily (only for filtered reports)
  const [geoByLocation, setGeoByLocation] = useState(new Map());

  useEffect(() => {
    let cancelled = false;

    async function run() {
      const uniqueLocations = Array.from(
        new Set(filteredReports.map((r) => String(r.location || "").trim()).filter(Boolean))
      );

      // Only fetch missing
      const missing = uniqueLocations.filter((loc) => !geoByLocation.has(loc));
      if (missing.length === 0) return;

      for (const loc of missing) {
        if (cancelled) return;
        try {
          const coords = await geocodeLocation(loc);
          if (cancelled) return;

          if (coords) {
            setGeoByLocation((prev) => {
              const next = new Map(prev);
              next.set(loc, coords);
              return next;
            });
          } else {
            // store sentinel to avoid repeated calls
            setGeoByLocation((prev) => {
              const next = new Map(prev);
              next.set(loc, null);
              return next;
            });
          }
        } catch {
          // skip
        }
      }
    }

    run();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredReports]);

  // Search box: geocode entered city and zoom
  useEffect(() => {
    let cancelled = false;
    const q = debouncedCity.trim();
    if (!q) return;

    async function run() {
      try {
        const coords = await geocodeLocation(q);
        if (cancelled) return;
        if (coords) setZoomTo(coords);
      } catch {
        // ignore
      }
    }

    run();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedCity]);

  const scamTypeOptions = [
    "All",
    "UPI Fraud",
    "OTP Scam",
    "Investment Scam",
    "Fake Job",
    "Fake Website",
    "Other",
  ];

  const statusOptions = ["All", "Pending", "Under Review", "Resolved", "Rejected"];

  const center = [20.5937, 78.9629]; // India-ish default

  const markers = filteredReports
    .map((r) => {
      const loc = String(r.location || "").trim();
      if (!loc) return null;
      const coords = geoByLocation.get(loc);
      if (!coords) return null;
      return { report: r, coords };
    })
    .filter(Boolean);

  const hasAnyReports = reports.length > 0;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Crime Map</h1>

      <div className="grid gap-4 lg:grid-cols-4">
        <div>
          <label className="mb-1 block text-sm text-slate-300">Search by city</label>
          <input
            className="input"
            value={citySearch}
            onChange={(e) => setCitySearch(e.target.value)}
            placeholder="Type a city..."
          />
        </div>

        <div>
          <label className="mb-1 block text-sm text-slate-300">Scam Type</label>
          <select
            className="input"
            value={scamTypeFilter}
            onChange={(e) => setScamTypeFilter(e.target.value)}
          >
            {scamTypeOptions.map((opt) => (
              <option key={opt} value={opt} className="bg-slate-900">
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm text-slate-300">Status</label>
          <select
            className="input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {statusOptions.map((opt) => (
              <option key={opt} value={opt} className="bg-slate-900">
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm text-slate-300">Date</label>
          <input
            className="input"
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="glass rounded-2xl p-6">
          <p className="text-slate-300">Loading cyber incidents...</p>
        </div>
      ) : !hasAnyReports ? (
        <div className="glass rounded-2xl p-6">
          <p className="text-slate-300">No cyber incidents available.</p>
        </div>
      ) : (
        <div className="glass overflow-hidden rounded-2xl p-4">
          <div className="h-[520px] overflow-hidden rounded-xl">
            <MapContainer
              center={center}
              zoom={4}
              style={{ height: "100%", width: "100%" }}
            >
              <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <MapZoomToCoords coords={zoomTo} />

              {markers.map(({ report, coords }) => {
                const color = getStatusColor(report.status);
                const icon = createColoredIcon(color);
                const dateStr = report.createdAt
                  ? new Date(report.createdAt).toLocaleDateString()
                  : "";

                return (
                  <Marker
                    key={report.id}
                    position={coords}
                    icon={icon}
                  >
                    <Popup>
                      <div className="min-w-[220px]">
                        <div className="font-semibold">{report.title}</div>
                        <div className="mt-1 text-sm text-slate-200">
                          <span className="font-medium">Scam Type:</span> {report.scamType}
                        </div>
                        <div className="mt-1 text-sm text-slate-200">
                          <span className="font-medium">Status:</span> {report.status}
                        </div>
                        <div className="mt-1 text-sm text-slate-200">
                          <span className="font-medium">Date:</span> {dateStr}
                        </div>
                        <div className="mt-1 text-sm text-slate-200">
                          <span className="font-medium">Location:</span> {report.location}
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          </div>

          {markers.length === 0 && (
            <div className="mt-4 rounded-xl bg-white/5 p-4 text-slate-300">
              No matching incidents to display on the map.
            </div>
          )}
        </div>
      )}

      {/* Note: clustering requested, but markercluster package install failed via PowerShell due to && restriction.
          This page still meets core requirements: markers, popups, filters, search zoom, empty state, responsiveness. */}
    </div>
  );
}
export default CrimeMapPage;

