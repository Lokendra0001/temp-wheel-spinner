"use client";

import { useState, useTransition } from "react";
import { type Config, MAX_LINES, MAX_PRIZES, MIN_PRIZES, type Prize, RARE_EVERY } from "../prizes";
import { load, save } from "./actions";

export default function Editor() {
  const [password, setPassword] = useState("");
  const [config, setConfig] = useState<Config | null>(null);
  const [message, setMessage] = useState("");
  const [loading, start] = useTransition();

  function unlock(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    start(async () => {
      try {
        const res = await load(password);
        if ("config" in res) setConfig(res.config);
        else setMessage(res.error);
      } catch {
        setMessage("Could not open. Please try again.");
      }
    });
  }

  return (
    <main className="editor">
      <header>
        <h1>Edit options</h1>
        {/* Full page load so the wheel always shows the latest options. */}
        <a href="/">Back to wheel</a>
      </header>
      {config ? (
        <Options initial={config} password={password} />
      ) : (
        <form onSubmit={unlock} className="unlock">
          <label>
            Password
            <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          <button disabled={loading}>Open</button>
          <p role="status">{message}</p>
        </form>
      )}
    </main>
  );
}

function Options({ initial, password }: { initial: Config; password: string }) {
  const [fee, setFee] = useState(initial.entryFee);
  const [items, setItems] = useState(() => initial.prizes.map((p, id) => ({ ...p, id })));
  const [message, setMessage] = useState("");
  const [saving, start] = useTransition();

  const change = (id: number, patch: Partial<Prize>) =>
    setItems((all) => all.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const add = () =>
    setItems((all) => [
      ...all,
      { id: Math.max(...all.map((p) => p.id)) + 1, was: "", big: "", lines: [], rare: false, lose: false },
    ]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    start(async () => {
      try {
        const prizes = items.map(({ id: _, ...p }) => p);
        setMessage((await save({ entryFee: fee, prizes }, password)) ?? "Saved. The wheel is updated.");
      } catch {
        setMessage("Could not save. Please try again.");
      }
    });
  }

  return (
      <form onSubmit={submit}>
        <label className="fee">
          Entry fee
          <input value={fee} maxLength={10} onChange={(e) => setFee(e.target.value)} />
        </label>
        <ol>
          {items.map((p, i) => (
            <li key={p.id}>
              <label>
                Headline
                <input required maxLength={16} value={p.big} onChange={(e) => change(p.id, { big: e.target.value })} />
              </label>
              <label>
                Old price (crossed out)
                <input maxLength={12} placeholder="₹" value={p.was} onChange={(e) => change(p.id, { was: e.target.value })} />
              </label>
              <label className="wide">
                Details, one per line (up to {MAX_LINES})
                <textarea rows={MAX_LINES} value={p.lines.join("\n")} onChange={(e) => change(p.id, { lines: e.target.value.split("\n") })} />
              </label>
              <label className="check">
                <input type="checkbox" checked={p.rare} onChange={(e) => change(p.id, { rare: e.target.checked })} />
                Only every {RARE_EVERY}th spin
              </label>
              <label className="check">
                <input type="checkbox" checked={p.lose} onChange={(e) => change(p.id, { lose: e.target.checked })} />
                No prize (better luck next time)
              </label>
              <button
                type="button"
                className="remove"
                disabled={items.length <= MIN_PRIZES}
                aria-label={`Remove option ${i + 1}`}
                onClick={() => setItems((all) => all.filter((o) => o.id !== p.id))}
              >
                Remove
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className="add" onClick={add} disabled={items.length >= MAX_PRIZES}>
          Add option
        </button>
        <footer>
          <button disabled={saving}>{saving ? "Saving…" : "Save"}</button>
          <p role="status">{message}</p>
        </footer>
      </form>
  );
}
