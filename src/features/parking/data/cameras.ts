import type { Camera, Coordinate } from "../types";

// All camera points and their geometry are fictional UI examples, not public CCTV records.
export const SAMPLE_CENTER: Coordinate = { lat: 37.5008, lng: 127.0363 };
export const SAMPLE_CAMERAS: Camera[] = [
  { id: "demo-01", name: "역삼역 3번 출구 앞", address: "서울 강남구 테헤란로 주변 · 가상 설치 지점", position: { lat: 37.50027, lng: 127.03562 }, bearing: 58, angle: 74, range: 105, sampleHours: "07:00 – 22:00", kind: "회전형" },
  { id: "demo-02", name: "테헤란로 교차로", address: "서울 강남구 테헤란로 주변 · 가상 설치 지점", position: { lat: 37.50217, lng: 127.03695 }, bearing: 214, angle: 66, range: 120, sampleHours: "07:00 – 21:00", kind: "고정형" },
  { id: "demo-03", name: "역삼동 이면도로", address: "서울 강남구 역삼동 주변 · 가상 설치 지점", position: { lat: 37.50038, lng: 127.03853 }, bearing: 302, angle: 85, range: 95, sampleHours: "08:00 – 20:00", kind: "회전형" },
  { id: "demo-04", name: "논현로 진입 구간", address: "서울 강남구 논현로 주변 · 가상 설치 지점", position: { lat: 37.4986, lng: 127.03558 }, bearing: 28, angle: 58, range: 115, sampleHours: "09:00 – 21:00", kind: "고정형" },
];

export const SAMPLE_SEARCHES = [
  { label: "역삼역", description: "서울 강남구 · UI 예시 지역", position: SAMPLE_CENTER },
  { label: "테헤란로", description: "서울 강남구 · UI 예시 지역", position: { lat: 37.5015, lng: 127.0374 } },
  { label: "논현로", description: "서울 강남구 · UI 예시 지역", position: { lat: 37.4993, lng: 127.0354 } },
];
