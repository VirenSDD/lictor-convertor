export type BattleSizeId = "incursion" | "strike" | "onslaught";

export abstract class Language {
  abstract readonly code: string;
  abstract readonly shortName: string;
  abstract readonly numberLocale: string;
  abstract readonly pageTitle: string;
  abstract readonly pageDescription: string;
  abstract readonly heading: string;
  abstract readonly tagline: string;
  abstract readonly lictorsTab: string;
  abstract readonly armiesTab: string;
  abstract readonly convertToLabel: string;
  abstract readonly battleSizeLabel: string;
  abstract readonly languageLabel: string;
  abstract readonly eurosLabel: string;
  abstract readonly resultLabel: string;
  abstract readonly pointsAbbreviation: string;
  abstract readonly muteLabel: string;
  abstract readonly unmuteLabel: string;
  abstract readonly roarLabel: string;
  abstract readonly lictorImageDescription: string;

  abstract battleSizeName(id: BattleSizeId): string;
  abstract lictorUnit(count: number): string;
  abstract armyUnit(count: number): string;
  abstract armyBreakdown(battleSizeName: string, lictors: string, points: string, euros: string): string;
  abstract ruleDisclaimer(lictorPoints: number): string;

  exchangeRate(euros: number): string {
    return `${this.tagline} 1 Lictor = ${euros} €`;
  }

  formatNumber(value: number): string {
    return Number.isFinite(value)
      ? value.toLocaleString(this.numberLocale, { maximumFractionDigits: 2 })
      : "0";
  }

  matches(languageTag: string): boolean {
    return languageTag.toLowerCase().split("-")[0] === this.code;
  }
}
