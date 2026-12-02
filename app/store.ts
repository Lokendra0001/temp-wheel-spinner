import { randomInt } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { type Config, DEFAULTS, RARE_EVERY } from "./prizes";

const DIR = join(process.cwd(), "data");
const LOG = join(DIR, "spins.csv");
const CONFIG = join(DIR, "options.json");

export function readConfig(): Config {
  return existsSync(CONFIG) ? JSON.parse(readFileSync(CONFIG, "utf8")) : DEFAULTS;
}

export function writeConfig(config: Config) {
  mkdirSync(DIR, { recursive: true });
  writeFileSync(`${CONFIG}.tmp`, JSON.stringify(config, null, 2));
  renameSync(`${CONFIG}.tmp`, CONFIG);
}

// One line per spin is both the counter and the record. Read + append is
// synchronous, so simultaneous requests to this process cannot share a number.
export function recordSpin() {
  const { prizes } = readConfig();
  const rare = prizes.flatMap((p, i) => (p.rare ? [i] : []));
  const regular = prizes.flatMap((p, i) => (p.rare ? [] : [i]));

  mkdirSync(DIR, { recursive: true });
  const done = existsSync(LOG) ? readFileSync(LOG, "utf8").split("\n").length - 1 : 0;
  const spin = done + 1;
  const index =
    rare.length && spin % RARE_EVERY === 0
      ? rare[(spin / RARE_EVERY - 1) % rare.length] // rare prizes take turns
      : regular[randomInt(regular.length)];
  const { big, lines } = prizes[index];
  const text = `${big} ${lines.join(" ")}`.replaceAll('"', '""');
  appendFileSync(LOG, `${spin},${new Date().toISOString()},"${text}"\n`);
  return { index, prizes };
}
