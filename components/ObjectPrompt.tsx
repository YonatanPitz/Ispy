"use client";

import type { FindableObject } from "@/types/game";

interface ObjectPromptProps {
  target: FindableObject;
  found: number;
  total: number;
}

export default function ObjectPrompt({ target, found, total }: ObjectPromptProps) {
  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg px-6 py-3 text-center animate-bounce-in">
      <p className="text-sm text-gray-500 font-medium">
        {found} of {total} found
      </p>
      <p className="text-xl font-bold text-gray-800">
        Can you find the{" "}
        <span className="text-purple-600">{target.name}</span>?
      </p>
    </div>
  );
}
