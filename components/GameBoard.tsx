"use client";

import { useRef, useState, useCallback } from "react";
import type { GameScene } from "@/types/game";
import { useGameState } from "@/hooks/useGameState";
import { isHit, getTapPercent } from "@/lib/hitDetection";
import ObjectPrompt from "./ObjectPrompt";
import HintButton from "./HintButton";
import ScoreDisplay from "./ScoreDisplay";
import HintOverlay from "./HintOverlay";
import FoundMarker from "./FoundMarker";
import TapFeedback from "./TapFeedback";
import VictoryModal from "./VictoryModal";

interface GameBoardProps {
  scene: GameScene;
}

interface FeedbackState {
  x: number;
  y: number;
  correct: boolean;
  id: number;
}

export default function GameBoard({ scene }: GameBoardProps) {
  const imageRef = useRef<HTMLImageElement>(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const feedbackIdRef = useRef(0);

  const {
    state,
    currentTarget,
    progress,
    handleCorrectFind,
    handleWrongTap,
    handleUseHint,
    handleReset,
  } = useGameState(scene);

  const handleTap = useCallback(
    (e: React.PointerEvent) => {
      if (state.status !== "playing" || !currentTarget || !imageRef.current)
        return;

      const rect = imageRef.current.getBoundingClientRect();
      const tap = getTapPercent(e.clientX, e.clientY, rect);

      feedbackIdRef.current += 1;

      if (isHit(tap.x, tap.y, currentTarget)) {
        setFeedback({
          x: tap.x,
          y: tap.y,
          correct: true,
          id: feedbackIdRef.current,
        });
        handleCorrectFind();
      } else {
        setFeedback({
          x: tap.x,
          y: tap.y,
          correct: false,
          id: feedbackIdRef.current,
        });
        handleWrongTap();
      }
    },
    [state.status, currentTarget, handleCorrectFind, handleWrongTap]
  );

  return (
    <div className="flex flex-col h-[100dvh] bg-gray-900">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 gap-3">
        {currentTarget ? (
          <ObjectPrompt
            target={currentTarget}
            found={progress.found}
            total={progress.total}
          />
        ) : (
          <div />
        )}
        <div className="flex items-center gap-3">
          {currentTarget && (
            <HintButton
              hintLevel={state.hintLevel}
              onHint={handleUseHint}
            />
          )}
          <ScoreDisplay score={state.score} />
        </div>
      </div>

      {/* Game area */}
      <div className="flex-1 min-h-0 flex items-center justify-center px-2 pb-2">
        <div
          className="relative select-none"
          style={{ touchAction: "manipulation", maxHeight: "100%", maxWidth: "100%" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={imageRef}
            src={scene.imagePath}
            alt={scene.title}
            width={scene.imageWidth}
            height={scene.imageHeight}
            className="block rounded-xl"
            style={{ maxWidth: "100%", maxHeight: "calc(100dvh - 80px)", objectFit: "contain" }}
            onPointerDown={handleTap}
            draggable={false}
          />

          {/* Hint overlay */}
          {currentTarget && (
            <HintOverlay
              target={currentTarget}
              hintLevel={state.hintLevel}
            />
          )}

          {/* Found markers */}
          {state.foundObjectIds.map((id) => {
            const obj = scene.objects.find((o) => o.id === id);
            return obj ? <FoundMarker key={id} object={obj} /> : null;
          })}

          {/* Tap feedback */}
          {feedback && (
            <TapFeedback
              x={feedback.x}
              y={feedback.y}
              correct={feedback.correct}
              id={feedback.id}
            />
          )}
        </div>
      </div>

      {/* Victory */}
      {state.status === "victory" && (
        <VictoryModal
          score={state.score}
          totalObjects={scene.objects.length}
          onPlayAgain={handleReset}
        />
      )}
    </div>
  );
}
