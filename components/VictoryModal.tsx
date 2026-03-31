"use client";

import { useEffect, useRef } from "react";
import { getStarRating } from "@/lib/scoring";
import Link from "next/link";

interface VictoryModalProps {
  score: number;
  totalObjects: number;
  onPlayAgain: () => void;
}

export default function VictoryModal({
  score,
  totalObjects,
  onPlayAgain,
}: VictoryModalProps) {
  const stars = getStarRating(score, totalObjects);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Simple confetti animation
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#ff6b6b", "#ffd93d", "#6bcb77", "#4d96ff", "#ff6bb5", "#845ec2"];
    const particles: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      color: string;
      size: number;
      rotation: number;
      rotSpeed: number;
    }[] = [];

    for (let i = 0; i < 150; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: -Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 4,
        vy: Math.random() * 3 + 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 8 + 4,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.2,
      });
    }

    let animId: number;
    function animate() {
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
      for (const p of particles) {
        ctx!.save();
        ctx!.translate(p.x, p.y);
        ctx!.rotate(p.rotation);
        ctx!.fillStyle = p.color;
        ctx!.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx!.restore();
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotSpeed;
        p.vy += 0.05;
        if (p.y > canvas!.height + 20) {
          p.y = -20;
          p.x = Math.random() * canvas!.width;
          p.vy = Math.random() * 3 + 2;
        }
      }
      animId = requestAnimationFrame(animate);
    }
    animate();
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <canvas ref={canvasRef} className="absolute inset-0" />
      <div className="absolute inset-0 bg-black/40" />
      <div className="relative bg-white rounded-3xl p-8 shadow-2xl text-center max-w-sm mx-4 animate-bounce-in">
        <h2 className="text-3xl font-extrabold text-gray-800 mb-2">
          You found them all!
        </h2>
        <div className="text-5xl my-4">
          {Array.from({ length: 3 }, (_, i) => (
            <span
              key={i}
              className={i < stars ? "opacity-100" : "opacity-20"}
            >
              ★
            </span>
          ))}
        </div>
        <p className="text-2xl font-bold text-purple-600 mb-6">
          Score: {score}
        </p>
        <div className="flex flex-col gap-3">
          <button
            onClick={onPlayAgain}
            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-full text-lg transition-colors"
          >
            Play Again
          </button>
          <Link
            href="/"
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 px-6 rounded-full text-lg transition-colors"
          >
            Choose New Theme
          </Link>
        </div>
      </div>
    </div>
  );
}
