"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { distanceMeters } from "@/lib/geo";
import { useParkingLots } from "@/features/parking-lots/use-parking-lots";
import { getCurrentLocation, locationErrorMessage, type LocationResult } from "@/lib/location";
import { SAMPLE_CAMERAS, SAMPLE_CENTER } from "./data/cameras";
import type { Coordinate, MyLocation, ViewMode } from "./types";

export function useParking() {
  const [target, setTarget] = useState<Coordinate>(SAMPLE_CENTER);
  const [radius, setRadius] = useState(500);
  const [selectedId, setSelectedId] = useState<string | null>("demo-01");
  const [detailOpen, setDetailOpen] = useState(false);
  const [focus, setFocus] = useState<Coordinate | null>(null);
  const [mode, setMode] = useState<ViewMode>("lots");
  const [saved, setSaved] = useState<string[]>([]);
  const [isLocating, setIsLocating] = useState(false);
  const [locationLabel, setLocationLabel] = useState("서울 강남구 · 역삼동");
  const [message, setMessage] = useState("");
  const [showRanges, setShowRanges] = useState(true);
  const [showRadius, setShowRadius] = useState(true);
  const [myLocation, setMyLocation] = useState<MyLocation | null>(null);
  const locateRequest = useRef(0);
  const [selectedLotId, setSelectedLotId] = useState<string | null>(null);
  const lots = useParkingLots(target, radius);

  useEffect(() => {
    try { const raw = JSON.parse(localStorage.getItem("parkguard-saved") || "[]"); if (Array.isArray(raw)) setSaved(raw.filter((id: unknown): id is string => typeof id === "string" && SAMPLE_CAMERAS.some(c => c.id === id))); } catch { /* Storage is optional in private browsing. */ }
  }, []);
  const cameras = useMemo(() => SAMPLE_CAMERAS.map(c => ({ ...c, distance: Math.round(distanceMeters(target, c.position)) })).filter(c => c.distance <= radius).sort((a, b) => a.distance - b.distance), [target, radius]);
  const visibleCameras = useMemo(() => mode === "saved" ? cameras.filter(c => saved.includes(c.id)) : cameras, [mode, cameras, saved]);
  const selected = visibleCameras.find(c => c.id === selectedId) || null;
  const { visibleLots, savedLots } = lots;
  const mapLots = mode === "lots" ? visibleLots : mode === "saved" ? savedLots : [];
  const selectedLot = mapLots.find(lot => lot.id === selectedLotId) ?? null;
  const isSampleArea = distanceMeters(target, SAMPLE_CENTER) < 1500;

  const toggleSave = useCallback((id: string) => {
    setSaved(previous => {
      const next = previous.includes(id) ? previous.filter(item => item !== id) : [...previous, id];
      try { localStorage.setItem("parkguard-saved", JSON.stringify(next)); } catch { /* No server storage. */ }
      return next;
    });
  }, []);
  const selectCamera = useCallback((id: string) => {
    const camera = SAMPLE_CAMERAS.find(c => c.id === id);
    if (!camera) return;
    setSelectedLotId(null); setSelectedId(id); setDetailOpen(true); setFocus({ ...camera.position });
  }, []);
  const selectLot = useCallback((id: string) => {
    const lot = [...visibleLots, ...savedLots].find(item => item.id === id);
    if (!lot) return;
    setSelectedLotId(id); setDetailOpen(false); setFocus({ ...lot.position });
  }, [visibleLots, savedLots]);
  const closeLot = useCallback(() => setSelectedLotId(null), []);
  const changeMode = useCallback((next: ViewMode) => { setMode(next); setSelectedLotId(null); setDetailOpen(false); }, []);
  const chooseTarget = useCallback((point: Coordinate, label = "지도에서 선택한 지점") => {
    locateRequest.current += 1; setIsLocating(false);
    setSelectedLotId(null);
    setTarget(point); setFocus(null); setLocationLabel(label); setMessage("");
  }, []);
  const resetSample = useCallback(() => {
    locateRequest.current += 1; setIsLocating(false);
    setTarget({ ...SAMPLE_CENTER }); setFocus(null); setRadius(500); setLocationLabel("서울 강남구 · 역삼동"); setSelectedId("demo-01"); setDetailOpen(false); setSelectedLotId(null); setMessage("");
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
    setDetailOpen(false);
    const accuracy = Math.round(result.accuracy).toLocaleString("ko-KR");
    setMessage(result.approximate
      ? `대략적인 위치로 이동했어요(오차 약 ${accuracy}m). 지도를 눌러 정확한 지점을 정해주세요.`
      : `현재 위치로 이동했어요. GPS 정확도 약 ${accuracy}m`);
  }, [chooseTarget]);

  return { ...lots, mapLots, selectedLot, selectLot, closeLot, myLocation, target, radius, setRadius, selectedId, selected, detailOpen, setDetailOpen, focus, mode, setMode: changeMode, saved, toggleSave, cameras, visibleCameras, isSampleArea, locationLabel, isLocating, locate, chooseTarget, resetSample, selectCamera, message, setMessage, showRanges, setShowRanges, showRadius, setShowRadius };
}
export type ParkingState = ReturnType<typeof useParking>;
