"use client";

import type { FindableObject } from "@/types/game";

interface HintOverlayProps {
  target: FindableObject;
  hintLevel: number;
}

export default function HintOverlay({ target, hintLevel }: HintOverlayProps) {
  if (hintLevel === 0) return null;

  // Calculate the center of the target
  const cx = target.x + target.width / 2;
  const cy = target.y + target.height / 2;

  if (hintLevel === 1) {
    // Quadrant hint: dim 3/4 of the image
    const quadrantX = cx < 50 ? 0 : 50;
    const quadrantY = cy < 50 ? 0 : 50;
    return (
      <div className="absolute inset-0 pointer-events-none z-10">
        {/* Full dark overlay */}
        <div className="absolute inset-0 bg-black/50 transition-opacity duration-500" />
        {/* Clear window for the correct quadrant */}
        <div
          className="absolute bg-transparent transition-all duration-500"
          style={{
            left: `${quadrantX}%`,
            top: `${quadrantY}%`,
            width: "50%",
            height: "50%",
            boxShadow: "0 0 0 9999px rgba(0,0,0,0.5)",
            zIndex: 1,
          }}
        />
      </div>
    );
  }

  if (hintLevel === 2) {
    // Narrow area around the object
    const margin = 8;
    return (
      <div className="absolute inset-0 pointer-events-none z-10">
        <div className="absolute inset-0 bg-black/50" />
        <div
          className="absolute rounded-2xl transition-all duration-500"
          style={{
            left: `${cx - margin - target.width}%`,
            top: `${cy - margin - target.height}%`,
            width: `${target.width * 2 + margin * 2}%`,
            height: `${target.height * 2 + margin * 2}%`,
            boxShadow: "0 0 0 9999px rgba(0,0,0,0.5)",
          }}
        />
      </div>
    );
  }

  // Level 3: pulsing circle right on the object
  return (
    <div className="absolute inset-0 pointer-events-none z-10">
      <div
        className="absolute border-4 border-yellow-400 rounded-full animate-pulse-ring"
        style={{
          left: `${target.x - 2}%`,
          top: `${target.y - 2}%`,
          width: `${target.width + 4}%`,
          height: `${target.height + 4}%`,
        }}
      />
    </div>
  );
}
