"use client";

interface ScoreDisplayProps {
  score: number;
}

export default function ScoreDisplay({ score }: ScoreDisplayProps) {
  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg flex items-center gap-2">
      <span className="text-yellow-500 text-lg">★</span>
      <span className="font-bold text-gray-800 tabular-nums">{score}</span>
    </div>
  );
}
