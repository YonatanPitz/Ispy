import type { FindableObject } from "@/types/game";

const TOLERANCE = 3; // percentage points of extra margin for small fingers

export function isHit(
  tapXPercent: number,
  tapYPercent: number,
  target: FindableObject
): boolean {
  return (
    tapXPercent >= target.x - TOLERANCE &&
    tapXPercent <= target.x + target.width + TOLERANCE &&
    tapYPercent >= target.y - TOLERANCE &&
    tapYPercent <= target.y + target.height + TOLERANCE
  );
}

export function getTapPercent(
  clientX: number,
  clientY: number,
  imageRect: DOMRect
): { x: number; y: number } {
  return {
    x: ((clientX - imageRect.left) / imageRect.width) * 100,
    y: ((clientY - imageRect.top) / imageRect.height) * 100,
  };
}
