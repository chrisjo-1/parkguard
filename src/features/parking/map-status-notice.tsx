import { RefreshCw, WifiOff } from "lucide-react";
import type { MapStatus } from "./use-map-status";

export function MapStatusNotice({ status, onRetry }: { status: MapStatus; onRetry: () => void }) {
  if (status === "ok") return null;
  const offline = status === "offline";
  return <div className="map-status-notice" role="status">
    <WifiOff size={18} strokeWidth={1.8} />
    <div><strong>{offline ? "인터넷에 연결되어 있지 않아요" : "지도를 불러오지 못했어요"}</strong><p>{offline ? "연결되면 지도를 자동으로 다시 불러와요." : "인터넷 연결을 확인한 뒤 다시 시도해주세요."}</p></div>
    <button onClick={onRetry} disabled={status === "retrying"}><RefreshCw size={13} className={status === "retrying" ? "animate-spin" : ""} />{status === "retrying" ? "불러오는 중" : "다시 시도"}</button>
  </div>;
}
