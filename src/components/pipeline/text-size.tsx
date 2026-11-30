"use client";

import { useEffect, useSyncExternalStore } from "react";

const SIZES = [
  { id: "s", label: "A-", name: "ตัวเล็ก" },
  { id: "m", label: "A", name: "ตัวปกติ" },
  { id: "l", label: "A+", name: "ตัวใหญ่" },
] as const;
type Size = (typeof SIZES)[number]["id"];
const KEY = "text-size";
const listeners = new Set<() => void>();

function read(): Size {
  try {
    const v = localStorage.getItem(KEY);
    return v === "s" || v === "l" ? v : "m";
  } catch {
    return "m"; // storage blocked (private mode): the default size still works
  }
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}
function choose(size: Size) {
  try {
    localStorage.setItem(KEY, size);
  } catch {
    // not saved, but the size below still changes for this visit
  }
  document.documentElement.dataset.size = size;
  listeners.forEach((l) => l());
}

// The root font size scales every rem token, so text and targets grow together.
export function TextSize() {
  const size = useSyncExternalStore(subscribe, read, () => "m" as Size);
  useEffect(() => {
    document.documentElement.dataset.size = size;
  }, [size]);
  return (
    <div role="group" aria-label="ขนาดตัวอักษร" className="flex gap-[var(--target-gap)]">
      {SIZES.map((s) => (
        <button
          key={s.id}
          type="button"
          className="btn size-btn m-press m-hover"
          aria-pressed={size === s.id}
          onClick={() => choose(s.id)}
        >
          <span lang="en">{s.label}</span>
          <span className="sr-only"> {s.name}</span>
        </button>
      ))}
    </div>
  );
}
