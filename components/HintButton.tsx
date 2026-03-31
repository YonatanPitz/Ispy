"use client";

interface HintButtonProps {
  hintLevel: number;
  onHint: () => void;
}

export default function HintButton({ hintLevel, onHint }: HintButtonProps) {
  if (hintLevel >= 3) return null;

  const labels = ["Need a hint?", "More help?", "Show me!"];

  return (
    <button
      onClick={onHint}
      className="bg-yellow-400 hover:bg-yellow-500 active:scale-95 text-yellow-900 font-bold px-5 py-2.5 rounded-full shadow-lg transition-all text-sm"
    >
      💡 {labels[hintLevel]}
    </button>
  );
}
