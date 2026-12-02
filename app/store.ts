import { randomInt } from "node:crypto";
import { Pool } from "pg";
import { type Config, DEFAULTS, RARE_EVERY } from "./prizes";

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 3 });
// An idle connection dropped by the server must not crash the process.
pool.on("error", (e) => console.error("Idle database connection lost:", e.message));

export async function readConfig(): Promise<Config> {
  const { rows } = await pool.query("select config from wheel where id = 1");
  return rows[0]?.config ?? DEFAULTS;
}

export async function writeConfig(config: Config) {
  const { rowCount } = await pool.query("update wheel set config = $1 where id = 1", [JSON.stringify(config)]);
  if (!rowCount) throw new Error("Run npm run db:setup first");
}

export async function recordSpin() {
  const db = await pool.connect();
  try {
    await db.query("begin");
    // The row lock gives simultaneous spins different numbers.
    const { rows } = await db.query("update wheel set spins = spins + 1 where id = 1 returning spins, config");
    const spin: number = rows[0].spins;
    const { prizes }: Config = rows[0].config ?? DEFAULTS;
    const rare = prizes.flatMap((p, i) => (p.rare ? [i] : []));
    const regular = prizes.flatMap((p, i) => (p.rare ? [] : [i]));
    const index =
      rare.length && spin % RARE_EVERY === 0
        ? rare[(spin / RARE_EVERY - 1) % rare.length] // rare prizes take turns
        : regular[randomInt(regular.length)];
    const { big, lines } = prizes[index];
    await db.query("insert into spins (spin, prize) values ($1, $2)", [spin, `${big} ${lines.join(" ")}`]);
    await db.query("commit");
    return { index, prizes };
  } catch (e) {
    await db.query("rollback").catch(() => {});
    throw e;
  } finally {
    db.release();
  }
}
