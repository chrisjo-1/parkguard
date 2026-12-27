import { ArrowRight, ArrowUpRight, Bookmark, Cctv, CircleParking, LoaderCircle, ShieldAlert } from "lucide-react";
import { LotCard } from "@/features/parking-lots/lot-card";
import { MAX_LOTS } from "@/features/parking-lots/use-parking-lots";
import { CameraCard } from "@/features/cctv/camera-card";
import type { LocatedCamera } from "@/features/cctv/types";
import { MAX_CAMERAS } from "@/features/cctv/use-cameras";
import type { LocatedLot } from "@/features/parking-lots/types";
import { ModeTabs } from "./mode-tabs";
import { PlaceSearch } from "./place-search";
import { formatDistance } from "@/lib/geo";
import type { ParkingState } from "./use-parking";
import type { InfoKind } from "./info-dialog";

type Props = { state: ParkingState; onInfo: (kind: InfoKind) => void; expanded: boolean; onExpand: () => void; onSelect: (camera: LocatedCamera) => void; onSelectLot: (lot: LocatedLot) => void };
const radiusLabel = (radius: number) => radius >= 1000 ? "1km" : `${radius}m`;

function LotList({ state, onSelectLot }: Pick<Props, "state" | "onSelectLot">) {
  if (state.lotStatus === "loading") return <div className="empty-state" role="status"><LoaderCircle size={26} className="animate-spin" /><h3>주변 주차장을 찾고 있어요</h3></div>;
  if (state.lotStatus === "error") return <div className="empty-state" role="alert"><CircleParking size={28} strokeWidth={1.6} /><h3>주차장 정보를 불러오지 못했어요</h3><p>인터넷 연결을 확인하거나 잠시 뒤 다시 시도해주세요. 주차장이 없다는 뜻은 아닙니다.</p><button onClick={state.retryLots}>다시 시도</button></div>;
  if (!state.visibleLots.length) return <div className="empty-state"><CircleParking size={28} strokeWidth={1.6} /><h3>반경 {radiusLabel(state.radius)} 안에 등록된 주차장이 없어요</h3><p>지도에 등록되지 않은 주차장이 있을 수 있어요.</p>{state.radius < 1000 && <button onClick={() => state.setRadius(1000)}>1km로 넓히기 <ArrowRight size={14} /></button>}</div>;
  return <>{state.visibleLots.map(lot => <LotCard key={lot.id} lot={lot} selected={state.selectedLot?.id === lot.id} saved={state.savedLots.some(item => item.id === lot.id)} onSelect={() => onSelectLot(lot)} onSave={() => state.toggleSaveLot(lot)} />)}</>;
}

function CameraList({ state, onSelect }: Pick<Props, "state" | "onSelect">) {
  if (state.cameraStatus === "loading") return <div className="empty-state" role="status"><LoaderCircle size={26} className="animate-spin" /><h3>주변 단속 CCTV를 찾고 있어요</h3></div>;
  if (state.cameraStatus === "error") return <div className="empty-state" role="alert"><Cctv size={28} strokeWidth={1.6} /><h3>단속 CCTV 정보를 불러오지 못했어요</h3><p>인터넷 연결을 확인하고 다시 시도해주세요. 카메라가 없다는 뜻은 아닙니다.</p><button onClick={state.retryCameras}>다시 시도</button></div>;
  if (!state.cameraCovered) return <div className="empty-state"><Cctv size={28} strokeWidth={1.6} /><h3>이 주변은 공개된 자료가 없어요</h3><p>지자체가 단속 CCTV 위치를 공개하지 않은 지역일 수 있어요. 카메라가 없다는 뜻이 아닙니다.</p></div>;
  if (!state.visibleCameras.length) return <div className="empty-state"><Cctv size={28} strokeWidth={1.6} /><h3>반경 {radiusLabel(state.radius)} 안에 등록된 CCTV가 없어요</h3><p>자료에 없는 카메라나 이동식 단속이 있을 수 있어요.</p>{state.radius < 1000 && <button onClick={() => state.setRadius(1000)}>1km로 넓히기 <ArrowRight size={14} /></button>}</div>;
  return <>{state.visibleCameras.map(camera => <CameraCard key={camera.id} camera={camera} selected={state.selectedId === camera.id} saved={state.savedCameras.some(item => item.id === camera.id)} onSelect={() => onSelect(camera)} onSave={() => state.toggleSaveCamera(camera)} />)}</>;
}

export function ParkingSidebar({ state, onInfo, expanded, onExpand, onSelect, onSelectLot }: Props) {
  const { mode } = state;
  const heading = mode === "cctv" ? "주변 단속 CCTV" : mode === "lots" ? "주변 주차장" : "저장한 곳";
  const count = mode === "cctv" ? state.cameraStatus === "ok" && state.cameraCovered ? state.cameraTotal : "–"
    : mode === "lots" ? state.lotStatus === "ok" ? state.lotTotal : "–"
    : state.savedCameras.length + state.savedLots.length;
  const nearest = state.visibleCameras[0];
  const caption = mode === "saved" ? "이 기기에만 저장돼요"
    : mode === "lots" ? state.lotTotal > MAX_LOTS ? `가까운 ${MAX_LOTS}곳만 표시 · 직선거리` : "OpenStreetMap 등록 정보 · 직선거리"
    : nearest ? `가장 가까운 카메라까지 ${formatDistance(nearest.distance)}${state.cameraTotal > MAX_CAMERAS ? ` · 가까운 ${MAX_CAMERAS}대만 표시` : ""}` : "공공데이터에 등록된 고정식 카메라 · 직선거리";
  return <aside className={`parking-sidebar ${expanded ? "mobile-expanded" : ""}`} aria-label="단속 CCTV와 주차장 목록">
    <button className="mobile-sheet-handle" onClick={onExpand} aria-expanded={expanded} aria-label={expanded ? "목록 접기" : "목록 펼치기"}><span /></button>
    <div className="sidebar-intro"><h1>어디에<br />{" "}주차할까요<span>?</span></h1><p className="intro-copy">주변 단속 CCTV를 확인하고<br className="desktop-br" /> 가까운 주차장을 찾아보세요.</p></div>
    <section id="section-search" className="search-section"><PlaceSearch state={state} />
      <div className="radius-filter"><span>탐색 반경</span><div role="group" aria-label="탐색 반경">{[300, 500, 1000].map(radius => <button key={radius} aria-pressed={state.radius === radius} className={state.radius === radius ? "active" : ""} onClick={() => state.setRadius(radius)}>{radiusLabel(radius)}</button>)}</div></div>
    </section>
    <div className="mobile-mode-tabs"><ModeTabs state={state} /><button onClick={() => onInfo("guide")}>이용 가이드</button></div>
    <div className="sidebar-divider" />
    <section id={mode === "lots" ? "section-parking-list" : "section-camera-list"} className="camera-list-section">
      <div className="camera-list-heading"><h2>{heading} <span>{count}</span></h2><span className="sort-label">가까운 순</span></div>
      <p className="list-caption">{caption}</p>
      <div className="camera-list">
        {mode === "cctv" && <CameraList state={state} onSelect={onSelect} />}
        {mode === "lots" && <LotList state={state} onSelectLot={onSelectLot} />}
        {mode === "saved" && state.savedCameras.map(camera => <CameraCard key={camera.id} camera={camera} selected={state.selectedId === camera.id} saved onSelect={() => onSelect(camera)} onSave={() => state.toggleSaveCamera(camera)} />)}
        {mode === "saved" && state.savedLots.map(lot => <LotCard key={lot.id} lot={lot} selected={state.selectedId === lot.id} saved onSelect={() => onSelectLot(lot)} onSave={() => state.toggleSaveLot(lot)} />)}
        {mode === "saved" && !count && <div className="empty-state"><Bookmark size={28} strokeWidth={1.6} /><h3>저장한 곳이 없어요</h3><p>CCTV나 주차장 카드의 북마크를 누르면 여기에 모여요.</p></div>}
      </div>
    </section>
    <section id="section-disclaimer" data-section-locked="true" className="sidebar-disclaimer"><ShieldAlert size={20} /><div><h3>길가 주차는 현장 표지판을 확인하세요</h3><p>CCTV가 없어도 이동식 단속이나 주민 신고로 단속될 수 있어요.</p><button onClick={() => onInfo("data")}>데이터 안내 <ArrowUpRight size={12} /></button></div></section>
    <footer className="sidebar-footer"><span>© 2026 PARKGUARD</span><button onClick={() => onInfo("about")}>서비스 안내 <ArrowUpRight size={11} /></button></footer>
  </aside>;
}
