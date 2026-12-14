import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { profils as seed } from "./data.js";

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data");
const file = path.join(dir, "db.json");

export function save() {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(db, null, 2));
}

export const db = fs.existsSync(file)
  ? JSON.parse(fs.readFileSync(file, "utf8"))
  : { profils: seed, users: [] };
if (!fs.existsSync(file)) save();
