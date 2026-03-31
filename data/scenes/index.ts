import type { GameScene } from "@/types/game";

import underwater from "./underwater.json";
import dinosaurs from "./dinosaurs.json";
import superheroes from "./superheroes.json";
import space from "./space.json";

const scenes: GameScene[] = [
  underwater as GameScene,
  dinosaurs as GameScene,
  superheroes as GameScene,
  space as GameScene,
];

export function getAllScenes(): GameScene[] {
  return scenes;
}

export function getScene(id: string): GameScene | undefined {
  return scenes.find((s) => s.id === id);
}
