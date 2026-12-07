import { EnglishLanguage } from "./EnglishLanguage";
import { Language } from "./Language";
import { SpanishLanguage } from "./SpanishLanguage";

export class Languages {
  static readonly preferenceCookie = "lang";
  static readonly fallback: Language = new EnglishLanguage();
  static readonly all: readonly Language[] = [Languages.fallback, new SpanishLanguage()];

  static withCode(code: string | undefined): Language {
    return Languages.all.find((language) => language.code === code) ?? Languages.fallback;
  }

  static preferredBy(acceptLanguageHeader: string | null): Language {
    const requestedTags = (acceptLanguageHeader ?? "")
      .split(",")
      .map((entry) => {
        const [tag, quality] = entry.trim().split(";q=");
        return { tag, quality: quality === undefined ? 1 : Number(quality) };
      })
      .filter(({ tag }) => tag)
      .sort((first, second) => second.quality - first.quality);

    for (const { tag } of requestedTags) {
      const supported = Languages.all.find((language) => language.matches(tag));
      if (supported) return supported;
    }
    return Languages.fallback;
  }
}
