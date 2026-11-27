"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function DateScrollRegion({ children, onShift }: { children: ReactNode; onShift: (days: number) => void }) {
  const region = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = region.current;
    if (!element) return;
    let accumulated = 0;
    let lastEvent = 0;
    const onWheel = (event: WheelEvent) => {
      // Preserve zoom, horizontal scrolling, and native form interactions.
      if (event.ctrlKey || event.metaKey || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      if (event.target instanceof Element && event.target.closest("input, select, textarea, button")) return;
      if (element.querySelector("input:not([type=hidden]), select, textarea")) return;
      if (!event.deltaY) return;
      event.preventDefault();
      const now = performance.now();
      if (now - lastEvent > 180 || Math.sign(accumulated) !== Math.sign(event.deltaY)) accumulated = 0;
      lastEvent = now;
      accumulated += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientHeight : 1);
      if (Math.abs(accumulated) >= 40) {
        onShift(Math.sign(accumulated));
        accumulated = 0;
      }
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [onShift]);

  return <div
    ref={region}
    tabIndex={0}
    role="region"
    aria-label="Daily forecast. Scroll or use Up and Down arrows to shift dates."
    className="overflow-x-auto rounded-md border border-ui-divider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
    onKeyDown={(event) => {
      if (event.target !== event.currentTarget) return;
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        onShift(event.key === "ArrowDown" ? 1 : -1);
      }
    }}
  >{children}</div>;
}
