import { Bookmark } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistance } from "@/lib/geo";
import { lotName, type LocatedLot } from "./types";

export function LotCard({ lot, selected, saved, onSelect, onSave }: { lot: LocatedLot; selected: boolean; saved: boolean; onSelect: () => void; onSave: () => void }) {
  return <article className={cn("lot-card", selected && "selected")}>
    <button type="button" className="lot-card-hit" onClick={onSelect} aria-pressed={selected} aria-label={`${lotName(lot)} 선택, ${formatDistance(lot.distance)}`} />
    <div className="lot-card-body">
      <span className="lot-mark" aria-hidden="true">P</span>
      <div><h3 className={lot.name ? "" : "unnamed"}>{lotName(lot)}</h3>
        <p>{[lot.fee ?? "요금 미확인", lot.capacity !== null ? `총 ${lot.capacity}면` : null, lot.kind, lot.access && lot.access !== "일반 이용" ? lot.access : null].filter(Boolean).join(" · ")}</p></div>
      <strong>{formatDistance(lot.distance)}</strong>
    </div>
    <button type="button" className={cn("lot-save", saved && "saved")} onClick={onSave} aria-pressed={saved} aria-label={`${lotName(lot)} ${saved ? "저장 해제" : "저장"}`}><Bookmark size={18} strokeWidth={1.7} fill={saved ? "currentColor" : "none"} /></button>
  </article>;
}
