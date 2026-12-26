"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { distanceMeters } from "@/lib/geo";
import type { Coordinate } from "@/features/parking/types";
import { fetchParkingLots } from "./overpass";
import type { LocatedLot, ParkingLot } from "./types";

const SAVED_KEY = "parkguard-saved-lots";
export const MAX_LOTS = 60;
// 공개 서버는 실패 직후의 연속 요청을 차단 사유로 본다. 실패 뒤에는 이만큼 기다렸다가 요청한다.
const FAILURE_COOLDOWN_MS = 10000;
const locate = (lots: ParkingLot[], target: Coordinate): LocatedLot[] => lots
  .map(lot => ({ ...lot, distance: Math.round(distanceMeters(target, lot.position)) }))
  .sort((a, b) => a.distance - b.distance);

/** 선택 지점 1km 안의 주차장을 조회한다. 반경 변경은 받아 둔 결과를 걸러서 처리한다. */
export function useParkingLots(target: Coordinate, radius: number) {
  const cache = useRef(new Map<string, ParkingLot[]>());
  const lastFailure = useRef(0);
  const [lots, setLots] = useState<ParkingLot[]>([]);
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const [savedLots, setSavedLots] = useState<ParkingLot[]>([]);

  useEffect(() => {
    try {
      const raw: unknown = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
      if (Array.isArray(raw)) setSavedLots(raw.filter((lot): lot is ParkingLot => typeof lot?.id === "string" && Number.isFinite(lot?.position?.lat) && Number.isFinite(lot?.position?.lng)));
    } catch { /* 저장소를 쓸 수 없으면 빈 목록으로 시작한다. */ }
  }, []);
  useEffect(() => {
    const key = `${target.lat.toFixed(4)},${target.lng.toFixed(4)}`;
    const cached = cache.current.get(key);
    if (cached) { setLots(cached); setStatus("ok"); return; }
    setLots([]); setStatus("loading");
    const controller = new AbortController();
    // 지도를 연달아 누를 때 마지막 지점만 조회한다.
    const timer = setTimeout(() => {
      fetchParkingLots(target, controller.signal)
        .then(result => { cache.current.set(key, result); setLots(result); setStatus("ok"); })
        .catch(() => { if (!controller.signal.aborted) { lastFailure.current = Date.now(); setStatus("error"); } });
    }, Math.max(500, lastFailure.current + FAILURE_COOLDOWN_MS - Date.now()));
    return () => { clearTimeout(timer); controller.abort(); };
  }, [target, attempt]);

  const inRadius = useMemo(() => locate(lots, target).filter(lot => lot.distance <= radius), [lots, target, radius]);
  const visibleLots = useMemo(() => inRadius.slice(0, MAX_LOTS), [inRadius]);
  const savedLocated = useMemo(() => locate(savedLots, target), [savedLots, target]);
  const toggleSaveLot = useCallback((lot: ParkingLot) => setSavedLots(previous => {
    const next = previous.some(item => item.id === lot.id) ? previous.filter(item => item.id !== lot.id) : [...previous, lot];
    try { localStorage.setItem(SAVED_KEY, JSON.stringify(next)); } catch { /* 이번 실행 동안만 유지된다. */ }
    return next;
  }), []);
  const retryLots = useCallback(() => setAttempt(value => value + 1), []);
  return { lotStatus: status, visibleLots, lotTotal: inRadius.length, savedLots: savedLocated, toggleSaveLot, retryLots };
}
