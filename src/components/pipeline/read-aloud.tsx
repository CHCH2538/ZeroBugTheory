"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

function subscribe(cb: () => void) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return () => {};
  window.speechSynthesis.addEventListener("voiceschanged", cb);
  return () => window.speechSynthesis.removeEventListener("voiceschanged", cb);
}
function hasThaiVoice(): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  return window.speechSynthesis.getVoices().some((v) => v.lang.toLowerCase().startsWith("th"));
}

// Shown only where a Thai voice exists. Starts only on press and stops when the card goes away.
export function ReadAloud({ text }: { text: string }) {
  const available = useSyncExternalStore(subscribe, hasThaiVoice, () => false);
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  if (!available || !text) return null;

  function toggle() {
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "th-TH";
    u.voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith("th")) ?? null;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    synth.speak(u);
  }

  return (
    <button type="button" className="btn m-press m-hover" onClick={toggle}>
      {speaking ? "หยุดอ่าน" : "อ่านออกเสียง"}
    </button>
  );
}
