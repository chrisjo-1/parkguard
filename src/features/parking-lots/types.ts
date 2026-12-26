import type { Coordinate } from "@/features/parking/types";

/** OpenStreetMap에 등록된 주차장. 등록되지 않은 값은 추정하지 않고 null로 둔다. */
export type ParkingLot = {
  id: string;
  name: string | null;
  position: Coordinate;
  kind: string | null;
  fee: "유료" | "무료" | null;
  charge: string | null;
  capacity: number | null;
  hours: string | null;
  access: "일반 이용" | "이용객 전용" | "허가 차량 전용" | null;
  operator: string | null;
};
export type LocatedLot = ParkingLot & { distance: number };
export const lotName = (lot: ParkingLot) => lot.name ?? "이름이 등록되지 않은 주차장";
