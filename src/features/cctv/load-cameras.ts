import type { Coordinate } from "@/features/parking/types";
import index from "./cctv-index.json";
import type { EnforcementCamera } from "./types";

// scripts/build_cctv.py의 CELLS_PER_DEGREE와 같아야 한다.
const CELLS_PER_DEGREE = 20;
/** 이 거리 안에 자료가 하나도 없으면 '공개 자료가 없는 지역'으로 안내한다. */
export const COVERAGE_RADIUS = 3000;
export const CCTV_DATA = { total: index.total, regions: index.regions, seoulUpdatedOn: index.seoulUpdatedOn };

type Row = [id: string, name: string, address: string, lat: number, lng: number, zone: 0 | 1, year: number | null, agency: number];
type Cell = { a: [agency: string, phone: string, date: string, source: "seoul" | "national"][]; c: Row[] };
const available = new Set(index.cells);
const cache = new Map<string, Promise<EnforcementCamera[]>>();

async function fetchCell(key: string): Promise<EnforcementCamera[]> {
  const response = await fetch(`/cctv/${key}.json`, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`camera data failed: ${response.status}`);
  const cell = await response.json() as Cell;
  return cell.c.map(([id, name, address, lat, lng, zone, installedYear, agencyIndex]) => {
    const [agency, phone, referenceDate, source] = cell.a[agencyIndex];
    return { id, name, address, position: { lat, lng }, schoolZone: zone === 1, installedYear, agency, phone, referenceDate, source };
  });
}

function loadCell(key: string) {
  const cached = cache.get(key);
  if (cached) return cached;
  const request = fetchCell(key);
  cache.set(key, request);
  // 실패한 요청은 남겨 두지 않아 '다시 시도'가 동작한다.
  request.catch(() => cache.delete(key));
  return request;
}

/** 지점 주변 3km에 걸치는 지역 파일만 내려받는다. */
export async function loadCamerasAround({ lat, lng }: Coordinate): Promise<EnforcementCamera[]> {
  const dLat = COVERAGE_RADIUS / 111000;
  const dLng = dLat / Math.cos(lat * Math.PI / 180);
  const cell = (value: number) => Math.floor(value * CELLS_PER_DEGREE);
  const keys: string[] = [];
  for (let y = cell(lat - dLat); y <= cell(lat + dLat); y++)
    for (let x = cell(lng - dLng); x <= cell(lng + dLng); x++)
      if (available.has(`${y}_${x}`)) keys.push(`${y}_${x}`);
  return (await Promise.all(keys.map(loadCell))).flat();
}
