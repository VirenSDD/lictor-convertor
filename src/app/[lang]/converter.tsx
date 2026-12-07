"use client";

import { useEffect, useState } from "react";
import { BattleSizeId } from "../../i18n/Language";
import { Languages } from "../../i18n/Languages";
import { roar } from "../roar";

const ONE_LICTOR_IN_EUROS = 40;
const LICTOR_POINTS = 60;

type Mode = "lictor" | "army";

const BATTLE_SIZES: { id: BattleSizeId; points: number }[] = [
  { id: "incursion", points: 1000 },
  { id: "strike", points: 2000 },
  { id: "onslaught", points: 3000 },
];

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

export default function Converter({ languageCode }: { languageCode: string }) {
  const language = Languages.withCode(languageCode);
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
  const unit = mode === "lictor" ? language.lictorUnit(lictors) : language.armyUnit(armies);
  const rememberLanguage = (code: string) => {
    document.cookie = `${Languages.preferenceCookie}=${code}; path=/; max-age=31536000; samesite=lax`;
  };

  return (
    <main className="shell">
      <section className="card">
        <nav className="languages" aria-label={language.languageLabel}>
          {Languages.all.map((available) => (
            <a
              key={available.code}
              href={`/${available.code}`}
              hrefLang={available.code}
              translate="no"
              className={available === language ? "active" : ""}
              aria-current={available === language ? "page" : undefined}
              onClick={() => rememberLanguage(available.code)}
            >
              {available.shortName}
            </a>
          ))}
        </nav>

        <button
          className="mute"
          onClick={toggleMute}
          aria-label={muted ? language.unmuteLabel : language.muteLabel}
          title={muted ? language.unmuteLabel : language.muteLabel}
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
          aria-label={language.roarLabel}
        >
          {HORDE.map(([x, y, s, flip], i) => (
            <img
              key={i}
              className="lictor"
              src="/lictor-256.webp"
              alt={i === 0 ? language.lictorImageDescription : ""}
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
          <h1>{language.heading}</h1>
          <p className="subtitle">{language.exchangeRate(ONE_LICTOR_IN_EUROS)}</p>
        </header>

        <div className="segmented" role="tablist" aria-label={language.convertToLabel}>
          <button
            role="tab"
            aria-selected={mode === "lictor"}
            className={mode === "lictor" ? "active" : ""}
            onClick={() => switchMode("lictor")}
          >
            {language.lictorsTab}
          </button>
          <button
            role="tab"
            aria-selected={mode === "army"}
            className={mode === "army" ? "active" : ""}
            onClick={() => switchMode("army")}
          >
            {language.armiesTab}
          </button>
        </div>

        {mode === "army" && (
          <div className="chips" role="radiogroup" aria-label={language.battleSizeLabel}>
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
                <span>{language.battleSizeName(s.id)}</span>
                <small>
                  {language.formatNumber(s.points)} {language.pointsAbbreviation}
                </small>
              </button>
            ))}
          </div>
        )}

        <label className="field">
          <span className="label">{language.eurosLabel}</span>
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
          <span className="label">{language.resultLabel}</span>
          <p className="value" key={mode + sizeId}>
            <span className="notranslate" translate="no">
              {language.formatNumber(result)}
            </span>{" "}
            <span className="unit" key={unit}>
              {unit}
            </span>
          </p>
          {mode === "army" && (
            <p className="detail" key={sizeId}>
              {language.armyBreakdown(
                language.battleSizeName(size.id),
                language.formatNumber(lictorsPerArmy),
                language.formatNumber(lictorsPerArmy * LICTOR_POINTS),
                language.formatNumber(armyCost),
              )}
            </p>
          )}
        </div>

        {mode === "army" && (
          <p className="footnote">{language.ruleDisclaimer(LICTOR_POINTS)}</p>
        )}
      </section>
    </main>
  );
}
