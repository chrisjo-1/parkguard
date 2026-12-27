"use client";
import { useCallback, useRef, useState } from "react";
import { useParkingLots } from "@/features/parking-lots/use-parking-lots";
import { getCurrentLocation, locationErrorMessage, type LocationResult } from "@/lib/location";
import { useCameras } from "@/features/cctv/use-cameras";
import { DEFAULT_CENTER, DEFAULT_LABEL } from "./data/places";
import type { Coordinate, MyLocation, ViewMode } from "./types";

export function useParking() {
  const [target, setTarget] = useState<Coordinate>(DEFAULT_CENTER);
  const [radius, setRadius] = useState(500);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focus, setFocus] = useState<Coordinate | null>(null);
  const [mode, setMode] = useState<ViewMode>("cctv");
  const [isLocating, setIsLocating] = useState(false);
  const [locationLabel, setLocationLabel] = useState(DEFAULT_LABEL);
  const [message, setMessage] = useState("");
  const [showCameras, setShowCameras] = useState(true);
  const [showLots, setShowLots] = useState(true);
  const [showRanges, setShowRanges] = useState(true);
  const [showRadius, setShowRadius] = useState(true);
  const [myLocation, setMyLocation] = useState<MyLocation | null>(null);
  const locateRequest = useRef(0);
  const lots = useParkingLots(target, radius);
  const cctv = useCameras(target, radius);

  const { visibleLots, savedLots } = lots;
  const { visibleCameras, savedCameras } = cctv;
  const saving = mode === "saved";
  const mapLots = !showLots ? [] : saving ? savedLots : visibleLots;
  const mapCameras = !showCameras ? [] : saving ? savedCameras : visibleCameras;
  const selectedCamera = mapCameras.find(camera => camera.id === selectedId) ?? null;
  const selectedLot = mapLots.find(lot => lot.id === selectedId) ?? null;

  const select = useCallback((item: { id: string; position: Coordinate }) => { setSelectedId(item.id); setFocus({ ...item.position }); }, []);
  // 목록에서 고른 종류가 지도에서 꺼져 있으면 다시 켜야 상세가 보인다.
  const selectCamera = useCallback((item: { id: string; position: Coordinate }) => { setShowCameras(true); select(item); }, [select]);
  const selectLot = useCallback((item: { id: string; position: Coordinate }) => { setShowLots(true); select(item); }, [select]);
  const closeDetail = useCallback(() => setSelectedId(null), []);
  const changeMode = useCallback((next: ViewMode) => { setMode(next); setSelectedId(null); }, []);
  const chooseTarget = useCallback((point: Coordinate, label = "지도에서 선택한 지점") => {
    locateRequest.current += 1; setIsLocating(false);
    setSelectedId(null);
    setTarget(point); setFocus(null); setLocationLabel(label); setMessage("");
  }, []);
  const resetTarget = useCallback(() => {
    locateRequest.current += 1; setIsLocating(false);
    setTarget({ ...DEFAULT_CENTER }); setFocus(null); setRadius(500); setLocationLabel(DEFAULT_LABEL); setSelectedId(null); setMessage("");
  }, []);
  const locate = useCallback(async () => {
    const request = ++locateRequest.current;
    setIsLocating(true); setMessage("");
    const result = await getCurrentLocation().catch((): LocationResult => ({ ok: false, code: "unavailable" }));
    // 기다리는 동안 사용자가 지도에서 직접 지점을 골랐다면 늦게 온 위치로 덮어쓰지 않는다.
    if (request !== locateRequest.current) return;
    setIsLocating(false);
    if (!result.ok) { setMessage(locationErrorMessage(result.code)); return; }
    chooseTarget(result.position, result.approximate ? "대략적인 현재 위치" : "현재 위치에서 선택");
    setMyLocation({ position: result.position, accuracy: result.accuracy });
    const accuracy = Math.round(result.accuracy).toLocaleString("ko-KR");
    setMessage(result.approximate
      ? `대략적인 위치로 이동했어요(오차 약 ${accuracy}m). 지도를 눌러 정확한 지점을 정해주세요.`
      : `현재 위치로 이동했어요. GPS 정확도 약 ${accuracy}m`);
  }, [chooseTarget]);

  return { ...lots, ...cctv, mapLots, mapCameras, selectedId, selectedCamera, selectedLot, selectCamera, selectLot, closeDetail, myLocation, target, radius, setRadius, focus, mode, setMode: changeMode, locationLabel, isLocating, locate, chooseTarget, resetTarget, message, setMessage, showCameras, setShowCameras, showLots, setShowLots, showRanges, setShowRanges, showRadius, setShowRadius };
}
export type ParkingState = ReturnType<typeof useParking>;
