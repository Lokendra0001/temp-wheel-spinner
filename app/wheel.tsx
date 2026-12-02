"use client";

import confetti from "canvas-confetti";
import Link from "next/link";
import { useRef, useState } from "react";
import type { Config, Prize } from "./prizes";

const R = 456;
type Result = { index: number; prizes: Prize[] };

function Slice({ prize: p, slice, color }: { prize: Prize; slice: number; color: string }) {
  const half = (slice / 2) * (Math.PI / 180);
  const x = (R * Math.sin(half)).toFixed(2);
  const y = (-R * Math.cos(half)).toFixed(2);
  // Largest font (up to max) that keeps text of `ems` width inside the wedge at height y.
  const fit = (max: number, y: number, ems: number) =>
    Math.min(max, (1.88 * y * Math.tan(Math.min(half, Math.PI / 6))) / ems).toFixed(1);

  const bigY = 375;
  const lineY = (n: number) => 335 - n * 31;
  const bigEms = p.big.length * 0.63 + (p.was ? p.was.length * 0.43 + 0.5 : 0);
  const lineSize = Math.min(...p.lines.map((l, n) => Number(fit(28, lineY(n), l.length * 0.5))));

  return (
    <g className={color}>
      <path d={`M0 0L-${x} ${y}A${R} ${R} 0 0 1 ${x} ${y}Z`} />
      <text y={-bigY} className="big" fontSize={fit(68, bigY, bigEms)}>
        {p.was && <><tspan className="was">{p.was}</tspan>{" "}</>}
        {p.big}
      </text>
      {p.lines.map((line, n) => (
        <text key={n} y={-lineY(n)} className="line" fontSize={lineSize}>{line}</text>
      ))}
    </g>
  );
}

export default function Wheel({ config }: { config: Config }) {
  const [prizes, setPrizes] = useState(config.prizes);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [error, setError] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const prize = result && result.prizes[result.index];
  const slice = 360 / prizes.length;

  const regular = prizes.filter((p) => !p.rare && !p.lose);
  const color = (p: Prize) =>
    p.rare ? "gold" : p.lose ? "teal" : regular.indexOf(p) % 2 ? "ivory" : "red";

  async function spin() {
    setSpinning(true);
    setError(false);
    try {
      const res = await fetch("/api/spin", { method: "POST" });
      if (!res.ok) throw new Error();
      const next: Result = await res.json();
      setPrizes(next.prizes); // options may have been edited since this page loaded
      setResult(next);
      // Stop anywhere inside the winning slice, clear of its edges.
      const size = 360 / next.prizes.length;
      const target = -next.index * size + (Math.random() - 0.5) * size * 0.7;
      setRotation((r) => r + 6 * 360 + ((((target - r) % 360) + 360) % 360));
    } catch {
      setError(true);
      setSpinning(false);
    }
  }

  function reveal() {
    setSpinning(false);
    dialog.current?.showModal();
    if (prize?.lose) return;
    confetti({
      particleCount: 140,
      spread: 100,
      origin: { y: 0.6 },
      colors: ["#f4b52e", "#c9301c", "#fff3d9"],
      disableForReducedMotion: true,
    });
  }

  return (
    <main className="play">
      <h1 className="sr-only">Kundali and Vastu spin wheel</h1>
      <div className="stage">
        <svg
          className="wheel"
          viewBox="-500 -500 1000 1000"
          style={{ transform: `rotate(${rotation}deg)` }}
          onTransitionEnd={reveal}
        >
          <circle r="494" className="rim" />
          {prizes.map((p, i) => (
            <g key={i} transform={`rotate(${i * slice})`}>
              <Slice prize={p} slice={slice} color={color(p)} />
            </g>
          ))}
          {Array.from({ length: 24 }, (_, i) => (
            <circle key={i} cy="-475" r="7" className="stud" transform={`rotate(${i * 15 + 7.5})`} />
          ))}
        </svg>
        <svg className="pointer" viewBox="0 0 60 76" aria-hidden="true">
          <path d="M30 73L5 22Q0 4 18 4H42Q60 4 55 22Z" />
        </svg>
        <button className="hub" onClick={spin} disabled={spinning}>
          <strong>SPIN</strong>
          {config.entryFee && <><span>Entry fee</span><b>{config.entryFee}</b></>}
        </button>
      </div>
      {!spinning && <Link className="edit-link" href="/edit" prefetch={false}>Edit options</Link>}
      {error && <p role="alert">The wheel could not spin. Please try again.</p>}

      <dialog ref={dialog} aria-labelledby="won">
        {prize && (
          <>
            <p>{prize.lose ? "No prize this time" : "Congratulations! You won"}</p>
            <h2 id="won">
              {prize.was && <><s>{prize.was}</s>{" "}</>}
              {prize.big}
            </h2>
            <p className="details">{prize.lines.join(" ")}</p>
            <button onClick={() => dialog.current?.close()}>Done</button>
          </>
        )}
      </dialog>
    </main>
  );
}
