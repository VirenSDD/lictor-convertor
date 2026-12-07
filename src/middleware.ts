import { NextRequest, NextResponse } from "next/server";
import { Languages } from "./i18n/Languages";

export const config = { matcher: "/" };

export function middleware(request: NextRequest) {
  const chosenCode = request.cookies.get(Languages.preferenceCookie)?.value;
  const language = Languages.all.some((candidate) => candidate.code === chosenCode)
    ? Languages.withCode(chosenCode)
    : Languages.preferredBy(request.headers.get("accept-language"));

  return NextResponse.redirect(new URL(`/${language.code}`, request.url));
}
