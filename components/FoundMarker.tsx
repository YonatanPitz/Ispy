"use client";

import type { FindableObject } from "@/types/game";

interface FoundMarkerProps {
  object: FindableObject;
}

export default function FoundMarker({ object }: FoundMarkerProps) {
  const cx = object.x + object.width / 2;
  const cy = object.y + object.height / 2;

  return (
    <div
      className="absolute pointer-events-none z-20 animate-pop-in"
      style={{
        left: `${cx}%`,
        top: `${cy}%`,
        transform: "translate(-50%, -50%)",
      }}
    >
      <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center shadow-lg border-2 border-white">
        <svg
          className="w-5 h-5 text-white"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={3}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M5 13l4 4L19 7"
          />
        </svg>
      </div>
    </div>
  );
}
