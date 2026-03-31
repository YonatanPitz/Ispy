import { NextResponse } from "next/server";
import { getAllScenes } from "@/data/scenes";

export async function GET() {
  const scenes = getAllScenes();
  return NextResponse.json(scenes);
}
