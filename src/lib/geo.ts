import type { Coordinate } from "@/features/parking/types";
const RAD = Math.PI / 180;
const EARTH = 6371000;

export function distanceMeters(a: Coordinate, b: Coordinate): number {
  const dLat = (b.lat - a.lat) * RAD;
  const dLng = (b.lng - a.lng) * RAD;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin(dLng / 2) ** 2;
  return EARTH * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function destination(point: Coordinate, bearing: number, meters: number): [number, number] {
  const angular = meters / EARTH;
  const br = bearing * RAD;
  const lat = point.lat * RAD;
  const lng = point.lng * RAD;
  const nextLat = Math.asin(Math.sin(lat) * Math.cos(angular) + Math.cos(lat) * Math.sin(angular) * Math.cos(br));
  const nextLng = lng + Math.atan2(Math.sin(br) * Math.sin(angular) * Math.cos(lat), Math.cos(angular) - Math.sin(lat) * Math.sin(nextLat));
  return [nextLat / RAD, nextLng / RAD];
}

export function sector(point: Coordinate, bearing: number, angle: number, meters: number): [number, number][] {
  const points: [number, number][] = [[point.lat, point.lng]];
  for (let step = 0; step <= 28; step++) {
    points.push(destination(point, bearing - angle / 2 + angle * step / 28, meters));
  }
  points.push([point.lat, point.lng]);
  return points;
}

export const formatDistance = (meters: number) => meters < 1000 ? `${Math.round(meters)}m` : `${(meters / 1000).toFixed(1)}km`;
