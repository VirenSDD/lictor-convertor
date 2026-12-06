"use client";

import { useEffect, useState } from "react";
import { roar } from "./roar";

const ONE_LICTOR_IN_EUROS = 40;
const LICTOR_POINTS = 60;

type Mode = "lictor" | "army";

// Warhammer 40,000 battle sizes (points limit per army)
const BATTLE_SIZES = [
  { id: "incursion", name: "Incursion", points: 1000 },
  { id: "strike", name: "Strike Force", points: 2000 },
  { id: "onslaught", name: "Onslaught", points: 3000 },
] as const;

type BattleSizeId = (typeof BATTLE_SIZES)[number]["id"];

// Horde layout: [x offset px, y offset px, scale, mirrored]. The first one is the lone Lictor.
const HORDE: [number, number, number, boolean][] = [
  [0, 0, 1, false],
  [-58, 4, 0.86, true],
  [58, 4, 0.86, false],
  [-110, 8, 0.74, false],
  [110, 8, 0.74, true],
  [-30, -16, 0.64, false],
  [30, -16, 0.64, true],
  [-84, -12, 0.58, true],
  [84, -12, 0.58, false],
  [-140, -6, 0.52, true],
  [140, -6, 0.52, false],
];

const format = (value: number) =>
  Number.isFinite(value)
    ? value.toLocaleString("en-US", { maximumFractionDigits: 2 })
    : "0";

export default function Home() {
  const [euros, setEuros] = useState("40");
  const [mode, setMode] = useState<Mode>("lictor");
  const [sizeId, setSizeId] = useState<BattleSizeId>("strike");
  const [muted, setMuted] = useState(false);
  const [roars, setRoars] = useState(0);

  useEffect(() => {
    setMuted(localStorage.getItem("muted") === "1");
  }, []);

  const toggleMute = () => {
    setMuted((m) => {
      localStorage.setItem("muted", m ? "0" : "1");
      return !m;
    });
  };

  const doRoar = (intensity = 1) => {
    if (!muted) roar(intensity);
    setRoars((n) => n + 1);
  };

  const switchMode = (next: Mode) => {
    if (next === mode) return;
    setMode(next);
    if (next === "army") doRoar(1);
  };

  const amount = Math.max(0, Number(euros) || 0);
  const size = BATTLE_SIZES.find((s) => s.id === sizeId)!;
  const lictorsPerArmy = Math.floor(size.points / LICTOR_POINTS);
  const armyCost = lictorsPerArmy * ONE_LICTOR_IN_EUROS;

  const lictors = amount / ONE_LICTOR_IN_EUROS;
  const armies = amount / armyCost;
  const result = mode === "lictor" ? lictors : armies;
  const unit =
    mode === "lictor"
      ? lictors === 1
        ? "Lictor"
        : "Lictors"
      : armies === 1
        ? "army"
        : "armies";

  return (
    <main className="shell">
      <section className="card">
        <button
          className="mute"
          onClick={toggleMute}
          aria-label={muted ? "Unmute roar" : "Mute roar"}
          title={muted ? "Unmute roar" : "Mute roar"}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M11 5 6 9H2v6h4l5 4V5z" />
            {muted ? (
              <path d="m23 9-6 6M17 9l6 6" />
            ) : (
              <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />
            )}
          </svg>
        </button>

        <button
          className={`stage ${mode === "army" ? "army" : ""} ${roars ? `roar-${roars % 2}` : ""}`}
          onClick={() => doRoar(0.6)}
          aria-label="Make the Lictor roar"
        >
          {HORDE.map(([x, y, s, flip], i) => (
            <img
              key={i}
              className="lictor"
              src="/lictor-256.webp"
              alt={i === 0 ? "Warhammer Lictor" : ""}
              aria-hidden={i !== 0}
              width={127}
              height={256}
              style={
                {
                  "--x": `${x}px`,
                  "--y": `${y}px`,
                  "--s": s,
                  "--flip": flip ? -1 : 1,
                  "--d": `${i * 45}ms`,
                  "--z": 20 - Math.round((1 - s) * 20),
                  "--b": 0.45 + s * 0.55,
                } as React.CSSProperties
              }
            />
          ))}
        </button>

        <header className="header">
          <h1>Lictor Convertor</h1>
          <p className="subtitle">
            The only currency that matters. 1 Lictor = {ONE_LICTOR_IN_EUROS} €
          </p>
        </header>

        <div className="segmented" role="tablist" aria-label="Convert to">
          <button
            role="tab"
            aria-selected={mode === "lictor"}
            className={mode === "lictor" ? "active" : ""}
            onClick={() => switchMode("lictor")}
          >
            Lictors
          </button>
          <button
            role="tab"
            aria-selected={mode === "army"}
            className={mode === "army" ? "active" : ""}
            onClick={() => switchMode("army")}
          >
            Armies
          </button>
        </div>

        {mode === "army" && (
          <div className="chips" role="radiogroup" aria-label="Battle size">
            {BATTLE_SIZES.map((s) => (
              <button
                key={s.id}
                role="radio"
                aria-checked={s.id === sizeId}
                className={s.id === sizeId ? "chip active" : "chip"}
                onClick={() => {
                  if (s.id !== sizeId) doRoar(0.5 + s.points / 3000);
                  setSizeId(s.id);
                }}
              >
                <span>{s.name}</span>
                <small>{s.points.toLocaleString("en-US")} pts</small>
              </button>
            ))}
          </div>
        )}

        <label className="field">
          <span className="label">Euros</span>
          <div className="input-wrap">
            <input
              type="number"
              inputMode="decimal"
              min="0"
              value={euros}
              onChange={(e) => setEuros(e.target.value)}
              autoFocus
            />
            <span className="suffix">€</span>
          </div>
        </label>

        <div className="result" aria-live="polite">
          <span className="label">You have</span>
          <p className="value" key={mode + sizeId}>
            {format(result)} <span className="unit">{unit}</span>
          </p>
          {mode === "army" && (
            <p className="detail">
              1 {size.name} army = {lictorsPerArmy} Lictors (
              {(lictorsPerArmy * LICTOR_POINTS).toLocaleString("en-US")} pts) ={" "}
              {armyCost.toLocaleString("en-US")} €
            </p>
          )}
        </div>

        {mode === "army" && (
          <p className="footnote">
            Lictors are {LICTOR_POINTS} pts each. Strictly speaking, the rules
            only allow up to 3 copies of the same unit per army, but the Hive
            Mind does not read the rulebook.
          </p>
        )}
      </section>
    </main>
  );
}
