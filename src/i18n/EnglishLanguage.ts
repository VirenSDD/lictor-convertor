import { BattleSizeId, Language } from "./Language";

export class EnglishLanguage extends Language {
  readonly code = "en";
  readonly shortName = "EN";
  readonly numberLocale = "en-US";
  readonly pageTitle = "Lictor convertor";
  readonly pageDescription = "Converts euros to Lictors, and Lictors to Tyranid armies";
  readonly heading = "Lictor Convertor";
  readonly tagline = "The only currency that matters.";
  readonly lictorsTab = "Lictors";
  readonly armiesTab = "Armies";
  readonly convertToLabel = "Convert to";
  readonly battleSizeLabel = "Battle size";
  readonly languageLabel = "Language";
  readonly eurosLabel = "Euros";
  readonly resultLabel = "You have";
  readonly pointsAbbreviation = "pts";
  readonly muteLabel = "Mute roar";
  readonly unmuteLabel = "Unmute roar";
  readonly roarLabel = "Make the Lictor roar";
  readonly lictorImageDescription = "Warhammer Lictor";

  private readonly battleSizeNames: Record<BattleSizeId, string> = {
    incursion: "Incursion",
    strike: "Strike Force",
    onslaught: "Onslaught",
  };

  battleSizeName(id: BattleSizeId): string {
    return this.battleSizeNames[id];
  }

  lictorUnit(count: number): string {
    return count === 1 ? "Lictor" : "Lictors";
  }

  armyUnit(count: number): string {
    return count === 1 ? "army" : "armies";
  }

  armyBreakdown(battleSizeName: string, lictors: string, points: string, euros: string): string {
    return `1 ${battleSizeName} army = ${lictors} Lictors (${points} pts) = ${euros} €`;
  }

  ruleDisclaimer(lictorPoints: number): string {
    return `Lictors are ${lictorPoints} pts each. Strictly speaking, the rules only allow up to 3 copies of the same unit per army, but the Hive Mind does not read the rulebook.`;
  }
}
