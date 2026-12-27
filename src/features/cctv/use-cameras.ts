"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { distanceMeters } from "@/lib/geo";
import type { Coordinate } from "@/features/parking/types";
import { ENFORCEMENT_RANGE } from "./agency-rules";
import { COVERAGE_RADIUS, loadCamerasAround } from "./load-cameras";
import type { EnforcementCamera, LocatedCamera } from "./types";

const SAVED_KEY = "parkguard-saved-cctv";
export const MAX_CAMERAS = 100;
const locate = (cameras: EnforcementCamera[], target: Coordinate): LocatedCamera[] => cameras
  .map(camera => ({ ...camera, distance: Math.round(distanceMeters(target, camera.position)) }))
  .sort((a, b) => a.distance - b.distance);

export function useCameras(target: Coordinate, radius: number) {
  const [loaded, setLoaded] = useState<{ target: Coordinate; cameras: EnforcementCamera[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [savedCameras, setSavedCameras] = useState<EnforcementCamera[]>([]);

  useEffect(() => {
    try {
      const raw: unknown = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
      if (Array.isArray(raw)) setSavedCameras(raw.filter((item): item is EnforcementCamera => typeof item?.id === "string" && Number.isFinite(item?.position?.lat) && Number.isFinite(item?.position?.lng)));
    } catch { /* 저장소를 쓸 수 없으면 빈 목록으로 시작한다. */ }
  }, []);
  useEffect(() => {
    let current = true;
    setFailed(false);
    loadCamerasAround(target)
      .then(cameras => { if (current) setLoaded({ target, cameras }); })
      .catch(() => { if (current) setFailed(true); });
    return () => { current = false; };
  }, [target, attempt]);

  // 새 지점의 자료가 오기 전에 이전 지점의 자료로 '없음'이라고 답하지 않는다.
  const ready = loaded?.target === target;
  const cameraStatus: "loading" | "ok" | "error" = failed ? "error" : ready ? "ok" : "loading";
  const nearby = useMemo(() => loaded && ready ? locate(loaded.cameras, target).filter(camera => camera.distance <= COVERAGE_RADIUS) : [], [loaded, ready, target]);
  const inRadius = useMemo(() => nearby.filter(camera => camera.distance <= radius), [nearby, radius]);
  const visibleCameras = useMemo(() => inRadius.slice(0, MAX_CAMERAS), [inRadius]);
  const coveringCount = useMemo(() => nearby.filter(camera => camera.distance <= ENFORCEMENT_RANGE).length, [nearby]);
  const savedLocated = useMemo(() => locate(savedCameras, target), [savedCameras, target]);
  const toggleSaveCamera = useCallback((camera: EnforcementCamera) => setSavedCameras(previous => {
    const next = previous.some(item => item.id === camera.id) ? previous.filter(item => item.id !== camera.id) : [...previous, camera];
    try { localStorage.setItem(SAVED_KEY, JSON.stringify(next)); } catch { /* 이번 실행 동안만 유지된다. */ }
    return next;
  }), []);
  const retryCameras = useCallback(() => setAttempt(value => value + 1), []);
  return { cameraStatus, cameraCovered: nearby.length > 0, visibleCameras, cameraTotal: inRadius.length, coveringCount, savedCameras: savedLocated, toggleSaveCamera, retryCameras };
}
