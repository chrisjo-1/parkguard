import { Bookmark, Cctv } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistance } from "@/lib/geo";
import type { LocatedCamera } from "./types";

export function CameraCard({ camera, selected, saved, onSelect, onSave }: { camera: LocatedCamera; selected: boolean; saved: boolean; onSelect: () => void; onSave: () => void }) {
  return <article className={cn("lot-card cctv-card", selected && "selected")}>
    <button type="button" className="lot-card-hit" onClick={onSelect} aria-pressed={selected} aria-label={`단속 CCTV ${camera.name} 선택, ${formatDistance(camera.distance)}`} />
    <div className="lot-card-body">
      <span className="lot-mark" aria-hidden="true"><Cctv size={18} strokeWidth={1.8} /></span>
      <div><h3>{camera.name}</h3><p>{camera.schoolZone && <b>어린이보호구역 · </b>}{camera.address || camera.agency}</p></div>
      <strong>{formatDistance(camera.distance)}</strong>
    </div>
    <button type="button" className={cn("lot-save", saved && "saved")} onClick={onSave} aria-pressed={saved} aria-label={`${camera.name} ${saved ? "저장 해제" : "저장"}`}><Bookmark size={18} strokeWidth={1.7} fill={saved ? "currentColor" : "none"} /></button>
  </article>;
}
