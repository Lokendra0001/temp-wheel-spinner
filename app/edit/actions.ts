"use server";

import { createHash, timingSafeEqual } from "node:crypto";
import { type Config, MAX_LINES, MAX_PRIZES, MIN_PRIZES } from "../prizes";
import { readConfig, writeConfig } from "../store";

const hash = (s: string) => createHash("sha256").update(s).digest();
const clean = (v: unknown, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

function denied(password: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return "Set ADMIN_PASSWORD on the server first.";
  return timingSafeEqual(hash(String(password)), hash(expected)) ? null : "Wrong password.";
}

export async function load(password: string): Promise<{ config: Config } | { error: string }> {
  const error = denied(password);
  return error ? { error } : { config: await readConfig() };
}

/** Saves the wheel. Returns an error message, or null when saved. */
export async function save(config: Config, password: string): Promise<string | null> {
  const error = denied(password);
  if (error) return error;

  if (!Array.isArray(config?.prizes)) return "Invalid options.";
  const prizes = config.prizes.map((p) => ({
    was: clean(p?.was, 12),
    big: clean(p?.big, 16),
    lines: (Array.isArray(p?.lines) ? p.lines : []).map((l) => clean(l, 28)).filter(Boolean),
    rare: p?.rare === true,
    lose: p?.lose === true,
  }));
  if (prizes.length < MIN_PRIZES || prizes.length > MAX_PRIZES)
    return `Use between ${MIN_PRIZES} and ${MAX_PRIZES} options.`;
  if (prizes.some((p) => !p.big)) return "Every option needs a headline.";
  if (prizes.some((p) => p.lines.length > MAX_LINES)) return `Use at most ${MAX_LINES} detail lines per option.`;
  if (prizes.every((p) => p.rare)) return "At least one option must be available on normal spins.";

  await writeConfig({ entryFee: clean(config.entryFee, 10), prizes });
  return null;
}
