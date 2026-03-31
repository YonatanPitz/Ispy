import { notFound } from "next/navigation";
import { getScene, getAllScenes } from "@/data/scenes";
import GameBoard from "@/components/GameBoard";

interface PlayPageProps {
  params: Promise<{ sceneId: string }>;
}

export function generateStaticParams() {
  return getAllScenes().map((scene) => ({ sceneId: scene.id }));
}

export async function generateMetadata({ params }: PlayPageProps) {
  const { sceneId } = await params;
  const scene = getScene(sceneId);
  if (!scene) return { title: "Not Found" };
  return {
    title: `I Spy - ${scene.title}`,
    description: `Find ${scene.objects.length} hidden objects in this ${scene.theme} scene!`,
  };
}

export default async function PlayPage({ params }: PlayPageProps) {
  const { sceneId } = await params;
  const scene = getScene(sceneId);
  if (!scene) notFound();

  return <GameBoard scene={scene} />;
}
