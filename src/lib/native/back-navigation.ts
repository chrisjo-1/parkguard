"use client";
import { useEffect, useRef } from "react";
import { isNativeApp } from "./platform";

type Handler = () => void;
const openLayers: Handler[] = [];
const EXIT_WINDOW_MS = 2000;

/** 열린 화면 요소를 등록한다. 뒤로가기를 누르면 가장 나중에 열린 것부터 닫힌다. */
export function useBackHandler(active: boolean, onBack: Handler) {
  const latest = useRef(onBack);
  useEffect(() => { latest.current = onBack; });
  useEffect(() => {
    if (!active) return;
    const entry = () => latest.current();
    openLayers.push(entry);
    return () => { openLayers.splice(openLayers.indexOf(entry), 1); };
  }, [active]);
}

export async function exitApp() {
  if (!isNativeApp()) return;
  const { App } = await import("@capacitor/app");
  await App.exitApp();
}

/** Android 뒤로가기 연결. 닫을 것이 없으면 안내를 띄우고, 2초 안에 다시 누르면 앱을 닫는다. */
export function useAndroidBackButton(onExitHint: Handler) {
  const hint = useRef(onExitHint);
  useEffect(() => { hint.current = onExitHint; });
  useEffect(() => {
    if (!isNativeApp()) return;
    let cancelled = false;
    let remove: (() => void) | undefined;
    let lastPress = 0;
    void import("@capacitor/app").then(async ({ App }) => {
      const listener = await App.addListener("backButton", () => {
        const top = openLayers.at(-1);
        if (top) { lastPress = 0; top(); return; }
        const now = Date.now();
        if (now - lastPress < EXIT_WINDOW_MS) { void App.exitApp(); return; }
        lastPress = now;
        hint.current();
      });
      if (cancelled) void listener.remove(); else remove = () => void listener.remove();
    });
    return () => { cancelled = true; remove?.(); };
  }, []);
}
