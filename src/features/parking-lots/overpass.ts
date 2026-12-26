import type { Coordinate } from "@/features/parking/types";
import type { ParkingLot } from "./types";

// 앱에서의 사용을 허용하는 공개 서버. 사용량이 늘면 자체 서버나 공공데이터 API로 바꾼다.
const ENDPOINT = "https://overpass.private.coffee/api/interpreter";
export const LOOKUP_RADIUS = 1000;
const KINDS: Record<string, string> = {
  surface: "지상", underground: "지하", "multi-storey": "주차 건물", rooftop: "옥상",
  street_side: "노상", lane: "노상", on_kerb: "노상", half_on_kerb: "노상",
};
const ACCESS: Record<string, ParkingLot["access"]> = {
  yes: "일반 이용", public: "일반 이용", permissive: "일반 이용",
  customers: "이용객 전용", permit: "허가 차량 전용", residents: "허가 차량 전용",
};
type Element = { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> };

export function toParkingLot(element: Element): ParkingLot | null {
  const lat = element.lat ?? element.center?.lat;
  const lng = element.lon ?? element.center?.lon;
  const tags = element.tags ?? {};
  if (lat === undefined || lng === undefined || tags.access === "private" || tags.access === "no") return null;
  const capacity = /^\d+$/.test(tags.capacity ?? "") ? Number(tags.capacity) : null;
  return {
    id: `${element.type}/${element.id}`,
    name: tags["name:ko"] ?? tags.name ?? null,
    position: { lat, lng },
    kind: KINDS[tags.parking] ?? null,
    fee: tags.fee === "no" ? "무료" : tags.fee && tags.fee !== "unknown" ? "유료" : null,
    charge: tags.charge ?? null,
    capacity,
    hours: tags.opening_hours === "24/7" ? "24시간" : tags.opening_hours ?? null,
    access: ACCESS[tags.access] ?? null,
    operator: tags["operator:ko"] ?? tags.operator ?? null,
  };
}

export async function fetchParkingLots(center: Coordinate, signal: AbortSignal): Promise<ParkingLot[]> {
  const query = `[out:json][timeout:15];nwr["amenity"="parking"](around:${LOOKUP_RADIUS},${center.lat.toFixed(5)},${center.lng.toFixed(5)});out center tags;`;
  const response = await fetch(ENDPOINT, {
    method: "POST", body: new URLSearchParams({ data: query }),
    signal: AbortSignal.any([signal, AbortSignal.timeout(20000)]),
  });
  if (!response.ok) throw new Error(`parking lookup failed: ${response.status}`);
  const body = await response.json() as { elements?: Element[]; remark?: string };
  // 서버가 시간 초과 등으로 중단하면 200과 함께 remark를 준다. '주차장 없음'으로 오해하지 않게 오류로 처리한다.
  if (!body.elements || body.remark) throw new Error("parking lookup incomplete");
  return body.elements.map(toParkingLot).filter((lot): lot is ParkingLot => lot !== null);
}
