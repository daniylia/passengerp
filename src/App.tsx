import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { APIProvider, useMapsLibrary } from '@vis.gl/react-google-maps';
import {
  AlertTriangle,
  ArrowUpDown,
  Camera,
  CheckCircle2,
  Crosshair,
  ExternalLink,
  Info,
  Loader2,
  Navigation,
  Route as RouteIcon,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import { PlaceSearchInput, type SelectedLocation } from './components/PlaceSearchInput';
import {
  RouteAndCameraMap,
  type ComputedRouteSummary,
} from './components/RouteAndCameraMap';
import {
  CAMERA_TYPE_META,
  SINGAPORE_SPEED_CAMERAS,
  type SpeedCamera,
  type SpeedCameraType,
} from './data/speedCameras';
import {
  formatDistanceKm,
  formatDurationMillis,
  isQuotaError,
  type LatLngPoint,
} from './utils/routeGeometry';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '';

const ALL_CAMERA_TYPES: SpeedCameraType[] = [
  'Fixed Speed Camera',
  'Tunnel Speed Camera',
  'Average Speed Camera',
  'Mobile Speed Camera',
  'Police Speed Laser Camera',
];

const INITIAL_TYPE_FILTERS: Record<SpeedCameraType, boolean> = {
  'Fixed Speed Camera': true,
  'Tunnel Speed Camera': true,
  'Average Speed Camera': true,
  'Mobile Speed Camera': true,
  'Police Speed Laser Camera': true,
};

const QUICK_ROUTE_PRESETS = [
  {
    id: 'mbs-changi',
    label: 'Marina Bay to Changi Airport',
    originQuery: 'Marina Bay Sands, Singapore',
    destinationQuery: 'Changi Airport Terminal 3, Singapore',
  },
  {
    id: 'jurong-woodlands',
    label: 'Jurong East to Woodlands',
    originQuery: 'Jurong East MRT Station, Singapore',
    destinationQuery: 'Woodlands Checkpoint, Singapore',
  },
  {
    id: 'orchard-tmcr',
    label: 'Orchard to Tanah Merah Coast',
    originQuery: 'ION Orchard, Singapore',
    destinationQuery: 'Tanah Merah Coast Road, Singapore',
  },
];

function isInsideSingapore(pt: LatLngPoint): boolean {
  return pt.lat >= 1.13 && pt.lat <= 1.49 && pt.lng >= 103.58 && pt.lng <= 104.12;
}

function SpeedWatchWorkspace({
  quotaExceeded,
}: {
  quotaExceeded: boolean;
}) {
  const placesLib = useMapsLibrary('places');

  const [origin, setOrigin] = useState<SelectedLocation | null>(null);
  const [destination, setDestination] = useState<SelectedLocation | null>(null);
  const [userGpsCoords, setUserGpsCoords] = useState<LatLngPoint | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsNotice, setGpsNotice] = useState<{
    tone: 'info' | 'warning' | 'error';
    text: string;
  } | null>(null);

  const [toleranceMeters, setToleranceMeters] = useState<number>(120);
  const [activeTypeFilters, setActiveTypeFilters] =
    useState<Record<SpeedCameraType, boolean>>(INITIAL_TYPE_FILTERS);
  const [sidebarView, setSidebarView] = useState<'route' | 'directory'>('route');
  const [directorySearch, setDirectorySearch] = useState('');
  const [showAllIslandCameras, setShowAllIslandCameras] = useState(false);
  const [showTrafficLayer, setShowTrafficLayer] = useState(false);
  const [showNoticeModal, setShowNoticeModal] = useState(false);

  const [computedRoutes, setComputedRoutes] = useState<ComputedRouteSummary[]>([]);
  const [selectedRouteIndex, setSelectedRouteIndex] = useState(0);
  const [routingLoading, setRoutingLoading] = useState(false);
  const [routingError, setRoutingError] = useState<string | null>(null);
  const [presetLoadingId, setPresetLoadingId] = useState<string | null>(null);

  const [selectedCameraId, setSelectedCameraId] = useState<string | null>(null);
  const [cameraFocusTick, setCameraFocusTick] = useState(0);
  const [routeTriggerTick, setRouteTriggerTick] = useState(0);

  const originInputContainerRef = useRef<HTMLDivElement | null>(null);

  const handleRequestGps = useCallback(() => {
    if (!navigator.geolocation) {
      setGpsNotice({
        tone: 'error',
        text: 'Geolocation is not supported by your browser. Enter a Singapore starting point manually.',
      });
      return;
    }

    setGpsLoading(true);
    setGpsNotice(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords: LatLngPoint = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setUserGpsCoords(coords);
        setGpsLoading(false);

        if (!isInsideSingapore(coords)) {
          setGpsNotice({
            tone: 'warning',
            text: `Detected GPS (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}) is outside Singapore. Choose a Singapore starting point or test a sample route below.`,
          });
          return;
        }

        setOrigin({
          label: `Current Location (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`,
          coords,
          source: 'gps',
        });
        setGpsNotice({
          tone: 'info',
          text: 'Current Singapore GPS position locked as your route origin.',
        });
      },
      (err) => {
        setGpsLoading(false);
        const msg =
          err.code === err.PERMISSION_DENIED
            ? 'Location access was declined. Type any Singapore road, MRT, or postal code as your origin.'
            : 'Unable to determine your GPS position. Please enter your Singapore starting point manually.';
        setGpsNotice({ tone: 'error', text: msg });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  }, []);

  const handleLoadPreset = useCallback(
    async (preset: (typeof QUICK_ROUTE_PRESETS)[number]) => {
      if (!placesLib) return;
      setPresetLoadingId(preset.id);
      setRoutingError(null);
      setGpsNotice(null);

      try {
        const [originRes, destRes] = await Promise.all([
          placesLib.Place.searchByText({
            textQuery: preset.originQuery,
            fields: ['displayName', 'formattedAddress', 'location'],
            region: 'sg',
            maxResultCount: 1,
          }),
          placesLib.Place.searchByText({
            textQuery: preset.destinationQuery,
            fields: ['displayName', 'formattedAddress', 'location'],
            region: 'sg',
            maxResultCount: 1,
          }),
        ]);

        const origPlace = originRes.places?.[0];
        const destPlace = destRes.places?.[0];

        if (origPlace?.location && destPlace?.location) {
          setOrigin({
            label: origPlace.displayName || preset.originQuery,
            address: origPlace.formattedAddress ?? undefined,
            coords: {
              lat: origPlace.location.lat(),
              lng: origPlace.location.lng(),
            },
            source: 'places',
          });
          setDestination({
            label: destPlace.displayName || preset.destinationQuery,
            address: destPlace.formattedAddress ?? undefined,
            coords: {
              lat: destPlace.location.lat(),
              lng: destPlace.location.lng(),
            },
            source: 'places',
          });
          setSelectedRouteIndex(0);
          setSelectedCameraId(null);
          setSidebarView('route');
        } else {
          setRoutingError('Could not resolve preset locations. Try searching manually.');
        }
      } catch (err: unknown) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setRoutingError('Unable to load sample route right now.');
      } finally {
        setPresetLoadingId(null);
      }
    },
    [placesLib]
  );

  const handleSwapEndpoints = () => {
    const prevOrigin = origin;
    setOrigin(destination);
    setDestination(prevOrigin);
    setSelectedRouteIndex(0);
    setSelectedCameraId(null);
  };

  const handleToggleCameraType = (type: SpeedCameraType) => {
    setActiveTypeFilters((prev) => ({
      ...prev,
      [type]: !prev[type],
    }));
  };

  const handleEnableAllTypes = () => {
    setActiveTypeFilters(INITIAL_TYPE_FILTERS);
  };

  const activeTypeCount = useMemo(
    () => ALL_CAMERA_TYPES.filter((t) => activeTypeFilters[t]).length,
    [activeTypeFilters]
  );

  const activeRoute = computedRoutes[selectedRouteIndex] ?? computedRoutes[0] ?? null;

  const filteredRouteMatches = useMemo(() => {
    if (!activeRoute) return [];
    return activeRoute.cameraMatches.filter((m) => activeTypeFilters[m.camera.type]);
  }, [activeRoute, activeTypeFilters]);

  const filteredDirectoryCameras = useMemo(() => {
    const q = directorySearch.trim().toLowerCase();
    return SINGAPORE_SPEED_CAMERAS.filter((cam) => {
      if (!activeTypeFilters[cam.type]) return false;
      if (!q) return true;
      return (
        cam.location.toLowerCase().includes(q) ||
        cam.type.toLowerCase().includes(q) ||
        cam.roadCategory.toLowerCase().includes(q)
      );
    });
  }, [activeTypeFilters, directorySearch]);

  const handleSelectCameraRow = (camera: SpeedCamera) => {
    setSelectedCameraId(camera.id);
    setCameraFocusTick((t) => t + 1);
  };

  const handleRoutesComputed = useCallback((routes: ComputedRouteSummary[]) => {
    setComputedRoutes(routes);
    setSelectedRouteIndex((prev) => (prev < routes.length ? prev : 0));
  }, []);

  const handleRoutingStatusChange = useCallback((loading: boolean, error: string | null) => {
    setRoutingLoading(loading);
    setRoutingError(error);
  }, []);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-950 text-slate-100">
      {/* Case A Quota Banner */}
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm shrink-0">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Three-Zone Single-Row Top Header */}
      <header className="flex items-center justify-between gap-8 border-b border-slate-800 bg-slate-900 px-5 py-3 shrink-0">
        {/* Zone 1: Brand logo */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setSidebarView('route');
          }}
          aria-label="Passenger Princess"
          className="inline-flex items-center shrink-0"
        >
          <img
            src={`${import.meta.env.BASE_URL}assets/aistudio/Passenger_Princess_Crown_Logo_cbd93d00.png`}
            alt="Passenger Princess"
            className="h-11 w-auto object-contain select-none"
          />
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
          <button
            type="button"
            onClick={() => setSidebarView('route')}
            className={`transition-colors whitespace-nowrap shrink-0 ${
              sidebarView === 'route'
                ? 'text-white underline underline-offset-8 decoration-2 decoration-sky-500'
                : 'hover:text-white'
            }`}
          >
            Route Scanner
          </button>
          <button
            type="button"
            onClick={() => setSidebarView('directory')}
            className={`transition-colors whitespace-nowrap shrink-0 ${
              sidebarView === 'directory'
                ? 'text-white underline underline-offset-8 decoration-2 decoration-sky-500'
                : 'hover:text-white'
            }`}
          >
            All Cameras
          </button>
          <button
            type="button"
            onClick={() => setShowTrafficLayer((v) => !v)}
            className={`transition-colors whitespace-nowrap shrink-0 ${
              showTrafficLayer
                ? 'text-sky-400 underline underline-offset-8 decoration-2 decoration-sky-500'
                : 'hover:text-white'
            }`}
          >
            {showTrafficLayer ? 'Traffic On' : 'Live Traffic'}
          </button>
          <button
            type="button"
            onClick={() => setShowNoticeModal(true)}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            SPF Source
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleRequestGps}
            disabled={gpsLoading}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {gpsLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Crosshair className="h-3.5 w-3.5" />
            )}
            Use My Location
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <main className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-[430px_1fr]">
        {/* Left Control & Camera Panel */}
        <aside className="relative z-20 flex flex-col min-h-0 border-b lg:border-b-0 lg:border-r border-slate-800 bg-slate-900 max-h-[52vh] lg:max-h-none">
          {/* Route Planner Section */}
          <div className="relative z-30 p-4 sm:p-5 border-b border-slate-800 space-y-3 shrink-0 bg-slate-900">
            <div ref={originInputContainerRef} className="space-y-2.5">
              <PlaceSearchInput
                id="origin-input"
                label="Starting Location"
                placeholder="Search Singapore address, MRT, or use GPS"
                value={origin}
                onSelect={(loc) => {
                  setOrigin(loc);
                  setSelectedRouteIndex(0);
                  setSelectedCameraId(null);
                  setGpsNotice(null);
                }}
                showGpsButton
                onRequestGps={handleRequestGps}
                gpsLoading={gpsLoading}
                markerBadge="A"
              />

              <div className="flex items-center justify-between gap-3">
                <div className="h-px flex-1 bg-slate-800" />
                <button
                  type="button"
                  onClick={handleSwapEndpoints}
                  disabled={!origin && !destination}
                  title="Swap origin and destination"
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white disabled:opacity-40 transition-colors whitespace-nowrap"
                >
                  <ArrowUpDown className="h-3 w-3" />
                  Swap
                </button>
                <div className="h-px flex-1 bg-slate-800" />
              </div>

              <PlaceSearchInput
                id="destination-input"
                label="Destination"
                placeholder="Where are you driving to in Singapore?"
                value={destination}
                onSelect={(loc) => {
                  setDestination(loc);
                  setSelectedRouteIndex(0);
                  setSelectedCameraId(null);
                }}
                markerBadge="B"
              />
            </div>

            {/* GPS Status Notice */}
            {gpsNotice && (
              <div
                className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
                  gpsNotice.tone === 'error'
                    ? 'border-red-900/70 bg-red-950/60 text-red-200'
                    : gpsNotice.tone === 'warning'
                    ? 'border-amber-900/70 bg-amber-950/60 text-amber-200'
                    : 'border-sky-900/70 bg-sky-950/60 text-sky-200'
                }`}
              >
                {gpsNotice.tone === 'info' ? (
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-400" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                )}
                <span className="flex-1 leading-relaxed">{gpsNotice.text}</span>
                <button
                  type="button"
                  onClick={() => setGpsNotice(null)}
                  aria-label="Dismiss notice"
                  className="text-current opacity-70 hover:opacity-100"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Corridor Sensitivity & Scan Button */}
            <div className="flex items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-lg">
                {[
                  { value: 60, label: '60m' },
                  { value: 120, label: '120m' },
                  { value: 250, label: '250m' },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setToleranceMeters(opt.value)}
                    title={`Match cameras within ${opt.value} meters of route`}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap tabular-nums ${
                      toleranceMeters === opt.value
                        ? 'bg-slate-800 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={!origin || !destination || routingLoading}
                onClick={() => setRouteTriggerTick((t) => t + 1)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-500 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {routingLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RouteIcon className="h-3.5 w-3.5" />
                )}
                {routingLoading ? 'Scanning...' : 'Scan Route'}
              </button>
            </div>
          </div>

          {/* Route Summary & Tabs */}
          <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-2.5 border-b border-slate-800 bg-slate-950/60 shrink-0">
            <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setSidebarView('route')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap tabular-nums ${
                  sidebarView === 'route'
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                On Route ({activeRoute ? filteredRouteMatches.length : 0})
              </button>
              <button
                type="button"
                onClick={() => setSidebarView('directory')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap tabular-nums ${
                  sidebarView === 'directory'
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                All Island ({filteredDirectoryCameras.length})
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowNoticeModal(true)}
              className="md:hidden inline-flex items-center gap-1 text-xs font-medium text-slate-300 hover:text-white"
            >
              <Info className="h-3.5 w-3.5" />
              SPF Info
            </button>
          </div>

          {/* Interactive Camera Type Filters */}
          <div className="px-4 sm:px-5 py-2.5 shrink-0">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              <button
                type="button"
                onClick={handleEnableAllTypes}
                className={`px-2.5 py-1 rounded-md border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTypeCount === ALL_CAMERA_TYPES.length
                    ? 'border-sky-500 bg-sky-600 text-white'
                    : 'border-slate-700 bg-slate-950 text-slate-300 hover:text-white'
                }`}
              >
                All Types
              </button>
              {ALL_CAMERA_TYPES.map((type) => {
                const meta = CAMERA_TYPE_META[type];
                const active = activeTypeFilters[type];
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handleToggleCameraType(type)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-slate-600 bg-slate-800 text-slate-100'
                        : 'border-slate-800 bg-slate-950 text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: meta.colorHex, opacity: active ? 1 : 0.35 }}
                    />
                    {meta.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scrollable Results List */}
          <div className="flex-1 min-h-0 overflow-y-auto">
            {sidebarView === 'route' ? (
              <div className="p-4 sm:p-5 space-y-4">
                {routingError && (
                  <div className="rounded-lg border border-red-900/70 bg-red-950/60 px-3.5 py-3 text-xs text-red-200">
                    {routingError}
                  </div>
                )}

                {routingLoading && (
                  <div className="space-y-2.5">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="h-16 rounded-lg border border-slate-800 bg-slate-800/50 animate-pulse"
                      />
                    ))}
                  </div>
                )}

                {/* Route Alternative Cards */}
                {!routingLoading && computedRoutes.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-medium text-slate-400">
                      {computedRoutes.length === 1
                        ? 'Computed Driving Route'
                        : `${computedRoutes.length} Route Options Found`}
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {computedRoutes.map((route, idx) => {
                        const isSelected = idx === selectedRouteIndex;
                        const matchCount = route.cameraMatches.filter(
                          (m) => activeTypeFilters[m.camera.type]
                        ).length;
                        return (
                          <button
                            key={route.id}
                            type="button"
                            onClick={() => {
                              setSelectedRouteIndex(idx);
                              setSelectedCameraId(null);
                            }}
                            className={`flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                              isSelected
                                ? 'border-sky-500 bg-sky-950/50'
                                : 'border-slate-800 bg-slate-950/50 hover:bg-slate-800/70'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-slate-100">
                                {route.label}
                              </div>
                              <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-400 font-mono tabular-nums">
                                <span>{formatDistanceKm(route.distanceMeters)}</span>
                                <span aria-hidden="true">·</span>
                                <span>{formatDurationMillis(route.durationMillis)}</span>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div
                                className={`font-mono text-sm font-bold tabular-nums ${
                                  matchCount > 0 ? 'text-red-400' : 'text-emerald-400'
                                }`}
                              >
                                {matchCount}
                              </div>
                              <div className="text-[11px] text-slate-400">
                                {matchCount === 1 ? 'camera' : 'cameras'}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Empty / Initial State with Live Singapore Sample Routes */}
                {!routingLoading && !activeRoute && !routingError && (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                      <div className="flex items-start gap-3">
                        <Navigation className="mt-0.5 h-4 w-4 text-sky-400 shrink-0" />
                        <div>
                          <h2 className="text-sm font-semibold text-slate-100">
                            Scan your Singapore drive
                          </h2>
                          <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                            Use your current GPS location or enter any Singapore origin and
                            destination to identify every fixed, tunnel, average, mobile, and
                            laser speed camera along the route.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-medium text-slate-400">
                        Try a Singapore expressway corridor
                      </div>
                      <div className="space-y-1.5">
                        {QUICK_ROUTE_PRESETS.map((preset) => (
                          <button
                            key={preset.id}
                            type="button"
                            disabled={!placesLib || presetLoadingId !== null}
                            onClick={() => void handleLoadPreset(preset)}
                            className="flex w-full items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-950/60 px-3.5 py-2.5 text-left text-xs font-medium text-slate-200 hover:border-slate-700 hover:bg-slate-800/70 disabled:opacity-50 transition-colors cursor-pointer"
                          >
                            <span>{preset.label}</span>
                            {presetLoadingId === preset.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-400 shrink-0" />
                            ) : (
                              <span className="text-sky-400 font-semibold shrink-0">Load</span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Zero cameras found along computed route */}
                {!routingLoading && activeRoute && filteredRouteMatches.length === 0 && (
                  <div className="rounded-xl border border-emerald-900/70 bg-emerald-950/50 p-4 text-xs text-emerald-200">
                    <div className="font-semibold text-emerald-100">
                      No listed speed cameras within {toleranceMeters} m of this route
                    </div>
                    <p className="mt-1 text-emerald-300/90 leading-relaxed">
                      Increase corridor sensitivity to 250m to catch parallel service roads, or
                      keep in mind Traffic Police may deploy mobile laser checks anywhere in
                      Singapore.
                    </p>
                  </div>
                )}

                {/* Matched Cameras Along Active Route */}
                {!routingLoading && activeRoute && filteredRouteMatches.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>Ordered from origin to destination</span>
                      <span className="font-mono tabular-nums">
                        ±{toleranceMeters}m corridor
                      </span>
                    </div>

                    <div className="divide-y divide-slate-800 rounded-xl border border-slate-800 bg-slate-950/50 overflow-hidden">
                      {filteredRouteMatches.map((match, idx) => {
                        const cam = match.camera;
                        const meta = CAMERA_TYPE_META[cam.type];
                        const isSelected = selectedCameraId === cam.id;

                        return (
                          <button
                            key={cam.id}
                            type="button"
                            onClick={() => handleSelectCameraRow(cam)}
                            className={`flex w-full items-start gap-3 px-3.5 py-3 text-left transition-colors cursor-pointer ${
                              isSelected ? 'bg-sky-950/60' : 'hover:bg-slate-800/60'
                            }`}
                          >
                            <span
                              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold text-white tabular-nums"
                              style={{ backgroundColor: meta.colorHex }}
                            >
                              {idx + 1}
                            </span>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-semibold text-slate-100 truncate">
                                  {cam.roadName}
                                </span>
                                <span className="font-mono text-xs font-semibold text-slate-200 tabular-nums shrink-0">
                                  {formatDistanceKm(match.distanceFromStartMeters)}
                                </span>
                              </div>
                              <div className="mt-0.5 text-xs text-slate-400 truncate">
                                {cam.direction}
                              </div>
                              <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-400">
                                <span
                                  className="h-2 w-2 rounded-full shrink-0"
                                  style={{ backgroundColor: meta.colorHex }}
                                />
                                <span className="font-medium text-slate-300">
                                  {cam.type}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">
                                  {match.distanceToRouteMeters}m offset
                                </span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Full Singapore Camera Directory View */
              <div className="p-4 sm:p-5 space-y-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={directorySearch}
                    onChange={(e) => setDirectorySearch(e.target.value)}
                    placeholder="Filter by road (e.g. PIE, AYE, KPE, Yishun)"
                    className="w-full h-10 rounded-lg border border-slate-700 bg-slate-950 pl-9 pr-8 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  />
                  {directorySearch && (
                    <button
                      type="button"
                      onClick={() => setDirectorySearch('')}
                      aria-label="Clear filter"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="divide-y divide-slate-800 rounded-xl border border-slate-800 bg-slate-950/50 overflow-hidden">
                  {filteredDirectoryCameras.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400">
                      No speed cameras match your search and type filters.
                    </div>
                  ) : (
                    filteredDirectoryCameras.map((cam) => {
                      const meta = CAMERA_TYPE_META[cam.type];
                      const isSelected = selectedCameraId === cam.id;

                      return (
                        <button
                          key={cam.id}
                          type="button"
                          onClick={() => handleSelectCameraRow(cam)}
                          className={`flex w-full items-start gap-3 px-3.5 py-3 text-left transition-colors cursor-pointer ${
                            isSelected ? 'bg-sky-950/60' : 'hover:bg-slate-800/60'
                          }`}
                        >
                          <Camera
                            className="mt-0.5 h-4 w-4 shrink-0"
                            style={{ color: meta.colorHex }}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-semibold text-slate-100 truncate">
                              {cam.roadName}
                            </div>
                            <div className="mt-0.5 text-xs text-slate-400 truncate">
                              {cam.direction}
                            </div>
                            <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-400">
                              <span className="font-medium text-slate-300">
                                {meta.shortLabel}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{cam.roadCategory}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">
                                {cam.lat.toFixed(4)}, {cam.lng.toFixed(4)}
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Right Interactive Google Map Viewport */}
        <section className="relative z-10 flex-1 min-h-[340px] lg:min-h-0 h-full">
          <RouteAndCameraMap
            origin={origin}
            destination={destination}
            userGpsCoords={userGpsCoords}
            allCameras={SINGAPORE_SPEED_CAMERAS}
            activeTypeFilters={activeTypeFilters}
            toleranceMeters={toleranceMeters}
            showAllIslandCameras={showAllIslandCameras}
            onToggleShowAllIslandCameras={() => setShowAllIslandCameras((v) => !v)}
            showTrafficLayer={showTrafficLayer}
            selectedRouteIndex={selectedRouteIndex}
            onRoutesComputed={handleRoutesComputed}
            onRoutingStatusChange={handleRoutingStatusChange}
            selectedCameraId={selectedCameraId}
            onSelectCamera={(cam) => setSelectedCameraId(cam?.id ?? null)}
            cameraFocusTick={cameraFocusTick}
            routeTriggerTick={routeTriggerTick}
          />
        </section>
      </main>

      {/* Official SPF Data Source & Compliance Modal */}
      {showNoticeModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="spf-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <ShieldAlert className="h-5 w-5 text-sky-400 shrink-0" />
                <h2 id="spf-modal-title" className="text-lg font-bold text-slate-100">
                  Singapore Speed Camera Data &amp; Advisory
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowNoticeModal(false)}
                aria-label="Close dialog"
                className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm text-slate-300 leading-relaxed">
              <p>
                Camera locations ({SINGAPORE_SPEED_CAMERAS.length} verified points) are sourced
                from the official Singapore Police Force (SPF) Traffic Police Speed Enforcement
                Camera Locations registry (accurate as of 7 July 2025).
              </p>

              <div className="rounded-lg border border-slate-800 bg-slate-950 p-3.5 space-y-2 text-xs">
                {(Object.keys(CAMERA_TYPE_META) as SpeedCameraType[]).map((type) => {
                  const meta = CAMERA_TYPE_META[type];
                  return (
                    <div key={type} className="flex items-start gap-2.5">
                      <span
                        className="mt-1 h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: meta.colorHex }}
                      />
                      <div>
                        <span className="font-semibold text-slate-100">{type}: </span>
                        <span className="text-slate-400">{meta.description}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <p className="text-xs text-slate-400">
                Traffic Police Advisory: In addition to listed locations, Traffic Police officers
                may conduct speed enforcement operations at any location on public roads in
                Singapore. Always drive within posted speed limits.
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between gap-4 pt-4 border-t border-slate-800">
              <a
                href="https://www.police.gov.sg/Knowledge-Hub/Traffic/Traffic-Matters/Speed-Enforcement-Camera-Locations"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300 underline"
              >
                Official SPF Registry
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

              <button
                type="button"
                onClick={() => setShowNoticeModal(false)}
                className="rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 p-6">
        <div className="max-w-md rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-sm">
          <h1 className="text-lg font-bold text-slate-100">Google Maps API Key Required</h1>
          <p className="mt-2 text-sm text-slate-300 leading-relaxed">
            Set <code className="font-mono text-xs bg-slate-800 text-slate-200 px-1.5 py-0.5 rounded">VITE_GOOGLE_MAPS_API_KEY</code> in your environment to enable interactive Singapore routing and map tiles.
          </p>
        </div>
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={GOOGLE_MAPS_API_KEY}
      language="en"
      region="SG"
      libraries={['places', 'routes', 'marker']}
    >
      <SpeedWatchWorkspace quotaExceeded={quotaExceeded} />
    </APIProvider>
  );
}
