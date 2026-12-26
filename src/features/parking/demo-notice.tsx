"use client";
import { useEffect, useState } from "react";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { exitApp, useBackHandler } from "@/lib/native/back-navigation";

const NOTICE_KEY = "parkguard-demo-notice-v2";

/** 첫 실행 안내. 확인 버튼을 눌러야 닫히고, 확인한 기기에서는 다시 뜨지 않는다. */
export function DemoNotice() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    try { setOpen(localStorage.getItem(NOTICE_KEY) !== "confirmed"); } catch { setOpen(true); }
  }, []);
  useBackHandler(open, () => void exitApp());
  const confirm = () => {
    try { localStorage.setItem(NOTICE_KEY, "confirmed"); } catch { /* 저장할 수 없으면 다음 실행 때 다시 안내한다. */ }
    setOpen(false);
  };

  return <Dialog open={open}><DialogContent closable={false}>
    <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fff4d6] text-[#9b731d]"><TriangleAlert size={24} strokeWidth={1.8} /></div>
    <DialogTitle className="mb-2 text-xl font-bold leading-8 tracking-tight">시작하기 전에 확인해주세요</DialogTitle>
    <DialogDescription className="text-[15px] leading-7 text-[#5f6c6f]">파크가드 체험판입니다. 주차장은 지도에 등록된 실제 정보지만, 단속 CCTV는 모두 가상 예시이며 실제 단속·주차 허용 정보가 아닙니다.</DialogDescription>
    <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-[#5f6c6f]">
      <li>빈자리는 알 수 없고 주차장 정보가 실제와 다를 수 있어요. 현장 안내와 표지판을 확인하세요.</li>
      <li>위치는 ‘내 위치’ 버튼을 누를 때만 사용해요. 주변 주차장을 찾기 위해 선택한 지점의 좌표가 지도·주차장 정보 서버로 전달되며, 파크가드는 이를 저장하지 않아요.</li>
    </ul>
    <Button type="button" className="mt-6 h-12 w-full text-[15px]" onClick={confirm}>이해했어요</Button>
  </DialogContent></Dialog>;
}
