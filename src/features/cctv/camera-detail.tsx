import { Bookmark, Cctv, Phone, X } from "lucide-react";
import { formatDistance } from "@/lib/geo";
import { SOURCES, type LocatedCamera } from "./types";

export function CameraDetail({ camera, saved, onSave, onClose }: { camera: LocatedCamera; saved: boolean; onSave: () => void; onClose: () => void }) {
  const source = SOURCES[camera.source];
  const rows: [string, string | null][] = [
    ["단속 시간", null],
    ["보호구역", camera.schoolZone ? "어린이보호구역" : null],
    ["설치연도", camera.installedYear ? `${camera.installedYear}년` : null],
    ["자료 기준일", camera.referenceDate || null],
  ];
  return <section id="section-camera-detail" className="lot-detail cctv-detail" aria-labelledby="camera-detail-title">
    <button type="button" className="lot-close" onClick={onClose} aria-label="CCTV 상세 정보 닫기"><X size={18} /></button>
    <p className="cctv-kind"><Cctv size={15} strokeWidth={1.8} /> 고정식 주정차 단속 CCTV</p>
    <h2 id="camera-detail-title">{camera.name}</h2>
    <p className="lot-distance">{camera.address && <>{camera.address}<br /></>}선택 지점에서 직선거리 {formatDistance(camera.distance)}</p>
    <dl>{rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd className={value ? "" : "unknown"}>{value ?? "미확인"}</dd></div>)}
      <div className="wide"><dt>관리기관</dt><dd className={camera.agency ? "" : "unknown"}>{camera.agency || "미확인"}</dd></div></dl>
    <p className="lot-note">단속 시간과 촬영 방향은 공개 자료에 없어요. 현장 표지판이나 관리기관에 확인하세요.</p>
    <div className="lot-actions">
      {camera.phone && <a href={`tel:${camera.phone.replace(/[^\d+]/g, "")}`}><Phone size={16} strokeWidth={1.9} /> {camera.phone}</a>}
      <button type="button" className={camera.phone ? "" : "grow"} onClick={onSave} aria-pressed={saved}><Bookmark size={16} strokeWidth={1.8} fill={saved ? "currentColor" : "none"} />{saved ? "저장됨" : "저장"}</button>
    </div>
    <p className="lot-source">출처: <a href={source.url} target="_blank" rel="noreferrer">{source.label}</a></p>
  </section>;
}
