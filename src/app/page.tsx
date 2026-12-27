import ParkingApp from "@/features/parking/parking-app";
export default function Home() {
  return <><ParkingApp /><noscript><main><h1>파크가드 · 단속 CCTV와 주차장 지도</h1><p>주변의 고정식 주정차 단속 CCTV와 주차장을 확인하는 모바일 웹앱입니다.</p><p>지도 상호작용에는 JavaScript가 필요합니다. CCTV가 없는 곳에서도 단속될 수 있으므로 현장 표지판을 확인하세요.</p></main></noscript></>;
}
