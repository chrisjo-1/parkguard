import { ImageResponse } from "next/og";
export const dynamic = "force-static";
export const size = { width: 180, height: 180 };
export const contentType = "image/png";
export default function AppleIcon() {
  return new ImageResponse(<div style={{ width: 180, height: 180, display: "flex", background: "#f4be3f" }}>
    <svg width="180" height="180" viewBox="0 0 64 64"><path d="M19 44V18h18a10 10 0 0 1 0 20H26" fill="none" stroke="#26353b" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /><circle cx="36" cy="28" r="3" fill="#26353b" /></svg>
  </div>, size);
}
