export interface FindableObject {
  id: string;
  name: string;
  hint: string;
  // Bounding box as percentages of image dimensions (0-100)
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface GameScene {
  id: string;
  title: string;
  theme: string;
  difficulty: "easy" | "medium" | "hard";
  imagePath: string;
  imageWidth: number;
  imageHeight: number;
  objects: FindableObject[];
}

export type GameStatus = "playing" | "victory";

export interface GameState {
  scene: GameScene;
  foundObjectIds: string[];
  currentTargetIndex: number;
  score: number;
  hintsUsed: number;
  hintLevel: number; // 0 = no hint, 1 = quadrant, 2 = narrow, 3 = circle
  status: GameStatus;
  startTime: number;
  lastFindTime: number;
}

export type GameAction =
  | { type: "CORRECT_FIND" }
  | { type: "WRONG_TAP" }
  | { type: "USE_HINT" }
  | { type: "RESET" };
