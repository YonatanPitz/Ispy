import Link from "next/link";
import type { GameScene } from "@/types/game";

interface ThemeCardProps {
  scene: GameScene;
}

const themeEmojis: Record<string, string> = {
  "Sea Creatures": "🐙",
  Dinosaurs: "🦕",
  Superheroes: "🦸",
  "Outer Space": "🚀",
};

const themeColors: Record<string, string> = {
  "Sea Creatures": "from-blue-400 to-cyan-500",
  Dinosaurs: "from-green-400 to-emerald-600",
  Superheroes: "from-purple-500 to-pink-500",
  "Outer Space": "from-indigo-500 to-violet-600",
};

export default function ThemeCard({ scene }: ThemeCardProps) {
  const emoji = themeEmojis[scene.theme] ?? "🎯";
  const gradient = themeColors[scene.theme] ?? "from-gray-400 to-gray-600";

  return (
    <Link
      href={`/play/${scene.id}`}
      className="group block rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all hover:scale-105 active:scale-95"
    >
      <div
        className={`bg-gradient-to-br ${gradient} p-6 flex flex-col items-center gap-3 min-h-[200px] justify-center`}
      >
        <span className="text-6xl group-hover:animate-bounce">{emoji}</span>
        <h2 className="text-2xl font-extrabold text-white drop-shadow-md">
          {scene.title}
        </h2>
        <div className="flex items-center gap-2">
          <span className="bg-white/30 text-white text-sm font-medium px-3 py-1 rounded-full">
            {scene.objects.length} objects
          </span>
          <span className="bg-white/30 text-white text-sm font-medium px-3 py-1 rounded-full capitalize">
            {scene.difficulty}
          </span>
        </div>
      </div>
    </Link>
  );
}
