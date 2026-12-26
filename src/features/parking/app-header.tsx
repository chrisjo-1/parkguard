import { ArrowUpRight, Camera, Crosshair, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ParkingState } from "./use-parking";
import type { InfoKind } from "./info-dialog";
import { ModeTabs } from "./mode-tabs";

export function AppHeader({ state, onInfo }: { state: ParkingState; onInfo: (kind: InfoKind) => void }) {
  return <header id="section-header" className="app-header">
    <a href="/" className="brand" aria-label="파크가드 홈"><span className="brand-mark"><Camera size={22} strokeWidth={2.4} /></span><span><strong>PARK<span>GUARD</span><i /></strong><small>주차 전 확인하고, 가까운 주차장으로</small></span></a>
    <nav aria-label="메인 메뉴" className="header-nav"><ModeTabs state={state} /><button onClick={() => onInfo("guide")}>이용 가이드 <ArrowUpRight size={13} /></button></nav>
    <div className="header-actions"><span className="preview-badge"><i /> 체험판</span><Button variant="default" onClick={state.locate} disabled={state.isLocating} className="header-locate" aria-label="현재 위치 찾기">{state.isLocating ? <LoaderCircle className="animate-spin" size={16} /> : <Crosshair size={16} />}<span>{state.isLocating ? "위치 확인 중" : "내 위치 찾기"}</span></Button></div>
  </header>;
}
