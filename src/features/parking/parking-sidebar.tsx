import { ArrowRight, ArrowUpRight, Bookmark, Camera, CircleParking, LoaderCircle, ShieldAlert } from "lucide-react";
import { LotCard } from "@/features/parking-lots/lot-card";
import { MAX_LOTS } from "@/features/parking-lots/use-parking-lots";
import { CameraCard } from "./camera-card";
import { ModeTabs } from "./mode-tabs";
import { PlaceSearch } from "./place-search";
import type { ParkingState } from "./use-parking";
import type { InfoKind } from "./info-dialog";

type Props = { state: ParkingState; onInfo: (kind: InfoKind) => void; expanded: boolean; onExpand: () => void; onSelect: (id: string) => void; onSelectLot: (id: string) => void };

function LotList({ state, onSelectLot }: Pick<Props, "state" | "onSelectLot">) {
  if (state.lotStatus === "loading") return <div className="empty-state" role="status"><LoaderCircle size={26} className="animate-spin" /><h3>주변 주차장을 찾고 있어요</h3></div>;
  if (state.lotStatus === "error") return <div className="empty-state" role="alert"><CircleParking size={28} strokeWidth={1.6} /><h3>주차장 정보를 불러오지 못했어요</h3><p>인터넷 연결을 확인하거나 잠시 뒤 다시 시도해주세요. 주차장이 없다는 뜻은 아닙니다.</p><button onClick={state.retryLots}>다시 시도</button></div>;
  if (!state.visibleLots.length) return <div className="empty-state"><CircleParking size={28} strokeWidth={1.6} /><h3>반경 {state.radius}m 안에 등록된 주차장이 없어요</h3><p>지도에 등록되지 않은 주차장이 있을 수 있어요.</p>{state.radius < 1000 && <button onClick={() => state.setRadius(1000)}>1km로 넓히기 <ArrowRight size={14} /></button>}</div>;
  return <>{state.visibleLots.map(lot => <LotCard key={lot.id} lot={lot} selected={state.selectedLot?.id === lot.id} saved={state.savedLots.some(item => item.id === lot.id)} onSelect={() => onSelectLot(lot.id)} onSave={() => state.toggleSaveLot(lot)} />)}</>;
}

export function ParkingSidebar({ state, onInfo, expanded, onExpand, onSelect, onSelectLot }: Props) {
  const cameraCards = (cameras: ParkingState["cameras"]) => cameras.map((camera, index) => <CameraCard key={camera.id} camera={camera} index={index} selected={state.selectedId === camera.id} saved={state.saved.includes(camera.id)} onSelect={() => onSelect(camera.id)} onSave={() => state.toggleSave(camera.id)} />);
  const heading = state.mode === "lots" ? "주변 주차장" : state.mode === "nearby" ? "주변 CCTV 예시" : "저장한 곳";
  const count = state.mode === "lots" ? state.lotTotal : state.mode === "nearby" ? state.visibleCameras.length : state.savedLots.length + state.visibleCameras.length;
  const caption = state.mode === "lots"
    ? state.lotTotal > MAX_LOTS ? `가까운 ${MAX_LOTS}곳만 표시 · 직선거리` : "OpenStreetMap 등록 정보 · 직선거리"
    : state.mode === "nearby" ? "실제 단속 정보가 아닌 화면 체험용 가상 CCTV" : "이 기기에만 저장돼요 · CCTV는 반경 안의 가상 예시만 표시";
  return <aside className={`parking-sidebar ${expanded ? "mobile-expanded" : ""}`} aria-label="주차장 검색 및 목록">
    <button className="mobile-sheet-handle" onClick={onExpand} aria-expanded={expanded} aria-label={expanded ? "목록 접기" : "목록 펼치기"}><span /></button>
    <div className="sidebar-intro"><h1>어디에<br />{" "}주차할까요<span>?</span></h1><p className="intro-copy">내 위치나 목적지 주변의 주차장을<br className="desktop-br" /> 찾아 길 안내까지 이어가세요.</p></div>
    <section id="section-search" className="search-section"><PlaceSearch state={state} />
      <div className="radius-filter"><span>탐색 반경</span><div role="group" aria-label="탐색 반경">{[300, 500, 1000].map(radius => <button key={radius} aria-pressed={state.radius === radius} className={state.radius === radius ? "active" : ""} onClick={() => state.setRadius(radius)}>{radius === 1000 ? "1km" : `${radius}m`}</button>)}</div></div>
    </section>
    <div className="mobile-mode-tabs"><ModeTabs state={state} /><button onClick={() => onInfo("guide")}>이용 가이드</button></div>
    <div className="sidebar-divider" />
    <section id={state.mode === "lots" ? "section-parking-list" : "section-camera-list"} className="camera-list-section">
      <div className="camera-list-heading"><h2>{heading} <span>{state.mode === "lots" && state.lotStatus !== "ok" ? "–" : count}</span></h2><span className="sort-label">가까운 순</span></div>
      <p className="list-caption">{caption}</p>
      <div className="camera-list">
        {state.mode === "lots" && <LotList state={state} onSelectLot={onSelectLot} />}
        {state.mode === "saved" && state.savedLots.map(lot => <LotCard key={lot.id} lot={lot} selected={state.selectedLot?.id === lot.id} saved onSelect={() => onSelectLot(lot.id)} onSave={() => state.toggleSaveLot(lot)} />)}
        {state.mode !== "lots" && cameraCards(state.visibleCameras)}
        {state.mode === "nearby" && !count && <div className="empty-state"><Camera size={28} strokeWidth={1.6} /><h3>이 위치에는 CCTV 예시가 없어요</h3><p>실제 CCTV 정보는 아직 연동되지 않았어요. 카메라가 없다는 의미는 아닙니다.</p><button onClick={state.resetSample}>예시 지역 둘러보기 <ArrowRight size={14} /></button></div>}
        {state.mode === "saved" && !count && <div className="empty-state"><Bookmark size={28} strokeWidth={1.6} /><h3>저장한 곳이 없어요</h3><p>주차장 카드의 북마크를 누르면 여기에 모여요.</p></div>}
      </div>
    </section>
    <section id="section-disclaimer" data-section-locked="true" className="sidebar-disclaimer"><ShieldAlert size={20} /><div><h3>길가 주차는 현장 표지판을 확인하세요</h3><p>CCTV 유무와 관계없이 단속될 수 있어요.</p><button onClick={() => onInfo("data")}>데이터 안내 <ArrowUpRight size={12} /></button></div></section>
    <footer className="sidebar-footer"><span>© 2026 PARKGUARD</span><button onClick={() => onInfo("about")}>서비스 안내 <ArrowUpRight size={11} /></button></footer>
  </aside>;
}
