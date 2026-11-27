import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AdvancedMarker,
  AdvancedMarkerAnchorPoint,
  InfoWindow,
  Map as GoogleMap,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { Layers, LocateFixed, Maximize2, Navigation } from 'lucide-react';
import {
  CAMERA_TYPE_META,
  type SpeedCamera,
  type SpeedCameraType,
} from '../data/speedCameras';
import {
  findCamerasAlongRoute,
  formatDistanceKm,
  formatDurationMillis,
  isQuotaError,
  type LatLngPoint,
  type RouteCameraMatch,
} from '../utils/routeGeometry';
import { CameraMarker } from './CameraMarker';
import type { SelectedLocation } from './PlaceSearchInput';

export const SINGAPORE_CENTER: LatLngPoint = { lat: 1.3521, lng: 103.8198 };

export interface ComputedRouteSummary {
  id: number;
  label: string;
  distanceMeters: number;
  durationMillis: number;
  pathPoints: LatLngPoint[];
  cameraMatches: RouteCameraMatch[];
  nativeRoute: google.maps.routes.Route;
}

interface RouteAndCameraMapProps {
  origin: SelectedLocation | null;
  destination: SelectedLocation | null;
  userGpsCoords: LatLngPoint | null;
  allCameras: SpeedCamera[];
  activeTypeFilters: Record<SpeedCameraType, boolean>;
  toleranceMeters: number;
  showAllIslandCameras: boolean;
  onToggleShowAllIslandCameras: () => void;
  showTrafficLayer: boolean;
  selectedRouteIndex: number;
  onRoutesComputed: (routes: ComputedRouteSummary[]) => void;
  onRoutingStatusChange: (loading: boolean, error: string | null) => void;
  selectedCameraId: string | null;
  onSelectCamera: (camera: SpeedCamera | null) => void;
  cameraFocusTick: number;
  routeTriggerTick: number;
}

const Z_INDEX_SELECTED = 1000;
const Z_INDEX_HOVER = 999;
const Z_INDEX_ON_ROUTE_BASE = 200;

export const RouteAndCameraMap: React.FC<RouteAndCameraMapProps> = ({
  origin,
  destination,
  userGpsCoords,
  allCameras,
  activeTypeFilters,
  toleranceMeters,
  showAllIslandCameras,
  onToggleShowAllIslandCameras,
  showTrafficLayer,
  selectedRouteIndex,
  onRoutesComputed,
  onRoutingStatusChange,
  selectedCameraId,
  onSelectCamera,
  cameraFocusTick,
  routeTriggerTick,
}) => {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');

  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const trafficLayerRef = useRef<google.maps.TrafficLayer | null>(null);
  const [computedRoutes, setComputedRoutes] = useState<ComputedRouteSummary[]>([]);
  const [hoveredCameraId, setHoveredCameraId] = useState<string | null>(null);
  const [selectedAnchor, setSelectedAnchor] =
    useState<google.maps.marker.AdvancedMarkerElement | null>(null);
  const markerInstancesRef = useRef<Record<string, google.maps.marker.AdvancedMarkerElement | null>>({});

  // Keep latest routes and re-evaluate matches if tolerance changes
  useEffect(() => {
    if (computedRoutes.length === 0) return;
    const updated = computedRoutes.map((route) => ({
      ...route,
      cameraMatches: findCamerasAlongRoute(route.pathPoints, allCameras, toleranceMeters),
    }));
    setComputedRoutes(updated);
    onRoutesComputed(updated);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toleranceMeters]);

  // Compute routes using modern Routes API JS SDK wrapper (Route.computeRoutes)
  useEffect(() => {
    if (!routesLib || !map || !origin || !destination) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      setComputedRoutes([]);
      onRoutesComputed([]);
      onRoutingStatusChange(false, null);
      return;
    }

    let cancelled = false;
    onRoutingStatusChange(true, null);

    const request: google.maps.routes.ComputeRoutesRequest = {
      origin: { lat: origin.coords.lat, lng: origin.coords.lng },
      destination: { lat: destination.coords.lat, lng: destination.coords.lng },
      travelMode: 'DRIVING',
      computeAlternativeRoutes: true,
      routingPreference: 'TRAFFIC_AWARE',
      polylineQuality: 'HIGH_QUALITY',
      fields: ['path', 'distanceMeters', 'durationMillis', 'viewport', 'routeLabels'],
      region: 'SG',
      language: 'en',
      internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
    };

    routesLib.Route.computeRoutes(request)
      .then((response) => {
        if (cancelled) return;

        const rawRoutes = response.routes ?? [];
        if (rawRoutes.length === 0) {
          setComputedRoutes([]);
          onRoutesComputed([]);
          onRoutingStatusChange(false, 'No driving route found between these locations in Singapore.');
          return;
        }

        const summaries: ComputedRouteSummary[] = rawRoutes.map((route, idx) => {
          const pathPoints: LatLngPoint[] = (route.path ?? []).map((pt) => ({
            lat: pt.lat,
            lng: pt.lng,
          }));

          const isDefault = route.routeLabels?.includes('DEFAULT_ROUTE');
          const label = idx === 0 || isDefault ? 'Fastest Route' : `Alternative ${idx}`;

          return {
            id: idx,
            label,
            distanceMeters: route.distanceMeters ?? 0,
            durationMillis: route.durationMillis ?? 0,
            pathPoints,
            cameraMatches: findCamerasAlongRoute(pathPoints, allCameras, toleranceMeters),
            nativeRoute: route,
          };
        });

        setComputedRoutes(summaries);
        onRoutesComputed(summaries);
        onRoutingStatusChange(false, null);

        const primaryViewport = rawRoutes[0].viewport;
        if (primaryViewport) {
          map.fitBounds(primaryViewport, { top: 48, right: 48, bottom: 48, left: 48 });
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        console.error('Error computing routes:', err);
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setComputedRoutes([]);
        onRoutesComputed([]);
        onRoutingStatusChange(
          false,
          'Unable to load route data right now. Please verify your locations or try again.'
        );
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routesLib, map, origin, destination, routeTriggerTick]);

  // Draw active and alternative route polylines using native createPolylines()
  useEffect(() => {
    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];

    if (!map || computedRoutes.length === 0) return;

    const created: google.maps.Polyline[] = [];

    // Draw inactive alternative routes underneath first
    computedRoutes.forEach((summary, idx) => {
      if (idx === selectedRouteIndex) return;
      const lines = summary.nativeRoute.createPolylines();
      lines.forEach((line) => {
        line.setOptions({
          strokeColor: '#64748B',
          strokeOpacity: 0.65,
          strokeWeight: 5,
          zIndex: 10,
        });
        line.setMap(map);
        created.push(line);
      });
    });

    // Draw selected route on top with crisp casing
    const active = computedRoutes[selectedRouteIndex] ?? computedRoutes[0];
    if (active) {
      const outlineLines = active.nativeRoute.createPolylines();
      outlineLines.forEach((line) => {
        line.setOptions({
          strokeColor: '#020617',
          strokeOpacity: 0.75,
          strokeWeight: 9,
          zIndex: 25,
        });
        line.setMap(map);
        created.push(line);
      });

      const activeLines = active.nativeRoute.createPolylines();
      activeLines.forEach((line) => {
        line.setOptions({
          strokeColor: '#38BDF8',
          strokeOpacity: 0.95,
          strokeWeight: 5.5,
          zIndex: 30,
        });
        line.setMap(map);
        created.push(line);
      });
    }

    polylinesRef.current = created;

    return () => {
      created.forEach((p) => p.setMap(null));
    };
  }, [map, computedRoutes, selectedRouteIndex]);

  // Manage live Traffic Layer
  useEffect(() => {
    if (!map) return;
    if (showTrafficLayer) {
      if (!trafficLayerRef.current) {
        trafficLayerRef.current = new google.maps.TrafficLayer();
      }
      trafficLayerRef.current.setMap(map);
    } else if (trafficLayerRef.current) {
      trafficLayerRef.current.setMap(null);
    }

    return () => {
      if (trafficLayerRef.current) {
        trafficLayerRef.current.setMap(null);
      }
    };
  }, [map, showTrafficLayer]);

  // Pan to selected camera when clicked from sidebar
  useEffect(() => {
    if (!map || !selectedCameraId) return;
    const cam = allCameras.find((c) => c.id === selectedCameraId);
    if (!cam) return;

    map.panTo({ lat: cam.lat, lng: cam.lng });
    const currentZoom = map.getZoom() ?? 12;
    if (currentZoom < 15) {
      map.setZoom(15);
    }
    const existingMarker = markerInstancesRef.current[cam.id] ?? null;
    if (existingMarker) {
      setSelectedAnchor(existingMarker);
    }
  }, [map, selectedCameraId, cameraFocusTick, allCameras]);

  const activeRoute = computedRoutes[selectedRouteIndex] ?? computedRoutes[0] ?? null;

  const routeMatchLookup = useMemo(() => {
    const dict: Record<string, { index: number; match: RouteCameraMatch }> = {};
    if (activeRoute) {
      activeRoute.cameraMatches.forEach((match, idx) => {
        dict[match.camera.id] = { index: idx + 1, match };
      });
    }
    return dict;
  }, [activeRoute]);

  const visibleCameras = useMemo(() => {
    const sorted = [...allCameras]
      .filter((cam) => activeTypeFilters[cam.type])
      .filter((cam) => {
        if (cam.id === selectedCameraId) return true;
        if (routeMatchLookup[cam.id]) return true;
        return showAllIslandCameras || !activeRoute;
      })
      .sort((a, b) => b.lat - a.lat);
    return sorted;
  }, [allCameras, activeTypeFilters, selectedCameraId, routeMatchLookup, showAllIslandCameras, activeRoute]);

  const selectedCamera = useMemo(
    () => allCameras.find((c) => c.id === selectedCameraId) ?? null,
    [allCameras, selectedCameraId]
  );

  const selectedMatchInfo = selectedCamera ? routeMatchLookup[selectedCamera.id] : undefined;

  const handleRegisterMarker = useCallback(
    (cameraId: string, marker: google.maps.marker.AdvancedMarkerElement | null) => {
      if (marker) {
        markerInstancesRef.current[cameraId] = marker;
      } else {
        delete markerInstancesRef.current[cameraId];
      }
    },
    []
  );

  const handleMarkerSelect = useCallback(
    (camera: SpeedCamera, marker: google.maps.marker.AdvancedMarkerElement) => {
      markerInstancesRef.current[camera.id] = marker;
      setSelectedAnchor(marker);
      onSelectCamera(camera);
    },
    [onSelectCamera]
  );

  const handleRecenterRoute = () => {
    if (!map) return;
    if (activeRoute?.nativeRoute.viewport) {
      map.fitBounds(activeRoute.nativeRoute.viewport, {
        top: 48,
        right: 48,
        bottom: 48,
        left: 48,
      });
    } else if (origin && destination) {
      const bounds = new google.maps.LatLngBounds();
      bounds.extend(origin.coords);
      bounds.extend(destination.coords);
      map.fitBounds(bounds, 64);
    } else if (origin) {
      map.panTo(origin.coords);
      map.setZoom(14);
    }
  };

  const handleIslandOverview = () => {
    if (!map) return;
    map.panTo(SINGAPORE_CENTER);
    map.setZoom(12);
  };

  return (
    <div className="relative h-full w-full bg-slate-950">
      <GoogleMap
        mapId="DEMO_MAP_ID"
        colorScheme="DARK"
        defaultCenter={SINGAPORE_CENTER}
        defaultZoom={12}
        gestureHandling="greedy"
        streetViewControl={false}
        mapTypeControl={false}
        fullscreenControl={false}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
        onClick={() => {
          onSelectCamera(null);
          setSelectedAnchor(null);
        }}
      >
        {/* User Live GPS Location */}
        {userGpsCoords && (
          <AdvancedMarker
            position={userGpsCoords}
            zIndex={800}
            anchorPoint={AdvancedMarkerAnchorPoint.CENTER}
            title="Your current GPS location"
          >
            <div className="relative flex items-center justify-center">
              <span className="absolute h-7 w-7 rounded-full bg-sky-500/25 animate-ping" />
              <span className="relative h-4 w-4 rounded-full border-2 border-white bg-sky-600 shadow-md" />
            </div>
          </AdvancedMarker>
        )}

        {/* Origin Pin */}
        {origin && (
          <AdvancedMarker
            position={origin.coords}
            zIndex={900}
            anchorPoint={AdvancedMarkerAnchorPoint.BOTTOM}
            title={`Origin: ${origin.label}`}
          >
            <div className="flex flex-col items-center">
              <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-sky-600 text-xs font-bold text-white shadow-md">
                A
              </div>
              <div className="h-2 w-0.5 bg-sky-700" />
            </div>
          </AdvancedMarker>
        )}

        {/* Destination Pin */}
        {destination && (
          <AdvancedMarker
            position={destination.coords}
            zIndex={900}
            anchorPoint={AdvancedMarkerAnchorPoint.BOTTOM}
            title={`Destination: ${destination.label}`}
          >
            <div className="flex flex-col items-center">
              <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-slate-900 bg-white text-xs font-bold text-slate-950 shadow-md">
                B
              </div>
              <div className="h-2 w-0.5 bg-white" />
            </div>
          </AdvancedMarker>
        )}

        {/* Speed Camera Markers */}
        {visibleCameras.map((camera, idx) => {
          const routeInfo = routeMatchLookup[camera.id];
          const isOnRoute = Boolean(routeInfo);
          const isSelected = selectedCameraId === camera.id;
          const isHovered = hoveredCameraId === camera.id;

          let zIndex = idx;
          if (isOnRoute) zIndex = Z_INDEX_ON_ROUTE_BASE + idx;
          if (isHovered) zIndex = Z_INDEX_HOVER;
          if (isSelected) zIndex = Z_INDEX_SELECTED;

          return (
            <CameraMarker
              key={camera.id}
              camera={camera}
              isOnRoute={isOnRoute}
              routeIndex={routeInfo?.index}
              isSelected={isSelected}
              isHovered={isHovered}
              zIndex={zIndex}
              onSelect={handleMarkerSelect}
              onHoverChange={setHoveredCameraId}
              onRegisterMarker={handleRegisterMarker}
            />
          );
        })}

        {/* Selected Camera InfoWindow */}
        {selectedCamera && (
          <InfoWindow
            anchor={selectedAnchor ?? undefined}
            position={selectedAnchor ? undefined : { lat: selectedCamera.lat, lng: selectedCamera.lng }}
            pixelOffset={[0, -6]}
            onCloseClick={() => {
              onSelectCamera(null);
              setSelectedAnchor(null);
            }}
          >
            <div className="min-w-[230px] max-w-[280px] p-0.5 font-sans text-slate-900">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span
                  className="text-[11px] font-semibold uppercase tracking-wide"
                  style={{ color: CAMERA_TYPE_META[selectedCamera.type].colorHex }}
                >
                  {selectedCamera.type}
                </span>
                {selectedMatchInfo && (
                  <span className="font-mono text-[11px] font-medium text-sky-700 tabular-nums">
                    #{selectedMatchInfo.index} on route
                  </span>
                )}
              </div>

              <h4 className="text-sm font-semibold text-slate-900 leading-snug">
                {selectedCamera.roadName}
              </h4>
              <p className="mt-0.5 text-xs text-slate-600">{selectedCamera.direction}</p>

              <div className="mt-2.5 pt-2 border-t border-slate-100 space-y-1 text-xs text-slate-600">
                <div className="flex items-center justify-between gap-3">
                  <span>Operator</span>
                  <span className="font-medium text-slate-800">{selectedCamera.operator}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span>Road Class</span>
                  <span className="font-medium text-slate-800">{selectedCamera.roadCategory}</span>
                </div>
                {selectedMatchInfo && (
                  <div className="flex items-center justify-between gap-3">
                    <span>From Origin</span>
                    <span className="font-mono font-medium text-slate-900 tabular-nums">
                      {formatDistanceKm(selectedMatchInfo.match.distanceFromStartMeters)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between gap-3">
                  <span>Coordinates</span>
                  <span className="font-mono text-[11px] text-slate-700 tabular-nums">
                    {selectedCamera.lat.toFixed(5)}, {selectedCamera.lng.toFixed(5)}
                  </span>
                </div>
              </div>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>

      {/* Top-right Map Viewport Controls */}
      <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
        {activeRoute && (
          <button
            type="button"
            onClick={handleRecenterRoute}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/95 backdrop-blur px-3 py-2 text-xs font-medium text-slate-200 shadow-sm hover:bg-slate-800 hover:text-white transition-colors whitespace-nowrap"
          >
            <Navigation className="h-3.5 w-3.5 text-sky-400" />
            Fit Route
          </button>
        )}
        <button
          type="button"
          onClick={handleIslandOverview}
          className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/95 backdrop-blur px-3 py-2 text-xs font-medium text-slate-200 shadow-sm hover:bg-slate-800 hover:text-white transition-colors whitespace-nowrap"
        >
          <Maximize2 className="h-3.5 w-3.5 text-slate-400" />
          Island View
        </button>
        {activeRoute && (
          <button
            type="button"
            onClick={onToggleShowAllIslandCameras}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium shadow-sm transition-colors whitespace-nowrap ${
              showAllIslandCameras
                ? 'border-sky-500 bg-sky-600 text-white'
                : 'border-slate-700 bg-slate-900/95 backdrop-blur text-slate-200 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            {showAllIslandCameras ? 'All 100 Shown' : 'Show Off-Route'}
          </button>
        )}
      </div>

      {/* Bottom-left Compact Legend & Active Route Telemetry Pill-Free Bar */}
      <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-md z-10 pointer-events-none">
        <div className="pointer-events-auto rounded-xl border border-slate-800 bg-slate-900/95 backdrop-blur px-3.5 py-2.5 shadow-lg">
          {activeRoute ? (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400 mb-2 pb-2 border-b border-slate-800">
              <span className="font-semibold text-slate-100">{activeRoute.label}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-slate-200">
                {formatDistanceKm(activeRoute.distanceMeters)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-slate-200">
                {formatDurationMillis(activeRoute.durationMillis)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-red-400 tabular-nums">
                {activeRoute.cameraMatches.length}{' '}
                {activeRoute.cameraMatches.length === 1 ? 'camera' : 'cameras'} detected
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs text-slate-300 mb-2 pb-2 border-b border-slate-800">
              <LocateFixed className="h-3.5 w-3.5 text-sky-400 shrink-0" />
              <span>Showing all {allCameras.length} official SPF speed cameras across Singapore</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-300">
            {(Object.keys(CAMERA_TYPE_META) as SpeedCameraType[]).map((type) => {
              const meta = CAMERA_TYPE_META[type];
              return (
                <span key={type} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: meta.colorHex }}
                  />
                  <span>{meta.shortLabel}</span>
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
