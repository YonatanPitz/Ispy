const BASE_POINTS = 100;
const SPEED_BONUS_THRESHOLD = 10_000; // 10 seconds
const MAX_SPEED_BONUS = 50;
const HINT_PENALTY = 25;

export function calculateFindScore(
  timeSinceLastFind: number,
  hintsUsedForThis: number
): number {
  const speedBonus =
    timeSinceLastFind < SPEED_BONUS_THRESHOLD
      ? Math.round(
          MAX_SPEED_BONUS * (1 - timeSinceLastFind / SPEED_BONUS_THRESHOLD)
        )
      : 0;

  const penalty = hintsUsedForThis * HINT_PENALTY;

  return Math.max(10, BASE_POINTS + speedBonus - penalty);
}

export function getStarRating(
  score: number,
  totalObjects: number
): 1 | 2 | 3 {
  const maxPossible = totalObjects * (BASE_POINTS + MAX_SPEED_BONUS);
  const ratio = score / maxPossible;
  if (ratio >= 0.7) return 3;
  if (ratio >= 0.4) return 2;
  return 1;
}
