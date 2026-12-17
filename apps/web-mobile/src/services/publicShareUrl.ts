/** Share only the canonical public GitHub Pages entry point, never account routes or native localhost. */
const CANONICAL_PUBLIC_WEB_URL = "https://chizhang-805.github.io/nava-app/";

export function publicShareUrl(href: string) {
  const url = new URL(href);
  if (url.origin !== "https://chizhang-805.github.io") return CANONICAL_PUBLIC_WEB_URL;
  url.username = ""; url.password = ""; url.search = ""; url.hash = "";
  url.pathname = "/nava-app/";
  return url.toString();
}
