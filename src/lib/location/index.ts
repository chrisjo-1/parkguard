import { isNativeApp } from "@/lib/native/platform";
import type { LocationErrorCode, LocationResult } from "./types";

export type { LocationResult } from "./types";

/** 플랫폼에 맞는 위치 모듈을 고른다. 네이티브 코드는 앱에서만 내려받는다. */
export async function getCurrentLocation(): Promise<LocationResult> {
  if (isNativeApp()) return (await import("./native")).getNativeLocation();
  return (await import("./web")).getWebLocation();
}

export function locationErrorMessage(code: LocationErrorCode): string {
  const native = isNativeApp();
  switch (code) {
    case "denied": return native
      ? "위치 권한이 허용되지 않았어요. 휴대폰 설정 > 앱 > 파크가드 체험판 > 권한에서 바꾸거나, 지도를 눌러 지점을 선택하세요."
      : "위치 권한이 허용되지 않았어요. 브라우저 설정에서 허용하거나 지도에서 지점을 선택하세요.";
    case "disabled": return "휴대폰의 위치(GPS)가 꺼져 있어요. 위치를 켠 뒤 다시 누르거나, 지도를 눌러 지점을 선택하세요.";
    case "timeout": return "위치 확인에 시간이 걸리고 있어요. 다시 시도하거나 지도에서 선택해주세요.";
    case "unsupported": return "이 브라우저에서는 위치를 사용할 수 없어요. 지도에서 지점을 선택해주세요.";
    default: return "현재 위치를 확인하지 못했어요. 지도에서 주차할 지점을 선택할 수 있습니다.";
  }
}
