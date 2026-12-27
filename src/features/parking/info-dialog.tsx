import { Cctv, CircleParking, Crosshair, MapPin, ShieldCheck } from "lucide-react";
import { RULES_CHECKED_ON } from "@/features/cctv/agency-rules";
import { CCTV_DATA } from "@/features/cctv/load-cameras";
import { SOURCES } from "@/features/cctv/types";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

export type InfoKind = "guide" | "data" | "about" | null;
export function InfoDialog({ kind, onClose }: { kind: InfoKind; onClose: () => void }) {
  return <Dialog open={kind !== null} onOpenChange={open => { if (!open) onClose(); }}><DialogContent>
    <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fff4d6] text-[#9b731d]"><ShieldCheck size={24} /></div>
    <DialogTitle className="mb-2 pr-8 text-2xl font-bold tracking-tight">{kind === "guide" ? "주차 전, 이렇게 확인해요" : kind === "about" ? "조금 더 신중한 주차를 위해" : "어떤 자료를 보여주나요"}</DialogTitle>
    <DialogDescription className="mb-6 text-sm leading-6 text-[#778082]">{kind === "guide" ? "목적지 주변의 단속 CCTV를 살펴보고, 가까운 주차장으로 이동하세요." : "파크가드는 주정차 단속 정보를 살펴보는 도구이며, 주차 가능 여부를 판단하거나 단속 면제를 보장하지 않습니다."}</DialogDescription>
    {kind === "guide" ? <div className="space-y-5">
      {[
        { Icon: Crosshair, title: "주차할 지점을 정하세요", text: "내 위치 버튼, 장소 검색, 지도 누르기 중 편한 방법으로 정하세요. 위치 권한이 없어도 쓸 수 있어요." },
        { Icon: Cctv, title: "단속 CCTV를 확인하세요", text: "주변의 고정식 주정차 단속 카메라와 거리를 보여줘요. 카메라를 누르면 위치와 관리기관을 볼 수 있어요." },
        { Icon: CircleParking, title: "주차장으로 이동하세요", text: "요금과 총 주차면을 비교하고, 상세 화면에서 카카오맵 길 안내를 열 수 있어요. 조작은 출발 전이나 안전하게 정차한 뒤에 해주세요." },
      ].map(({ Icon, title, text }, i) => <div key={title} className="flex gap-4"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f5f5f0] text-[#687575]"><Icon size={19} /></div><div><h3 className="mb-1 text-sm font-bold">{i + 1}. {title}</h3><p className="text-[13px] leading-6 text-[#778082]">{text}</p></div></div>)}
    </div> : <div className="space-y-4 text-sm leading-6 text-[#667375]">
      <div className="rounded-2xl border border-[#efdfb7] bg-[#fff9ec] p-4"><strong className="block text-[#806124]">단속 CCTV {CCTV_DATA.total.toLocaleString("ko-KR")}대</strong><p className="mt-1">정부와 지자체가 공개한 고정식 불법주정차 단속 카메라입니다. 서울은 25개 구 전체를 담았고, 그 밖의 지역은 자료를 공개한 시·군·구만 표시합니다.</p></div>
      <ul className="list-disc space-y-1 pl-5">{Object.values(SOURCES).map(source => <li key={source.url}><a className="underline underline-offset-4" href={source.url} target="_blank" rel="noreferrer">{source.label}</a></li>)}</ul>
      <p><strong className="text-[#29373b]">단속 범위</strong>는 카메라 반경 약 100m의 원입니다. 강남구·파주시 등이 안내하는 값이며, 안내가 없는 지역은 같은 값을 추정으로 적용해 점선으로 표시합니다. 건물이나 도로 모양에 따라 실제 범위는 다릅니다.</p>
      <p><strong className="text-[#29373b]">단속 시간</strong>은 지자체 안내나 발표를 확인한 지역만 표시합니다({RULES_CHECKED_ON} 확인). 카메라마다 다를 수 있고, 절대 주정차 금지구역은 유예 시간에도 단속됩니다. 촬영 방향과 실시간 영상, 가동 여부는 공개되지 않습니다. 좌표가 잘못된 것으로 보이는 일부 자료는 제외했습니다.</p>
      <p>주차장은 OpenStreetMap 이용자가 등록한 실제 정보입니다. 빠지거나 오래된 정보가 있을 수 있고, 총 주차면은 현재 빈자리 수가 아닙니다. 출입이 제한된 곳으로 등록된 주차장은 표시하지 않습니다.</p>
      <p>고정 CCTV 외에도 이동식 단속과 주민 신고 등이 있을 수 있어요. 현장 표지판과 주정차 규정을 먼저 확인하세요.</p>
      <div className="border-t border-[#eceee8] pt-4"><h3 className="mb-1 flex items-center gap-2 font-semibold text-[#29373b]"><MapPin size={15} /> 위치정보 안내</h3><p className="text-xs leading-5">위치는 버튼을 누를 때만 요청하며 파크가드 서버에 저장하지 않습니다. 저장한 곳은 이 기기에만 저장되며 앱이나 브라우저 데이터를 지우면 사라집니다. 지도(OpenStreetMap), 장소 검색(Nominatim), 주차장 조회(Private.coffee) 서버에 IP와 선택 지점 좌표, 검색어가 전달됩니다.</p></div>
    </div>}
    <div className="mt-6 rounded-xl bg-[#f3f4ee] p-3 text-center text-xs font-medium text-[#677374]">CCTV가 없어도 주차 가능한 곳은 아닐 수 있어요.</div>
  </DialogContent></Dialog>;
}
