import { Bookmark, Cctv, Info, MapPin, Radar, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { LocatedCamera } from "./types";

export type CameraDetailProps = {
  camera: LocatedCamera | null;
  saved: boolean;
  onSave: () => void;
  onClose: () => void;
  onInfo: () => void;
};

function formatDistance(distance: number) {
  return distance < 1000
    ? `${Math.round(distance)}m`
    : `${(distance / 1000).toFixed(1)}km`;
}

export function CameraDetail({
  camera,
  saved,
  onSave,
  onClose,
  onInfo,
}: CameraDetailProps) {
  if (!camera) return null;

  return (
    <section
      id="section-camera-detail"
      data-section-locked="true"
      aria-labelledby="camera-detail-title"
      className="relative w-full rounded-[22px] border border-[#e8e9e4] bg-[#fff] p-5 text-[#243238] shadow-[0_12px_40px_rgba(36,50,56,0.12)]"
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onClose}
        aria-label="CCTV 상세 정보 닫기"
        className="absolute right-3 top-3 h-8 w-8 text-[#7e8888]"
      >
        <X aria-hidden="true" className="h-4 w-4" />
      </Button>

      <p className="flex items-center gap-1.5 pr-7 text-[11px] font-semibold text-[#9a7019]">
        <Cctv aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.7} />
        선택한 CCTV · 예시
      </p>
      <h2 id="camera-detail-title" className="mt-2 pr-4 text-[18px] font-bold leading-7 tracking-[-0.035em]">
        {camera.name}
      </h2>
      <p className="mt-1.5 flex items-start gap-1 text-[11px] leading-[18px] text-[#7e8888]">
        <MapPin aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.7} />
        <span>{camera.address}</span>
      </p>

      <dl className="mt-4 grid grid-cols-2 rounded-xl border border-[#e8e9e4] bg-[#fafaf7] py-3">
        <div className="min-w-0 border-r border-[#e8e9e4] px-3">
          <dt className="text-[10px] text-[#7e8888]">예시 운영시간</dt>
          <dd className="mt-1 text-[13px] font-semibold tabular-nums">{camera.sampleHours}</dd>
        </div>
        <div className="min-w-0 px-3">
          <dt className="text-[10px] text-[#7e8888]">선택 지점 거리</dt>
          <dd className="mt-1 text-[13px] font-semibold tabular-nums">{formatDistance(camera.distance)}</dd>
        </div>
      </dl>

      <div className="mt-3 rounded-xl border border-[#f4be3f]/50 bg-[#fff9eb] px-3 py-3">
        <p className="flex items-center gap-1.5 text-[12px] font-semibold text-[#785a18]">
          <Radar aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={1.7} />
          방향·범위는 시각화 예시예요
        </p>
        <p className="mt-1.5 pl-[22px] text-[10px] leading-4 text-[#97825b]">
          예시 범위 {camera.range}m · 예시 각도 {camera.angle}°
        </p>
      </div>
      <p className="mt-2.5 text-[11px] leading-[18px] text-[#7e8888]">
        실시간 가동 여부는 확인되지 않았어요.
      </p>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#e8e9e4] pt-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onInfo}
          className="h-9 gap-1.5 px-1.5 text-[11px] font-medium text-[#7e8888]"
        >
          <Info aria-hidden="true" className="h-3.5 w-3.5" />
          이 정보에 대해
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onSave}
          aria-label={`${camera.name} ${saved ? "저장 해제" : "저장"}`}
          aria-pressed={saved}
          className={cn(
            "h-9 gap-1.5 border-[#e8e9e4] text-[11px] text-[#243238]",
            saved && "border-[#f4be3f]/60 bg-[#fff9eb] text-[#9a7019] hover:bg-[#f9e8b6]",
          )}
        >
          <Bookmark aria-hidden="true" className="h-3.5 w-3.5" fill={saved ? "currentColor" : "none"} strokeWidth={1.7} />
          {saved ? "저장됨" : "저장"}
        </Button>
      </div>
    </section>
  );
}
