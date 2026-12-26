import { Bookmark, Cctv, Clock3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { LocatedCamera } from "./types";

export type CameraCardProps = {
  camera: LocatedCamera;
  index: number;
  selected: boolean;
  saved: boolean;
  onSelect: () => void;
  onSave: () => void;
};

function formatDistance(distance: number) {
  return distance < 1000
    ? `${Math.round(distance)}m`
    : `${(distance / 1000).toFixed(1)}km`;
}

export function CameraCard({
  camera,
  index,
  selected,
  saved,
  onSelect,
  onSave,
}: CameraCardProps) {
  const titleId = `camera-card-title-${camera.id}`;

  return (
    <article
      className={cn(
        "relative rounded-2xl border bg-[#fff] p-4 text-[#243238] transition-colors",
        selected
          ? "border-[#f4be3f] bg-[#fff9eb] shadow-[0_3px_14px_rgba(244,190,63,0.08)]"
          : "border-[#e8e9e4] hover:border-[#d3d7d1] hover:bg-[#fdfdfa]",
      )}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-labelledby={titleId}
        aria-label={`${camera.name} CCTV 선택`}
        aria-pressed={selected}
        className="absolute inset-0 z-10 cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4be3f] focus-visible:ring-offset-2"
      />

      <div className="pointer-events-none flex items-start gap-3">
        <div
          aria-hidden="true"
          className={cn(
            "relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
            selected ? "bg-[#f9e8b6] text-[#785a18]" : "bg-[#f2f3ee] text-[#7e8888]",
          )}
        >
          <Cctv className="h-5 w-5" strokeWidth={1.7} />
          <span className="absolute -bottom-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full border border-[#e8e9e4] bg-[#fff] px-0.5 text-[9px] font-bold text-[#7e8888]">
            {index + 1}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 id={titleId} className="min-w-0 text-[14px] font-semibold leading-5 tracking-[-0.025em]">
              {camera.name}
            </h3>
            <span className="shrink-0 text-[14px] font-bold leading-5 tabular-nums">
              {formatDistance(camera.distance)}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] leading-4">
            <span className="rounded-md bg-[#efefe9] px-1.5 py-0.5 text-[#64706e]">
              주정차 단속 · 예시
            </span>
            <span className="rounded-md border border-[#e8e9e4] bg-[#fff] px-1.5 py-0.5 text-[#7e8888]">
              실시간 미확인
            </span>
          </div>
          <p className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 pr-8 text-[11px] leading-5 text-[#7e8888]">
            <Clock3 aria-hidden="true" className="h-3 w-3 shrink-0" />
            <span>예시 운영시간</span>
            <span className="tabular-nums text-[#5d696a]">{camera.sampleHours}</span>
          </p>
        </div>
      </div>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn(
          "absolute bottom-2.5 right-2.5 z-20 h-9 w-9 rounded-xl",
          saved ? "text-[#9a7019] hover:bg-[#f9e8b6]" : "text-[#7e8888]",
        )}
        aria-label={`${camera.name} ${saved ? "저장 해제" : "저장"}`}
        aria-pressed={saved}
        onClick={(event) => {
          event.stopPropagation();
          onSave();
        }}
      >
        <Bookmark aria-hidden="true" className="h-[17px] w-[17px]" fill={saved ? "currentColor" : "none"} strokeWidth={1.7} />
      </Button>
    </article>
  );
}
