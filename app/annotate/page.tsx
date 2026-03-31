"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import type { FindableObject, GameScene } from "@/types/game";

const EXISTING_SCENES = [
  { id: "underwater", label: "Underwater Adventure" },
  { id: "dinosaurs", label: "Dinosaurs" },
  { id: "superheroes", label: "Superheroes" },
  { id: "space", label: "Space Explorers" },
];

const BOX_COLORS = [
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6",
  "#f43f5e",
  "#6366f1",
];

interface DraftBox {
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
}

export default function AnnotatePage() {
  // Scene metadata
  const [sceneId, setSceneId] = useState("");
  const [sceneTitle, setSceneTitle] = useState("");
  const [sceneTheme, setSceneTheme] = useState("");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("easy");

  // Image state
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [imageNaturalWidth, setImageNaturalWidth] = useState(0);
  const [imageNaturalHeight, setImageNaturalHeight] = useState(0);
  const [imagePath, setImagePath] = useState("");

  // Objects / boxes
  const [objects, setObjects] = useState<FindableObject[]>([]);

  // Drawing state
  const [isDrawing, setIsDrawing] = useState(false);
  const [draftBox, setDraftBox] = useState<DraftBox | null>(null);
  const [selectedBoxIndex, setSelectedBoxIndex] = useState<number | null>(null);

  // Clipboard feedback
  const [copied, setCopied] = useState(false);
  const [copiedFull, setCopiedFull] = useState(false);

  // Cache for fetched scenes
  const [allScenes, setAllScenes] = useState<GameScene[]>([]);

  const imageContainerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  // Fetch all scenes on mount
  useEffect(() => {
    fetch("/api/scenes")
      .then((res) => res.json())
      .then((data: GameScene[]) => setAllScenes(data))
      .catch(() => {});
  }, []);

  // Load an existing scene
  const loadExistingScene = (id: string) => {
    if (!id) return;
    const scene = allScenes.find((s) => s.id === id);
    if (scene) {
      setSceneId(scene.id);
      setSceneTitle(scene.title);
      setSceneTheme(scene.theme);
      setDifficulty(scene.difficulty);
      setImageSrc(scene.imagePath);
      setImagePath(scene.imagePath);
      setImageNaturalWidth(scene.imageWidth);
      setImageNaturalHeight(scene.imageHeight);
      setObjects(scene.objects);
      setSelectedBoxIndex(null);
    } else {
      // Fallback: just load the image
      setImageSrc(`/scenes/${id}.svg`);
      setImagePath(`/scenes/${id}.svg`);
      setSceneId(id);
      setObjects([]);
      setSelectedBoxIndex(null);
    }
  };

  // Handle file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImageSrc(url);
    setImagePath(`/scenes/${file.name}`);
    setObjects([]);
    setSelectedBoxIndex(null);
  };

  // When image loads, capture natural dimensions
  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    setImageNaturalWidth(img.naturalWidth);
    setImageNaturalHeight(img.naturalHeight);
  };

  // Convert mouse event to percentage coords relative to image
  const getPercentCoords = useCallback(
    (e: React.MouseEvent): { x: number; y: number } | null => {
      const container = imageContainerRef.current;
      const img = imageRef.current;
      if (!container || !img) return null;

      const imgRect = img.getBoundingClientRect();
      const x = ((e.clientX - imgRect.left) / imgRect.width) * 100;
      const y = ((e.clientY - imgRect.top) / imgRect.height) * 100;

      return {
        x: Math.max(0, Math.min(100, x)),
        y: Math.max(0, Math.min(100, y)),
      };
    },
    []
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.button !== 0) return; // left click only
      const coords = getPercentCoords(e);
      if (!coords) return;

      setIsDrawing(true);
      setDraftBox({
        startX: coords.x,
        startY: coords.y,
        currentX: coords.x,
        currentY: coords.y,
      });
      setSelectedBoxIndex(null);
    },
    [getPercentCoords]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDrawing || !draftBox) return;
      const coords = getPercentCoords(e);
      if (!coords) return;

      setDraftBox((prev) =>
        prev ? { ...prev, currentX: coords.x, currentY: coords.y } : null
      );
    },
    [isDrawing, draftBox, getPercentCoords]
  );

  const handleMouseUp = useCallback(() => {
    if (!isDrawing || !draftBox) {
      setIsDrawing(false);
      setDraftBox(null);
      return;
    }

    const x = Math.min(draftBox.startX, draftBox.currentX);
    const y = Math.min(draftBox.startY, draftBox.currentY);
    const width = Math.abs(draftBox.currentX - draftBox.startX);
    const height = Math.abs(draftBox.currentY - draftBox.startY);

    // Ignore tiny boxes (accidental clicks)
    if (width < 1 || height < 1) {
      setIsDrawing(false);
      setDraftBox(null);
      return;
    }

    const newObj: FindableObject = {
      id: `object-${Date.now()}`,
      name: "",
      hint: "",
      x: Math.round(x * 100) / 100,
      y: Math.round(y * 100) / 100,
      width: Math.round(width * 100) / 100,
      height: Math.round(height * 100) / 100,
    };

    setObjects((prev) => [...prev, newObj]);
    setSelectedBoxIndex(objects.length); // select the new box
    setIsDrawing(false);
    setDraftBox(null);
  }, [isDrawing, draftBox, objects.length]);

  // Update an object field
  const updateObject = (
    index: number,
    field: keyof FindableObject,
    value: string | number
  ) => {
    setObjects((prev) =>
      prev.map((obj, i) => (i === index ? { ...obj, [field]: value } : obj))
    );
  };

  // Delete an object
  const deleteObject = (index: number) => {
    setObjects((prev) => prev.filter((_, i) => i !== index));
    if (selectedBoxIndex === index) setSelectedBoxIndex(null);
    else if (selectedBoxIndex !== null && selectedBoxIndex > index) {
      setSelectedBoxIndex(selectedBoxIndex - 1);
    }
  };

  // Build full scene JSON
  const buildSceneJson = (): GameScene => ({
    id: sceneId || "untitled",
    title: sceneTitle || "Untitled Scene",
    theme: sceneTheme || "",
    difficulty,
    imagePath: imagePath || "",
    imageWidth: imageNaturalWidth,
    imageHeight: imageNaturalHeight,
    objects: objects.map((obj) => ({
      ...obj,
      x: Math.round(obj.x),
      y: Math.round(obj.y),
      width: Math.round(obj.width),
      height: Math.round(obj.height),
    })),
  });

  const sceneJson = buildSceneJson();

  // Copy objects array to clipboard
  const copyObjectsJson = async () => {
    await navigator.clipboard.writeText(
      JSON.stringify(sceneJson.objects, null, 2)
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Copy full scene JSON to clipboard
  const copyFullJson = async () => {
    await navigator.clipboard.writeText(JSON.stringify(sceneJson, null, 2));
    setCopiedFull(true);
    setTimeout(() => setCopiedFull(false), 2000);
  };

  // Draft box rectangle (while drawing)
  const draftRect = draftBox
    ? {
        x: Math.min(draftBox.startX, draftBox.currentX),
        y: Math.min(draftBox.startY, draftBox.currentY),
        width: Math.abs(draftBox.currentX - draftBox.startX),
        height: Math.abs(draftBox.currentY - draftBox.startY),
      }
    : null;

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900 px-6 py-4">
        <h1 className="text-2xl font-bold text-white">
          Scene Annotation Tool
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Draw bounding boxes on scene images to define findable objects
        </p>
      </header>

      <div className="flex h-[calc(100vh-80px)]">
        {/* Left panel: Image + Drawing */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Image source controls */}
          <div className="flex items-center gap-4 px-4 py-3 bg-gray-900 border-b border-gray-800">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-300">
                Load scene:
              </label>
              <select
                className="bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                onChange={(e) => loadExistingScene(e.target.value)}
                defaultValue=""
              >
                <option value="">-- Pick existing --</option>
                {EXISTING_SCENES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <span className="text-gray-600">or</span>
            <label className="cursor-pointer bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded px-3 py-1.5 text-sm font-medium transition-colors">
              Upload Image
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileUpload}
              />
            </label>
            {imageSrc && (
              <span className="text-xs text-gray-500 ml-2">
                {imageNaturalWidth}x{imageNaturalHeight}px
              </span>
            )}
          </div>

          {/* Image canvas area */}
          <div className="flex-1 overflow-auto p-4 bg-gray-950">
            {imageSrc ? (
              <div
                ref={imageContainerRef}
                className="relative inline-block cursor-crosshair select-none"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={() => {
                  if (isDrawing) handleMouseUp();
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  ref={imageRef}
                  src={imageSrc}
                  alt="Scene"
                  className="max-w-full h-auto block"
                  style={{ maxHeight: "calc(100vh - 200px)" }}
                  onLoad={handleImageLoad}
                  draggable={false}
                />

                {/* Existing boxes */}
                {objects.map((obj, i) => (
                  <div
                    key={obj.id}
                    className="absolute border-2 pointer-events-auto cursor-pointer"
                    style={{
                      left: `${obj.x}%`,
                      top: `${obj.y}%`,
                      width: `${obj.width}%`,
                      height: `${obj.height}%`,
                      borderColor: BOX_COLORS[i % BOX_COLORS.length],
                      backgroundColor: `${BOX_COLORS[i % BOX_COLORS.length]}20`,
                      outline:
                        selectedBoxIndex === i
                          ? `2px solid white`
                          : "none",
                      outlineOffset: "1px",
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedBoxIndex(i);
                    }}
                    onMouseDown={(e) => e.stopPropagation()}
                  >
                    <span
                      className="absolute -top-5 left-0 text-xs font-bold px-1 rounded whitespace-nowrap"
                      style={{
                        backgroundColor: BOX_COLORS[i % BOX_COLORS.length],
                        color: "white",
                      }}
                    >
                      {obj.name || `#${i + 1}`}
                    </span>
                  </div>
                ))}

                {/* Draft box while drawing */}
                {draftRect && (
                  <div
                    className="absolute border-2 border-dashed border-white pointer-events-none"
                    style={{
                      left: `${draftRect.x}%`,
                      top: `${draftRect.y}%`,
                      width: `${draftRect.width}%`,
                      height: `${draftRect.height}%`,
                      backgroundColor: "rgba(255,255,255,0.1)",
                    }}
                  />
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-600">
                <div className="text-center">
                  <p className="text-lg mb-2">No image loaded</p>
                  <p className="text-sm">
                    Pick an existing scene or upload an image to get started
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right panel: Controls + JSON */}
        <div className="w-[480px] flex flex-col border-l border-gray-800 bg-gray-900 overflow-hidden">
          {/* Scene metadata */}
          <div className="p-4 border-b border-gray-800 space-y-3">
            <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">
              Scene Metadata
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-400 mb-1">ID</label>
                <input
                  type="text"
                  value={sceneId}
                  onChange={(e) => setSceneId(e.target.value)}
                  placeholder="e.g. underwater"
                  className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={sceneTitle}
                  onChange={(e) => setSceneTitle(e.target.value)}
                  placeholder="e.g. Underwater Adventure"
                  className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  Theme
                </label>
                <input
                  type="text"
                  value={sceneTheme}
                  onChange={(e) => setSceneTheme(e.target.value)}
                  placeholder="e.g. Sea Creatures"
                  className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  Difficulty
                </label>
                <select
                  value={difficulty}
                  onChange={(e) =>
                    setDifficulty(
                      e.target.value as "easy" | "medium" | "hard"
                    )
                  }
                  className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>
          </div>

          {/* Objects list */}
          <div className="flex-1 overflow-auto">
            <div className="p-4 space-y-3">
              <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">
                Objects ({objects.length})
              </h2>
              {objects.length === 0 && (
                <p className="text-sm text-gray-500">
                  Draw a bounding box on the image to add an object
                </p>
              )}
              {objects.map((obj, i) => (
                <div
                  key={obj.id}
                  className={`rounded-lg border p-3 space-y-2 transition-colors ${
                    selectedBoxIndex === i
                      ? "border-blue-500 bg-gray-800/80"
                      : "border-gray-700 bg-gray-800/40"
                  }`}
                  onClick={() => setSelectedBoxIndex(i)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{
                          backgroundColor:
                            BOX_COLORS[i % BOX_COLORS.length],
                        }}
                      />
                      <span className="text-xs text-gray-400">
                        ({Math.round(obj.x)}, {Math.round(obj.y)}){" "}
                        {Math.round(obj.width)}x{Math.round(obj.height)}
                      </span>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteObject(i);
                      }}
                      className="text-gray-500 hover:text-red-400 transition-colors text-sm px-1"
                      title="Delete this object"
                    >
                      x
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      value={obj.id}
                      onChange={(e) => updateObject(i, "id", e.target.value)}
                      placeholder="ID (e.g. octopus)"
                      className="w-full bg-gray-900 border border-gray-700 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    <input
                      type="text"
                      value={obj.name}
                      onChange={(e) =>
                        updateObject(i, "name", e.target.value)
                      }
                      placeholder="Name (e.g. red octopus)"
                      className="w-full bg-gray-900 border border-gray-700 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    <input
                      type="text"
                      value={obj.hint}
                      onChange={(e) =>
                        updateObject(i, "hint", e.target.value)
                      }
                      placeholder="Hint (e.g. I have eight wiggly arms!)"
                      className="w-full bg-gray-900 border border-gray-700 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* JSON output */}
          <div className="border-t border-gray-800">
            <div className="flex items-center justify-between px-4 py-2 bg-gray-800/50">
              <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">
                JSON Output
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={copyObjectsJson}
                  className="px-3 py-1 text-xs font-medium rounded bg-blue-600 hover:bg-blue-500 text-white transition-colors"
                >
                  {copied ? "Copied!" : "Copy Objects"}
                </button>
                <button
                  onClick={copyFullJson}
                  className="px-3 py-1 text-xs font-medium rounded bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
                >
                  {copiedFull ? "Copied!" : "Copy Full Scene"}
                </button>
              </div>
            </div>
            <pre className="p-4 text-xs font-mono text-gray-300 overflow-auto max-h-64 bg-gray-950">
              {JSON.stringify(sceneJson, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
