import type { Metadata, Viewport } from "next";
import "@fontsource-variable/noto-sans-kr/wght.css";
import "leaflet/dist/leaflet.css";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl), alternates: { canonical: "/" } } : {}),
  title: "파크가드 | 주변 주정차 단속 CCTV와 주차장 지도",
  description: "내 위치나 목적지 주변의 주정차 단속 CCTV와 주차장을 지도에서 확인하는 모바일 웹앱 체험판입니다.",
  keywords: ["주정차", "CCTV", "주차지도", "주차단속", "파크가드"],
  openGraph: {
    title: "파크가드 · 주차 전, 주변을 살펴보세요",
    description: "주변 단속 CCTV를 확인하고 가까운 주차장을 찾아보세요.",
    type: "website", locale: "ko_KR", siteName: "PARKGUARD",
    ...(siteUrl ? { url: siteUrl } : {}),
  },
  twitter: { card: "summary", title: "파크가드 · 단속 CCTV와 주차장 지도", description: "주변 단속 CCTV와 주차장 지도" },
  icons: { icon: "/icon.svg" },
  // 체험판은 링크를 받은 사람만 보도록 검색 노출을 막는다. 정식 공개 때 제거한다.
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "파크가드", statusBarStyle: "default" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#ffffff", colorScheme: "light" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  const schema = { "@context": "https://schema.org", "@type": "WebApplication", name: "파크가드", description: "주변 주정차 단속 CCTV와 주차장을 확인하는 지도", applicationCategory: "UtilitiesApplication", operatingSystem: "Web", inLanguage: "ko-KR" };
  return <html lang="ko"><head><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} /></head><body>{children}</body></html>;
}
