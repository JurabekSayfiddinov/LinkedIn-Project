import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(
  fileURLToPath(import.meta.url)
);

const DATA_DIR = path.resolve(__dirname, "../../data");

export async function readData(filename) {
  const filePath = path.join(DATA_DIR, filename);

  const data = await fs.readFile(filePath, "utf-8");

  return JSON.parse(data);
}

export async function writeData(filename, data) {
  const filePath = path.join(DATA_DIR, filename);

  await fs.writeFile(
    filePath,
    JSON.stringify(data, null, 2),
    "utf-8"
  );
}