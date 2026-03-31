"use client";

import { useReducer, useCallback } from "react";
import type { GameScene, GameState, GameAction } from "@/types/game";
import { calculateFindScore } from "@/lib/scoring";

function createInitialState(scene: GameScene): GameState {
  return {
    scene,
    foundObjectIds: [],
    currentTargetIndex: 0,
    score: 0,
    hintsUsed: 0,
    hintLevel: 0,
    status: "playing",
    startTime: Date.now(),
    lastFindTime: Date.now(),
  };
}

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "CORRECT_FIND": {
      const target = state.scene.objects[state.currentTargetIndex];
      const now = Date.now();
      const timeSince = now - state.lastFindTime;
      const points = calculateFindScore(timeSince, state.hintLevel);
      const newFound = [...state.foundObjectIds, target.id];
      const allFound = newFound.length === state.scene.objects.length;

      return {
        ...state,
        foundObjectIds: newFound,
        currentTargetIndex: state.currentTargetIndex + 1,
        score: state.score + points,
        hintLevel: 0,
        status: allFound ? "victory" : "playing",
        lastFindTime: now,
      };
    }
    case "WRONG_TAP":
      return state; // no penalty, just visual feedback
    case "USE_HINT":
      if (state.hintLevel >= 3) return state;
      return {
        ...state,
        hintLevel: state.hintLevel + 1,
        hintsUsed: state.hintsUsed + 1,
      };
    case "RESET":
      return createInitialState(state.scene);
    default:
      return state;
  }
}

export function useGameState(scene: GameScene) {
  const [state, dispatch] = useReducer(
    gameReducer,
    scene,
    createInitialState
  );

  const currentTarget =
    state.status === "playing"
      ? state.scene.objects[state.currentTargetIndex]
      : null;

  const progress = {
    found: state.foundObjectIds.length,
    total: state.scene.objects.length,
  };

  const handleCorrectFind = useCallback(() => dispatch({ type: "CORRECT_FIND" }), []);
  const handleWrongTap = useCallback(() => dispatch({ type: "WRONG_TAP" }), []);
  const handleUseHint = useCallback(() => dispatch({ type: "USE_HINT" }), []);
  const handleReset = useCallback(() => dispatch({ type: "RESET" }), []);

  return {
    state,
    currentTarget,
    progress,
    handleCorrectFind,
    handleWrongTap,
    handleUseHint,
    handleReset,
  };
}
