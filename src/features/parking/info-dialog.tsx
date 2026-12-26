import { CircleParking, Crosshair, MapPin, Navigation, ShieldCheck, ArrowUpRight } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

export type InfoKind = "guide" | "data" | "about" | null;
export function InfoDialog({ kind, onClose }: { kind: InfoKind; onClose: () => void }) {
  return <Dialog open={kind !== null} onOpenChange={open => { if (!open) onClose(); }}><DialogContent>
    <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fff4d6] text-[#9b731d]"><ShieldCheck size={24} /></div>
    <DialogTitle className="mb-2 pr-8 text-2xl font-bold tracking-tight">{kind === "guide" ? "주차 전, 이렇게 확인해요" : kind === "about" ? "조금 더 신중한 주차를 위해" : "실제 정보와 예시를 구분해요"}</DialogTitle>
    <DialogDescription className="mb-6 text-sm leading-6 text-[#778082]">{kind === "guide" ? "목적지를 정하고, 주변 주차장을 비교한 뒤 길 안내로 이어가세요." : "파크가드는 주정차 단속 정보를 살펴보는 도구이며, 주차 가능 여부를 판단하거나 단속 면제를 보장하지 않습니다."}</DialogDescription>
    {kind === "guide" ? <div className="space-y-5">
      {[
        { Icon: Crosshair, title: "주차할 지점을 정하세요", text: "내 위치 버튼, 장소 검색, 지도 누르기 중 편한 방법으로 정하세요. 위치 권한이 없어도 쓸 수 있어요." },
        { Icon: CircleParking, title: "주변 주차장을 비교하세요", text: "거리, 요금, 총 주차면을 보고 고르세요. 등록되지 않은 정보는 ‘미확인’으로 표시해요." },
        { Icon: Navigation, title: "길 안내로 이동하세요", text: "상세 화면에서 카카오맵 길 안내를 열 수 있어요. 조작은 출발 전이나 안전하게 정차한 뒤에 해주세요." },
      ].map(({ Icon, title, text }, i) => <div key={title} className="flex gap-4"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f5f5f0] text-[#687575]"><Icon size={19} /></div><div><h3 className="mb-1 text-sm font-bold">{i + 1}. {title}</h3><p className="text-[13px] leading-6 text-[#778082]">{text}</p></div></div>)}
    </div> : <div className="space-y-4 text-sm leading-6 text-[#667375]">
      <div className="rounded-2xl border border-[#efdfb7] bg-[#fff9ec] p-4"><strong className="block text-[#806124]">단속 CCTV는 가상 예시입니다.</strong><p className="mt-1">CCTV 설치 지점, 운영시간, 방향, 각도와 범위는 UI를 위한 가상 예시입니다. 실제 가동 상태는 제공하지 않습니다.</p></div>
      <p>주차장은 OpenStreetMap 이용자가 등록한 실제 정보입니다. 빠지거나 오래된 정보가 있을 수 있고, 총 주차면은 현재 빈자리 수가 아닙니다. 출입이 제한된 곳으로 등록된 주차장은 표시하지 않습니다.</p>
      <p>공개 CCTV 위치정보가 있어도 실시간 가동 상태나 정확한 촬영 범위까지 확인할 수 있는 것은 아닙니다. 예정된 운영시간과 실제 단속 여부는 별개의 정보입니다.</p>
      <p>고정 CCTV 외에도 이동식 단속과 주민 신고 등이 있을 수 있어요. 현장 표지판과 주정차 규정을 먼저 확인하세요.</p>
      <div className="border-t border-[#eceee8] pt-4"><h3 className="mb-1 flex items-center gap-2 font-semibold text-[#29373b]"><MapPin size={15} /> 위치정보 안내</h3><p className="text-xs leading-5">위치는 버튼을 누를 때만 요청하며 파크가드 서버에 저장하지 않습니다. 저장한 곳은 이 기기에만 저장되며 앱이나 브라우저 데이터를 지우면 사라집니다. 지도(OpenStreetMap), 장소 검색(Nominatim), 주차장 조회(Private.coffee) 서버에 IP와 선택 지점 좌표, 검색어가 전달됩니다.</p></div>
      <a className="inline-flex items-center gap-1 text-xs font-semibold text-[#536b75] underline underline-offset-4" href="https://data.seoul.go.kr/dataList/OA-20473/S/1/datasetView.do" target="_blank" rel="noreferrer">공공데이터 제공 항목 참고 <ArrowUpRight size={13} /></a>
    </div>}
    <div className="mt-6 rounded-xl bg-[#f3f4ee] p-3 text-center text-xs font-medium text-[#677374]">표시 영역 밖이어도 주차 가능한 곳은 아닐 수 있어요.</div>
  </DialogContent></Dialog>;
}
