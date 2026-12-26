import type { Coordinate } from "@/features/parking/types";

export type Place = { id: string; label: string; description: string; position: Coordinate };
type Row = { place_id: number; name?: string; display_name: string; lat: string; lon: string };
const cache = new Map<string, Place[]>();
let lastRequest = 0;

/** 전국 장소 검색. Nominatim 정책에 따라 자동완성 없이 사용자가 검색을 눌렀을 때만, 1초에 한 번 이하로 호출한다. */
export async function searchPlaces(query: string): Promise<Place[]> {
  const key = query.trim();
  const cached = cache.get(key);
  if (cached) return cached;
  const wait = lastRequest + 1000 - Date.now();
  if (wait > 0) await new Promise(resolve => setTimeout(resolve, wait));
  lastRequest = Date.now();
  const params = new URLSearchParams({ q: key, format: "jsonv2", countrycodes: "kr", limit: "6", "accept-language": "ko" });
  const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`place search failed: ${response.status}`);
  const places = (await response.json() as Row[]).map(row => ({
    id: String(row.place_id),
    label: row.name || row.display_name.split(",")[0],
    description: row.display_name.split(",").slice(1).map(part => part.trim()).filter(part => part !== "대한민국" && !/^\d{5}$/.test(part)).reverse().join(" "),
    position: { lat: Number(row.lat), lng: Number(row.lon) },
  }));
  cache.set(key, places);
  return places;
}
