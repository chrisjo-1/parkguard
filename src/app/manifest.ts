import type { MetadataRoute } from "next";
export const dynamic = "force-static";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "파크가드 체험판", short_name: "파크가드", description: "주변 단속 CCTV와 주차장 지도", lang: "ko", start_url: "/", display: "standalone", background_color: "#fcfcf8", theme_color: "#ffffff", icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }] };
}
