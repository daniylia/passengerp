import type { SpeedCamera } from '../data/speedCameras';

export interface LatLngPoint {
  lat: number;
  lng: number;
}

export interface RouteCameraMatch {
  camera: SpeedCamera;
  distanceToRouteMeters: number;
  distanceFromStartMeters: number;
}

const EARTH_RADIUS_M = 6371000;
const DEG_TO_RAD = Math.PI / 180;
// Cosine of Singapore's mean latitude (~1.35 deg N) for accurate local equirectangular projection
const SG_COS_LAT = Math.cos(1.35 * DEG_TO_RAD);

export function haversineDistanceMeters(a: LatLngPoint, b: LatLngPoint): number {
  const dLat = (b.lat - a.lat) * DEG_TO_RAD;
  const dLng = (b.lng - a.lng) * DEG_TO_RAD;
  const lat1 = a.lat * DEG_TO_RAD;
  const lat2 = b.lat * DEG_TO_RAD;

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat +
    Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;

  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

function toLocalMeters(point: LatLngPoint, origin: LatLngPoint): { x: number; y: number } {
  const x = (point.lng - origin.lng) * DEG_TO_RAD * EARTH_RADIUS_M * SG_COS_LAT;
  const y = (point.lat - origin.lat) * DEG_TO_RAD * EARTH_RADIUS_M;
  return { x, y };
}

/**
 * Matches Singapore speed cameras within `toleranceMeters` of a route polyline
 * and returns them sorted chronologically by driving distance from route origin.
 */
export function findCamerasAlongRoute(
  pathPoints: LatLngPoint[],
  cameras: SpeedCamera[],
  toleranceMeters: number
): RouteCameraMatch[] {
  if (pathPoints.length < 2) {
    return [];
  }

  // Precompute cumulative distance along the polyline vertices
  const cumulativeMeters: number[] = new Array(pathPoints.length);
  cumulativeMeters[0] = 0;
  for (let i = 1; i < pathPoints.length; i++) {
    cumulativeMeters[i] =
      cumulativeMeters[i - 1] + haversineDistanceMeters(pathPoints[i - 1], pathPoints[i]);
  }

  const refOrigin = pathPoints[0];
  const localPath = pathPoints.map((pt) => toLocalMeters(pt, refOrigin));
  const matches: RouteCameraMatch[] = [];

  for (const camera of cameras) {
    const camLocal = toLocalMeters({ lat: camera.lat, lng: camera.lng }, refOrigin);
    let minDistance = Number.POSITIVE_INFINITY;
    let bestCumulative = 0;

    for (let i = 0; i < localPath.length - 1; i++) {
      const a = localPath[i];
      const b = localPath[i + 1];
      const abx = b.x - a.x;
      const aby = b.y - a.y;
      const lenSq = abx * abx + aby * aby;

      let t = 0;
      if (lenSq > 0) {
        t = ((camLocal.x - a.x) * abx + (camLocal.y - a.y) * aby) / lenSq;
        if (t < 0) t = 0;
        else if (t > 1) t = 1;
      }

      const projX = a.x + t * abx;
      const projY = a.y + t * aby;
      const dx = camLocal.x - projX;
      const dy = camLocal.y - projY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < minDistance) {
        minDistance = dist;
        const segLen = cumulativeMeters[i + 1] - cumulativeMeters[i];
        bestCumulative = cumulativeMeters[i] + t * segLen;
      }
    }

    if (minDistance <= toleranceMeters) {
      matches.push({
        camera,
        distanceToRouteMeters: Math.round(minDistance),
        distanceFromStartMeters: Math.round(bestCumulative),
      });
    }
  }

  matches.sort((a, b) => a.distanceFromStartMeters - b.distanceFromStartMeters);
  return matches;
}

export function formatDistanceKm(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
}

export function formatDurationMillis(millis: number): string {
  const totalMinutes = Math.max(1, Math.round(millis / 60000));
  if (totalMinutes < 60) {
    return `${totalMinutes} min`;
  }
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins > 0 ? `${hours} hr ${mins} min` : `${hours} hr`;
}

export function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('Quota') ||
    msg.includes('429')
  );
}
