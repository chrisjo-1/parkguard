import { Geolocation } from "@capacitor/geolocation";
import type { LocationErrorCode, LocationResult } from "./types";

// 플러그인 README의 Android 오류 코드 표를 앱에서 쓰는 다섯 가지 상황으로 줄인다.
const ERROR_CODES: Record<string, LocationErrorCode> = {
  "OS-PLUG-GLOC-0003": "denied",
  "OS-PLUG-GLOC-0007": "disabled",
  "OS-PLUG-GLOC-0009": "disabled",
  "OS-PLUG-GLOC-0010": "timeout",
  "OS-PLUG-GLOC-0016": "disabled",
  "OS-PLUG-GLOC-0017": "disabled",
};

async function onlyApproximateGranted(): Promise<boolean> {
  try {
    const permission = await Geolocation.checkPermissions();
    return permission.coarseLocation === "granted" && permission.location !== "granted";
  } catch {
    // 기기 위치가 꺼져 있으면 여기서 오류가 난다. 아래 요청이 위치 켜기 창을 띄우므로 계속 진행한다.
    return false;
  }
}

/** Android 앱의 네이티브 위치. 권한이 없으면 이 호출 시점에 시스템 권한 창이 뜬다. */
export async function getNativeLocation(): Promise<LocationResult> {
  try {
    // 이미 '대략적 위치'만 허용한 사용자에게 정확한 위치 권한을 매번 다시 묻지 않는다.
    const coarseOnly = await onlyApproximateGranted();
    const { coords } = await Geolocation.getCurrentPosition({
      enableHighAccuracy: !coarseOnly, timeout: 15000, maximumAge: 30000,
    });
    return {
      ok: true,
      position: { lat: coords.latitude, lng: coords.longitude },
      accuracy: coords.accuracy,
      approximate: coarseOnly || await onlyApproximateGranted(),
    };
  } catch (error) {
    const code = (error as { code?: string } | null)?.code ?? "";
    return { ok: false, code: ERROR_CODES[code] ?? "unavailable" };
  }
}
