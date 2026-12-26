"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { ArrowDown, Camera, Check, Compass, Crosshair, Info, Layers, List, LoaderCircle, MapPin, Minus, Plus, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppHeader } from "./app-header";
import { ParkingSidebar } from "./parking-sidebar";
import { CameraDetail } from "./camera-detail";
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
  const toggleList = () => { setExpanded(!expanded); state.setDetailOpen(false); };
  const cctv = state.mode === "nearby";
  useBackHandler(state.mode !== "lots", () => state.setMode("lots"));
  useBackHandler(expanded, () => setExpanded(false));
  useBackHandler(state.detailOpen && state.selected !== null, () => state.setDetailOpen(false));
  useBackHandler(state.selectedLot !== null, state.closeLot);
  useBackHandler(layersOpen, () => setLayersOpen(false));
  useBackHandler(info !== null, () => setInfo(null));
  useAndroidBackButton(() => state.setMessage("한 번 더 누르면 앱이 종료돼요."));
  const zoom = (delta: number) => window.dispatchEvent(new CustomEvent("parkguard-zoom", { detail: delta }));

  return <div className="parking-app">
    <AppHeader state={state} onInfo={setInfo} />
    <main className="app-workspace">
      <ParkingSidebar state={state} onInfo={setInfo} expanded={expanded} onExpand={toggleList} onSelect={id => { state.selectCamera(id); setExpanded(false); }} onSelectLot={id => { state.selectLot(id); setExpanded(false); }} />
      <section id="section-map" className="map-section" aria-label="주차 예정 지점과 주변 주차장 지도">
        <ParkingMap lots={state.mapLots} selectedLotId={state.selectedLot?.id ?? null} onSelectLot={state.selectLot} myLocation={state.myLocation} target={state.target} focus={state.focus} cameras={state.mode === "lots" ? [] : state.visibleCameras} selectedId={state.selectedId} radius={state.radius} showRanges={state.showRanges} showRadius={state.showRadius} onTarget={state.chooseTarget} onSelect={id => { state.selectCamera(id); setExpanded(false); }} />
        <div className="map-location-panel"><span className="location-pill"><MapPin size={15} /><strong>{state.locationLabel}</strong><span className="location-divider" /><small>반경 {state.radius}m</small></span>{cctv && <button className="sample-pill" onClick={() => setInfo("data")}><i /> 가상 예시 <Info size={13} /></button>}</div>
        <div className="map-top-actions"><Button variant="outline" size="icon" onClick={() => setLayersOpen(!layersOpen)} aria-label="지도 레이어 설정" aria-expanded={layersOpen} className={layersOpen ? "!bg-[#fff4d6] !border-[#edc967]" : ""}><Layers size={19} /></Button><Button variant="outline" size="icon" className="help-map-button" onClick={() => setInfo("guide")} aria-label="지도 이용 안내"><Info size={19} /></Button>
          {layersOpen && <div className="layers-menu"><h3>지도 표시 설정</h3>{state.mode !== "lots" && <button role="switch" aria-checked={state.showRanges} onClick={() => state.setShowRanges(!state.showRanges)}><span className={`layer-check ${state.showRanges ? "checked" : ""}`}>{state.showRanges && <Check size={12} />}</span><span>예시 시야 범위<small>실제 감시 영역이 아닙니다</small></span></button>}<button role="switch" aria-checked={state.showRadius} onClick={() => state.setShowRadius(!state.showRadius)}><span className={`layer-check ${state.showRadius ? "checked" : ""}`}>{state.showRadius && <Check size={12} />}</span><span>탐색 반경</span></button></div>}
        </div>
        <div className="map-instruction"><span className="instruction-dot" /> 지도를 눌러 주차할 지점을 정해보세요 <ArrowDown size={13} /></div>
        <div className="map-side-controls"><span className="north-indicator"><Compass size={24} /><small>N</small></span><div className="zoom-controls"><button aria-label="지도 확대" onClick={() => zoom(1)}><Plus size={19} /></button><span /><button aria-label="지도 축소" onClick={() => zoom(-1)}><Minus size={19} /></button></div><Button variant="outline" size="icon" onClick={state.locate} disabled={state.isLocating} aria-label="내 위치로 이동" className="map-current-location">{state.isLocating ? <LoaderCircle className="animate-spin" size={19} /> : <Crosshair size={19} />}</Button><Button variant="outline" size="icon" onClick={state.resetSample} aria-label="예시 지역으로 돌아가기"><RotateCcw size={17} /></Button></div>
        <div className="map-legend"><div className="legend-items">{cctv
          ? <><span><i className="legend-camera"><Camera size={11} /></i> CCTV 예시</span><span><i className="legend-range" /> 시야 예시</span></>
          : <span><i className="legend-lot">P</i> 주차장</span>}<span><i className="legend-target" /> 선택 지점</span>{state.myLocation && <span><i className="legend-me" /> 내 위치</span>}</div></div>
        {state.detailOpen && state.selected && <div className="detail-position"><CameraDetail camera={state.selected} saved={state.saved.includes(state.selected.id)} onSave={() => state.toggleSave(state.selected!.id)} onClose={() => state.setDetailOpen(false)} onInfo={() => setInfo("data")} /></div>}
        {state.selectedLot && <div className="detail-position"><LotDetail lot={state.selectedLot} saved={state.savedLots.some(lot => lot.id === state.selectedLot!.id)} onSave={() => state.toggleSaveLot(state.selectedLot!)} onClose={state.closeLot} /></div>}
        {cctv && !state.isSampleArea && <div className="unconnected-note"><Info size={19} /><div><strong>이 지역은 실제 CCTV 정보가 연동되지 않았어요</strong><p>선택한 위치의 실제 CCTV 현황은 아직 제공하지 않습니다.</p></div><button onClick={state.resetSample}>예시 보기</button></div>}
        <button className="mobile-list-toggle" onClick={toggleList}><List size={16} />{expanded ? "지도 보기" : state.mode === "lots" ? state.lotStatus === "ok" ? `주차장 ${state.lotTotal}곳 보기` : "주차장 목록 보기" : cctv ? `CCTV 예시 ${state.visibleCameras.length}개` : "저장한 곳 보기"}</button>
      </section>
    </main>
    {state.message && <div className="toast-message" role="status"><Info size={18} /><p>{state.message}</p><button aria-label="안내 닫기" onClick={() => state.setMessage("")}><X size={16} /></button></div>}
    <InfoDialog kind={info} onClose={() => setInfo(null)} />
    <DemoNotice />
  </div>;
}
