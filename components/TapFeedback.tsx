"use client";

import { useEffect, useState } from "react";

interface TapFeedbackProps {
  x: number; // percentage
  y: number; // percentage
  correct: boolean;
  id: number; // unique key to trigger re-render
}

export default function TapFeedback({ x, y, correct, id }: TapFeedbackProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    setVisible(true);
    const timer = setTimeout(() => setVisible(false), 600);
    return () => clearTimeout(timer);
  }, [id]);

  if (!visible) return null;

  return (
    <div
      className="absolute pointer-events-none z-30"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        transform: "translate(-50%, -50%)",
      }}
    >
      {correct ? (
        <div className="animate-ping-once w-12 h-12 rounded-full bg-green-400/60" />
      ) : (
        <div className="animate-ping-once w-10 h-10 rounded-full bg-red-400/50" />
      )}
    </div>
  );
}
