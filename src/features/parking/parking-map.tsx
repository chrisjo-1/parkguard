import { useEffect } from "react";
import L from "leaflet";
import { Circle, MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { lotName, type LocatedLot } from "@/features/parking-lots/types";
import { ENFORCEMENT_RANGE, rulesFor } from "@/features/cctv/agency-rules";
import type { LocatedCamera } from "@/features/cctv/types";
import type { Coordinate, MyLocation } from "./types";
import { MapStatusNotice } from "./map-status-notice";
import { useMapStatus } from "./use-map-status";

const cameraSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/></svg>';
const cameraIcon = (selected: boolean) => L.divIcon({
  className: "camera-div-icon", html: `<div class="camera-pin ${selected ? "selected" : ""}">${cameraSvg}</div>`,
  iconSize: [32, 32], iconAnchor: [16, 16],
});
const CAMERA_ICONS = { normal: cameraIcon(false), selected: cameraIcon(true) };
const targetIcon = L.divIcon({
  className: "target-div-icon",
  html: '<div class="target-marker"><div class="target-label">주차 예정 지점</div><span class="target-halo"></span><span class="target-core"></span></div>',
  iconSize: [22, 22], iconAnchor: [11, 11],
});
const lotIcon = (selected: boolean) => L.divIcon({
  className: "lot-div-icon", html: `<div class="lot-pin ${selected ? "selected" : ""}">P</div>`,
  iconSize: [30, 30], iconAnchor: [15, 15],
});
const LOT_ICONS = { normal: lotIcon(false), selected: lotIcon(true) };
const myLocationIcon = L.divIcon({
  className: "my-location-div-icon",
  html: '<div class="my-location-marker"><span></span><b>내 위치</b></div>',
  iconSize: [20, 20], iconAnchor: [10, 10],
});
// OSM 타일은 19단계까지 있다. TileLayer의 기본 최대값은 18이라 명시하지 않으면 확대했을 때 지도가 빈다.
const MAX_ZOOM = 20;
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function MapController({ myLocation, target, focus, radius, onTarget }: { myLocation: MyLocation | null; target: Coordinate; focus: Coordinate | null; radius: number; onTarget: (p: Coordinate) => void }) {
  const map = useMap();
  useMapEvents({ click: (event) => onTarget({ lat: event.latlng.lat, lng: event.latlng.lng }) });
  useEffect(() => { map.flyTo([target.lat, target.lng], radius >= 1000 ? 15 : radius >= 500 ? 16 : 17, { duration: 0.65, animate: !reducedMotion() }); }, [map, target, radius]);
  // 위치를 새로 찾으면 GPS 오차 원과 가까운 주차장이 함께 보이는 배율로 맞춘다.
  useEffect(() => {
    if (!myLocation) return;
    const { position, accuracy } = myLocation;
    const bounds = L.latLng(position.lat, position.lng).toBounds(Math.max(accuracy, 220) * 2);
    map.flyToBounds(bounds, { maxZoom: 18, padding: [24, 24], duration: 0.65, animate: !reducedMotion() });
  }, [map, myLocation]);
  useEffect(() => {
    if (!focus) return;
    // Leave the bottom sheet and the right-side detail card clear of the selected camera.
    const point = map.project([focus.lat, focus.lng]);
    const offset = window.innerHeight <= 560 && window.innerWidth >= 560 ? L.point(150, 0) : window.innerWidth <= 768 ? L.point(0, 75) : L.point(80, 15);
    map.panTo(map.unproject(point.add(offset)), { animate: !reducedMotion(), duration: 0.4 });
  }, [map, focus]);
  useEffect(() => {
    const handler = (event: Event) => { const e = event as CustomEvent<number>; map.setZoom(map.getZoom() + e.detail); };
    window.addEventListener("parkguard-zoom", handler);
    const resize = () => map.invalidateSize();
    window.addEventListener("resize", resize);
    const timer = setTimeout(resize, 150);
    return () => { window.removeEventListener("parkguard-zoom", handler); window.removeEventListener("resize", resize); clearTimeout(timer); };
  }, [map]);
  return null;
}

export interface ParkingMapProps {
  lots: LocatedLot[]; cameras: LocatedCamera[]; selectedId: string | null;
  myLocation: MyLocation | null; target: Coordinate; focus: Coordinate | null; radius: number; showRadius: boolean; showRanges: boolean;
  onTarget: (p: Coordinate) => void; onSelect: (camera: LocatedCamera) => void; onSelectLot: (lot: LocatedLot) => void;
}
export default function ParkingMap({ lots, cameras, selectedId, myLocation, target, focus, radius, showRadius, showRanges, onTarget, onSelect, onSelectLot }: ParkingMapProps) {
  const { layer, eventHandlers, status, retry } = useMapStatus();
  return <><MapContainer center={[target.lat, target.lng]} zoom={17} minZoom={5} maxZoom={MAX_ZOOM} zoomControl={false} className="parking-leaflet" attributionControl={true}>
    <TileLayer maxZoom={MAX_ZOOM} maxNativeZoom={19} ref={layer} eventHandlers={eventHandlers} url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors' />
    <MapController myLocation={myLocation} target={target} focus={focus} radius={radius} onTarget={onTarget} />
    {myLocation && <>
      <Circle center={[myLocation.position.lat, myLocation.position.lng]} radius={myLocation.accuracy} pathOptions={{ color: "#1f6fd6", weight: 1.5, fillColor: "#3b8bf0", fillOpacity: 0.14 }} interactive={false} />
      <Marker position={[myLocation.position.lat, myLocation.position.lng]} icon={myLocationIcon} interactive={false} keyboard={false} zIndexOffset={600} />
    </>}
    {showRadius && <Circle center={[target.lat, target.lng]} radius={radius} pathOptions={{ color: "#7e9398", weight: 1.2, dashArray: "5 8", fillColor: "#e6ece9", fillOpacity: 0.1 }} interactive={false} />}
    {showRanges && cameras.map(camera => {
      const active = selectedId === camera.id;
      // 지자체가 범위를 직접 안내한 카메라는 실선, 추정은 점선
      return <Circle key={`range-${camera.id}-${active}`} center={[camera.position.lat, camera.position.lng]} radius={ENFORCEMENT_RANGE} interactive={false} className="camera-range"
        pathOptions={{ color: "#d9480f", weight: active ? 2.2 : 1.2, opacity: active ? 0.95 : 0.55, dashArray: rulesFor(camera).rangeSource ? undefined : "5 5", fillColor: "#f76707", fillOpacity: active ? 0.2 : 0.08 }} />;
    })}
    {lots.map(lot => <Marker key={lot.id} position={[lot.position.lat, lot.position.lng]} title={lotName(lot)} alt={lotName(lot)} icon={selectedId === lot.id ? LOT_ICONS.selected : LOT_ICONS.normal} zIndexOffset={selectedId === lot.id ? 400 : 100} eventHandlers={{ click: () => onSelectLot(lot) }} />)}
    {cameras.map(camera => <Marker key={camera.id} position={[camera.position.lat, camera.position.lng]} title={`단속 CCTV · ${camera.name}`} alt={`단속 CCTV · ${camera.name}`} icon={selectedId === camera.id ? CAMERA_ICONS.selected : CAMERA_ICONS.normal} zIndexOffset={selectedId === camera.id ? 420 : 200} eventHandlers={{ click: () => onSelect(camera) }} />)}
    <Marker position={[target.lat, target.lng]} icon={targetIcon} interactive={false} keyboard={false} zIndexOffset={500} />
  </MapContainer><MapStatusNotice status={status} onRetry={retry} /></>;
}
