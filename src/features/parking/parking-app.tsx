"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { ArrowDown, Cctv, Check, Compass, Crosshair, Info, Layers, List, LoaderCircle, MapPin, Minus, Plus, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppHeader } from "./app-header";
import { ParkingSidebar } from "./parking-sidebar";
import { CameraDetail } from "@/features/cctv/camera-detail";
import { InfoDialog, type InfoKind } from "./info-dialog";
import { useParking } from "./use-parking";
import { LotDetail } from "@/features/parking-lots/lot-detail";
import { DemoNotice } from "./demo-notice";
import { useAndroidBackButton, useBackHandler } from "@/lib/native/back-navigation";

const ParkingMap = dynamic(() => import("./parking-map"), { ssr: false, loading: () => <div className="map-loading"><Compass size={32} /><span>주변 지도를 준비하고 있어요</span><small>OpenStreetMap</small></div> });

export default function ParkingApp() {
  const state = useParking();
  const [info, setInfo] = useState<InfoKind>(null);
  const [layersOpen, setLayersOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const toggleList = () => { setExpanded(!expanded); state.closeDetail(); };
  const layers = [
    { label: "단속 CCTV", on: state.showCameras, toggle: () => state.setShowCameras(!state.showCameras) },
    { label: "단속 범위(약 100m)", on: state.showRanges, toggle: () => state.setShowRanges(!state.showRanges) },
    { label: "주차장", on: state.showLots, toggle: () => state.setShowLots(!state.showLots) },
    { label: "탐색 반경", on: state.showRadius, toggle: () => state.setShowRadius(!state.showRadius) },
  ];
  const listLabel = state.mode === "saved" ? "저장한 곳 보기"
    : state.mode === "lots" ? state.lotStatus === "ok" ? `주차장 ${state.lotTotal}곳 보기` : "주차장 목록 보기"
    : state.cameraStatus === "ok" ? state.cameraCovered ? `단속 CCTV ${state.cameraTotal}대 보기` : "단속 CCTV 자료 없음" : "단속 CCTV 목록 보기";
  useBackHandler(state.mode !== "cctv", () => state.setMode("cctv"));
  useBackHandler(expanded, () => setExpanded(false));
  useBackHandler(state.selectedCamera !== null || state.selectedLot !== null, state.closeDetail);
  useBackHandler(layersOpen, () => setLayersOpen(false));
  useBackHandler(info !== null, () => setInfo(null));
  useAndroidBackButton(() => state.setMessage("한 번 더 누르면 앱이 종료돼요."));
  const zoom = (delta: number) => window.dispatchEvent(new CustomEvent("parkguard-zoom", { detail: delta }));

  return <div className="parking-app">
    <AppHeader state={state} onInfo={setInfo} />
    <main className="app-workspace">
      <ParkingSidebar state={state} onInfo={setInfo} expanded={expanded} onExpand={toggleList} onSelect={camera => { state.selectCamera(camera); setExpanded(false); }} onSelectLot={lot => { state.selectLot(lot); setExpanded(false); }} />
      <section id="section-map" className="map-section" aria-label="주차 예정 지점과 주변 단속 CCTV·주차장 지도">
        <ParkingMap lots={state.mapLots} cameras={state.mapCameras} selectedId={state.selectedId} myLocation={state.myLocation} target={state.target} focus={state.focus} radius={state.radius} showRadius={state.showRadius} showRanges={state.showCameras && state.showRanges} onTarget={state.chooseTarget} onSelect={state.selectCamera} onSelectLot={state.selectLot} />
        <div className="map-location-panel"><span className="location-pill"><MapPin size={15} /><strong>{state.locationLabel}</strong><span className="location-divider" /><small>{state.cameraStatus === "ok" && state.cameraCovered ? `단속 CCTV ${state.cameraTotal}대` : `반경 ${state.radius}m`}</small></span></div>
        <div className="map-top-actions"><Button variant="outline" size="icon" onClick={() => setLayersOpen(!layersOpen)} aria-label="지도 레이어 설정" aria-expanded={layersOpen} className={layersOpen ? "!bg-[#fff4d6] !border-[#edc967]" : ""}><Layers size={19} /></Button><Button variant="outline" size="icon" className="help-map-button" onClick={() => setInfo("guide")} aria-label="지도 이용 안내"><Info size={19} /></Button>
          {layersOpen && <div className="layers-menu"><h3>지도 표시 설정</h3>{layers.map(layer => <button key={layer.label} role="switch" aria-checked={layer.on} onClick={layer.toggle}><span className={`layer-check ${layer.on ? "checked" : ""}`}>{layer.on && <Check size={12} />}</span><span>{layer.label}</span></button>)}</div>}
        </div>
        {state.coveringCount > 0
          ? <div className="map-instruction covered" role="status"><Cctv size={15} /> 선택 지점이 단속 CCTV {state.coveringCount}대의 범위 안이에요</div>
          : <div className="map-instruction"><span className="instruction-dot" /> 지도를 눌러 주차할 지점을 정해보세요 <ArrowDown size={13} /></div>}
        <div className="map-side-controls"><span className="north-indicator"><Compass size={24} /><small>N</small></span><div className="zoom-controls"><button aria-label="지도 확대" onClick={() => zoom(1)}><Plus size={19} /></button><span /><button aria-label="지도 축소" onClick={() => zoom(-1)}><Minus size={19} /></button></div><Button variant="outline" size="icon" onClick={state.locate} disabled={state.isLocating} aria-label="내 위치로 이동" className="map-current-location">{state.isLocating ? <LoaderCircle className="animate-spin" size={19} /> : <Crosshair size={19} />}</Button><Button variant="outline" size="icon" onClick={state.resetTarget} aria-label="처음 위치로 돌아가기"><RotateCcw size={17} /></Button></div>
        <div className="map-legend"><div className="legend-items"><span><i className="legend-camera"><Cctv size={11} /></i> CCTV</span><span><i className="legend-range" /> 약 100m</span><span><i className="legend-lot">P</i> 주차장</span><span><i className="legend-target" /> 선택 지점</span>{state.myLocation && <span><i className="legend-me" /> 내 위치</span>}</div></div>
        {state.selectedCamera && <div className="detail-position"><CameraDetail camera={state.selectedCamera} saved={state.savedCameras.some(camera => camera.id === state.selectedCamera!.id)} onSave={() => state.toggleSaveCamera(state.selectedCamera!)} onClose={state.closeDetail} /></div>}
        {state.selectedLot && <div className="detail-position"><LotDetail lot={state.selectedLot} saved={state.savedLots.some(lot => lot.id === state.selectedLot!.id)} onSave={() => state.toggleSaveLot(state.selectedLot!)} onClose={state.closeDetail} /></div>}
        {state.mode === "cctv" && state.cameraStatus === "ok" && !state.cameraCovered && <div className="unconnected-note"><Info size={19} /><div><strong>이 주변은 공개된 단속 CCTV 자료가 없어요</strong><p>카메라가 없다는 뜻이 아니에요. 현장 표지판을 확인하세요.</p></div></div>}
        <button className="mobile-list-toggle" onClick={toggleList}><List size={16} />{expanded ? "지도 보기" : listLabel}</button>
      </section>
    </main>
    {state.message && <div className="toast-message" role="status"><Info size={18} /><p>{state.message}</p><button aria-label="안내 닫기" onClick={() => state.setMessage("")}><X size={16} /></button></div>}
    <InfoDialog kind={info} onClose={() => setInfo(null)} />
    <DemoNotice />
  </div>;
}
