import { appendFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import type { LedgerEntry } from "./types";

const file = path.join(process.cwd(), "data", "ledger.jsonl");

export async function appendLocal(entry: LedgerEntry): Promise<void> {
  await mkdir(path.dirname(file), { recursive: true });
  await appendFile(file, `${JSON.stringify(entry)}\n`, "utf8");
}

export async function readLocal(): Promise<LedgerEntry[]> {
  try {
    const raw = await readFile(file, "utf8");
    return raw
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => JSON.parse(line) as LedgerEntry);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}
