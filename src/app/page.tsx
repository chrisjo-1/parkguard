import ParkingApp from "@/features/parking/parking-app";
export default function Home() {
  return <><ParkingApp /><noscript><main><h1>파크가드 · 주변 주차장 찾기</h1><p>내 위치나 목적지 주변의 주차장을 찾는 모바일 웹앱입니다. 단속 CCTV는 가상 예시입니다.</p><p>지도 상호작용에는 JavaScript가 필요합니다. 표시 영역 밖에서도 단속될 수 있으므로 현장 표지판을 확인하세요.</p></main></noscript></>;
}
