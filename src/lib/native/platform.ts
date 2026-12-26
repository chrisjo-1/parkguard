import { Capacitor } from "@capacitor/core";

/** Android 앱 안에서 실행 중인지 여부. 일반 브라우저에서는 항상 false다. */
export const isNativeApp = () => Capacitor.isNativePlatform();
