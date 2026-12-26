import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  // 개발용 예시 ID. 정식 배포 전에는 ANDROID_BUILD.md의 "앱 ID 바꾸기"를 따라 본인 ID로 바꾼다.
  appId: "com.example.parkguard.demo",
  appName: "파크가드 체험판",
  webDir: "out",
  backgroundColor: "#ffffff",
  android: {
    allowMixedContent: false,
    // OpenStreetMap 타일 정책은 어떤 앱의 요청인지 알 수 있는 User-Agent를 요구한다.
    appendUserAgent: "ParkguardDemo/0.1",
  },
  plugins: {
    // LIGHT = 밝은 배경 위 어두운 아이콘
    SystemBars: { style: "LIGHT", insetsHandling: "css", initialViewportFitValueHint: "cover" },
  },
};

export default config;
