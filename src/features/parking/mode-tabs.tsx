import type { ParkingState } from "./use-parking";
import type { ViewMode } from "./types";

const TABS: { mode: ViewMode; label: string }[] = [
  { mode: "cctv", label: "단속 CCTV" }, { mode: "lots", label: "주차장" }, { mode: "saved", label: "저장" },
];
export function ModeTabs({ state }: { state: ParkingState }) {
  const savedCount = state.savedLots.length + state.savedCameras.length;
  return <>{TABS.map(tab => <button key={tab.mode} className={state.mode === tab.mode ? "active" : ""} aria-pressed={state.mode === tab.mode} onClick={() => state.setMode(tab.mode)}>{tab.label}{tab.mode === "saved" && savedCount > 0 && <span className="nav-count">{savedCount}</span>}</button>)}</>;
}
