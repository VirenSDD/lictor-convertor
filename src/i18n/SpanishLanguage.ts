import { BattleSizeId, Language } from "./Language";

export class SpanishLanguage extends Language {
  readonly code = "es";
  readonly shortName = "ES";
  readonly numberLocale = "es-ES";
  readonly pageTitle = "Conversor de Lictores";
  readonly pageDescription = "Convierte euros en Lictores, y Lictores en ejércitos Tiránidos";
  readonly heading = "Conversor de Lictores";
  readonly tagline = "La única moneda que importa.";
  readonly lictorsTab = "Lictores";
  readonly armiesTab = "Ejércitos";
  readonly convertToLabel = "Convertir a";
  readonly battleSizeLabel = "Tamaño de la batalla";
  readonly languageLabel = "Idioma";
  readonly eurosLabel = "Euros";
  readonly resultLabel = "Tienes";
  readonly pointsAbbreviation = "pts";
  readonly muteLabel = "Silenciar rugido";
  readonly unmuteLabel = "Activar rugido";
  readonly roarLabel = "Hacer rugir al Lictor";
  readonly lictorImageDescription = "Lictor de Warhammer";

  private readonly battleSizeNames: Record<BattleSizeId, string> = {
    incursion: "Incursión",
    strike: "Fuerza de Ataque",
    onslaught: "Embestida",
  };

  battleSizeName(id: BattleSizeId): string {
    return this.battleSizeNames[id];
  }

  lictorUnit(count: number): string {
    return count === 1 ? "Lictor" : "Lictores";
  }

  armyUnit(count: number): string {
    return count === 1 ? "ejército" : "ejércitos";
  }

  armyBreakdown(battleSizeName: string, lictors: string, points: string, euros: string): string {
    return `1 ejército de ${battleSizeName} = ${lictors} Lictores (${points} pts) = ${euros} €`;
  }

  ruleDisclaimer(lictorPoints: number): string {
    return `Cada Lictor cuesta ${lictorPoints} pts. En rigor, las reglas solo permiten hasta 3 copias de la misma unidad por ejército, pero la Mente Enjambre no lee el reglamento.`;
  }
}
