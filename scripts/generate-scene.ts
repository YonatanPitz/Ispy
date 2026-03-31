/**
 * Offline scene generation script.
 *
 * Usage:
 *   npx ts-node --esm scripts/generate-scene.ts "underwater" "A busy underwater coral reef scene"
 *
 * Requires OPENAI_API_KEY in .env.local
 *
 * This generates an image via DALL-E 3 and creates a skeleton JSON file
 * that you then manually annotate with object bounding boxes.
 */

import { writeFileSync, existsSync, readFileSync } from "fs";
import { join } from "path";

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

if (!OPENAI_API_KEY) {
  console.error("Error: Set OPENAI_API_KEY environment variable");
  process.exit(1);
}

const [, , themeId, description] = process.argv;

if (!themeId || !description) {
  console.error(
    "Usage: npx ts-node scripts/generate-scene.ts <theme-id> <description>"
  );
  process.exit(1);
}

const prompt = `Create a highly detailed, colorful, busy illustration in a cartoon/children's book style for an "I Spy" game. Theme: ${description}. The scene should be packed with many distinct objects, characters, and details. Make it whimsical, fun, and age-appropriate for children ages 4-10. The image should have a rich background with lots of hidden details to discover. Style: flat illustration, vibrant colors, no text.`;

async function main() {
  console.log(`Generating scene for theme: ${themeId}`);
  console.log(`Prompt: ${prompt}\n`);

  const response = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "dall-e-3",
      prompt,
      n: 1,
      size: "1792x1024",
      response_format: "b64_json",
      quality: "hd",
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    console.error("API error:", err);
    process.exit(1);
  }

  const data = await response.json();
  const b64 = data.data[0].b64_json;
  const buffer = Buffer.from(b64, "base64");

  const imagePath = join(process.cwd(), "public", "scenes", `${themeId}.png`);
  writeFileSync(imagePath, buffer);
  console.log(`Image saved: ${imagePath}`);

  // Create skeleton JSON
  const jsonPath = join(process.cwd(), "data", "scenes", `${themeId}.json`);
  if (existsSync(jsonPath)) {
    console.log(`Scene JSON already exists: ${jsonPath} (skipping)`);
  } else {
    const skeleton = {
      id: themeId,
      title: `${themeId.charAt(0).toUpperCase() + themeId.slice(1)} Scene`,
      theme: themeId,
      difficulty: "easy",
      imagePath: `/scenes/${themeId}.png`,
      imageWidth: 1792,
      imageHeight: 1024,
      objects: [
        {
          id: "object-1",
          name: "REPLACE_ME",
          hint: "REPLACE_ME",
          x: 50,
          y: 50,
          width: 10,
          height: 10,
        },
      ],
    };
    writeFileSync(jsonPath, JSON.stringify(skeleton, null, 2));
    console.log(`Skeleton JSON saved: ${jsonPath}`);
    console.log(
      "\nNext step: Open the generated image and annotate object positions in the JSON file."
    );
    console.log(
      "Coordinates are percentages (0-100) relative to image dimensions."
    );
  }
}

main().catch(console.error);
