import { getAllScenes } from "@/data/scenes";
import ThemeCard from "@/components/ThemeCard";

export default function Home() {
  const scenes = getAllScenes();

  return (
    <div className="min-h-[100dvh] bg-gradient-to-b from-purple-50 to-blue-50 flex flex-col">
      <header className="text-center py-10 px-4">
        <h1 className="text-5xl font-extrabold text-gray-800 mb-2">
          I Spy!
        </h1>
        <p className="text-xl text-gray-500 font-medium">
          Pick a theme and find the hidden objects
        </p>
      </header>

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {scenes.map((scene) => (
            <ThemeCard key={scene.id} scene={scene} />
          ))}
        </div>
      </main>
    </div>
  );
}
