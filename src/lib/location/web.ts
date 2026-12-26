import type { LocationResult } from "./types";

/** 일반 웹 브라우저의 위치 API. 권한 창은 이 함수를 호출할 때만 뜬다. */
export function getWebLocation(): Promise<LocationResult> {
  if (!navigator.geolocation) return Promise.resolve({ ok: false, code: "unsupported" });
  return new Promise(resolve => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({
        ok: true,
        position: { lat: coords.latitude, lng: coords.longitude },
        accuracy: coords.accuracy,
        approximate: coords.accuracy > 1000,
      }),
      error => resolve({ ok: false, code: error.code === 1 ? "denied" : error.code === 3 ? "timeout" : "unavailable" }),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 },
    );
  });
}
