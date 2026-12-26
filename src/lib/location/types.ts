import type { Coordinate } from "@/features/parking/types";

export type LocationErrorCode = "denied" | "disabled" | "timeout" | "unsupported" | "unavailable";
export type LocationResult =
  | { ok: true; position: Coordinate; accuracy: number; approximate: boolean }
  | { ok: false; code: LocationErrorCode };
