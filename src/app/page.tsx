"use client";

import { useState } from "react";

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

const format = (value: number) =>
  Number.isFinite(value)
    ? value.toLocaleString("en-US", { maximumFractionDigits: 2 })
    : "0";

export default function Home() {
  const [euros, setEuros] = useState("40");
  const [mode, setMode] = useState<Mode>("lictor");
  const [sizeId, setSizeId] = useState<BattleSizeId>("strike");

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
        <header className="header">
          <img className="lictor" src="/lictor.webp" alt="Warhammer Lictor" />
          <div>
            <h1>Lictor Convertor</h1>
            <p className="subtitle">
              The only currency that matters. 1 Lictor = {ONE_LICTOR_IN_EUROS} €
            </p>
          </div>
        </header>

        <div className="segmented" role="tablist" aria-label="Convert to">
          <button
            role="tab"
            aria-selected={mode === "lictor"}
            className={mode === "lictor" ? "active" : ""}
            onClick={() => setMode("lictor")}
          >
            Lictors
          </button>
          <button
            role="tab"
            aria-selected={mode === "army"}
            className={mode === "army" ? "active" : ""}
            onClick={() => setMode("army")}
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
                onClick={() => setSizeId(s.id)}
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
          <p className="value">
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
