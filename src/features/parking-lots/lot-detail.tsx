import { Bookmark, Navigation, X } from "lucide-react";
import { formatDistance } from "@/lib/geo";
import { lotName, type LocatedLot } from "./types";

const directionsUrl = (lot: LocatedLot) =>
  `https://map.kakao.com/link/to/${encodeURIComponent((lot.name ?? "주차장").replaceAll(",", " "))},${lot.position.lat},${lot.position.lng}`;

export function LotDetail({ lot, saved, onSave, onClose }: { lot: LocatedLot; saved: boolean; onSave: () => void; onClose: () => void }) {
  const rows: [string, string | null][] = [
    ["요금", [lot.fee, lot.charge].filter(Boolean).join(" · ") || null],
    ["운영시간", lot.hours],
    ["총 주차면", lot.capacity !== null ? `${lot.capacity}면` : null],
    ["이용 대상", lot.access],
    ["형태", lot.kind],
    ["운영", lot.operator],
  ];
  return <section id="section-parking-detail" className="lot-detail" aria-labelledby="lot-detail-title">
    <button type="button" className="lot-close" onClick={onClose} aria-label="주차장 상세 정보 닫기"><X size={18} /></button>
    <h2 id="lot-detail-title">{lotName(lot)}</h2>
    <p className="lot-distance">선택 지점에서 직선거리 {formatDistance(lot.distance)}</p>
    <dl>{rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd className={value ? "" : "unknown"}>{value ?? "미확인"}</dd></div>)}</dl>
    <p className="lot-note">현재 빈자리는 알 수 없어요. 요금과 운영시간은 현장 안내를 확인하세요.</p>
    <div className="lot-actions">
      <a href={directionsUrl(lot)} target="_blank" rel="noreferrer"><Navigation size={16} strokeWidth={1.9} /> 카카오맵 길 안내</a>
      <button type="button" onClick={onSave} aria-pressed={saved}><Bookmark size={16} strokeWidth={1.8} fill={saved ? "currentColor" : "none"} />{saved ? "저장됨" : "저장"}</button>
    </div>
    <p className="lot-source">출처: <a href={`https://www.openstreetmap.org/${lot.id}`} target="_blank" rel="noreferrer">OpenStreetMap 등록 정보</a></p>
  </section>;
}
