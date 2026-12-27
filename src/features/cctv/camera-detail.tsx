import { Bookmark, Cctv, Phone, X } from "lucide-react";
import { formatDistance } from "@/lib/geo";
import { ENFORCEMENT_RANGE, rulesFor } from "./agency-rules";
import { SOURCES, type LocatedCamera } from "./types";

const External = ({ label, url }: { label: string; url: string }) => <a href={url} target="_blank" rel="noreferrer">{label}</a>;

export function CameraDetail({ camera, saved, onSave, onClose }: { camera: LocatedCamera; saved: boolean; onSave: () => void; onClose: () => void }) {
  const rules = rulesFor(camera);
  const covered = camera.distance <= ENFORCEMENT_RANGE;
  const links = [SOURCES[camera.source], rules.source, rules.rangeSource].filter((link, index, all) => link && all.findIndex(item => item?.url === link.url) === index) as { label: string; url: string }[];
  return <section id="section-camera-detail" className="lot-detail cctv-detail" aria-labelledby="camera-detail-title">
    <button type="button" className="lot-close" onClick={onClose} aria-label="CCTV 상세 정보 닫기"><X size={18} /></button>
    <p className="cctv-kind"><Cctv size={15} strokeWidth={1.8} /> 고정식 주정차 단속 CCTV</p>
    <h2 id="camera-detail-title">{camera.name}</h2>
    <p className="lot-distance">{camera.address && <>{camera.address}<br /></>}선택 지점에서 {formatDistance(camera.distance)} · <b className={covered ? "in-range" : ""}>{covered ? "단속 범위 안" : "단속 범위 밖"}</b></p>
    <dl>
      <div className="wide"><dt>단속 시간</dt><dd className={rules.hours ? "" : "unknown"}>{rules.hours ? rules.hours.map(line => <span key={line}>{line}</span>) : "미확인 · 관리기관에 확인하세요"}</dd></div>
      {rules.grace && <div className="wide"><dt>식사시간 단속 유예</dt><dd>{rules.grace}</dd></div>}
      <div><dt>단속 범위</dt><dd>반경 약 {ENFORCEMENT_RANGE}m<small>{rules.rangeSource ? "지자체 안내" : "추정"}</small></dd></div>
      <div><dt>자료 기준일</dt><dd className={camera.referenceDate ? "" : "unknown"}>{camera.referenceDate || "미확인"}</dd></div>
      <div className="wide"><dt>관리기관</dt><dd className={camera.agency ? "" : "unknown"}>{[camera.agency || "미확인", camera.installedYear && `${camera.installedYear}년 설치`, camera.schoolZone && "어린이보호구역"].filter(Boolean).join(" · ")}</dd></div>
    </dl>
    <p className="lot-note">카메라마다 다를 수 있어요. 어린이보호구역, 소화전, 교차로, 횡단보도, 버스정류장, 인도는 유예 시간에도 단속돼요.</p>
    <div className="lot-actions">
      {camera.phone && <a href={`tel:${camera.phone.replace(/[^\d+]/g, "")}`}><Phone size={16} strokeWidth={1.9} /> {camera.phone}</a>}
      <button type="button" className={camera.phone ? "" : "grow"} onClick={onSave} aria-pressed={saved}><Bookmark size={16} strokeWidth={1.8} fill={saved ? "currentColor" : "none"} />{saved ? "저장됨" : "저장"}</button>
    </div>
    <p className="lot-source">출처: {links.map((link, index) => <span key={link.url}>{index > 0 && ", "}<External {...link} /></span>)}</p>
  </section>;
}
