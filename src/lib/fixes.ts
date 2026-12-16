/** One small cleaner per kind of cell. Each returns nothing when the value can't be right, so a person can look. */
export type Country = "in" | "gb" | "us";

export const tidy = (s: string) =>
  s.replace(/[   ]/g, " ").replace(/[​-‍﻿]/g, "").replace(/\s+/g, " ").trim();

/* Names */
const small = new Set(["de", "da", "van", "von", "bin", "al", "and", "of"]);
const capital = (w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();

/** Fixes "RAMESH kumar" and leaves "McDonald", or "JP" in mixed text, as they were */
export function cleanName(value: string): string {
  const text = tidy(value);
  const shouting = text === text.toUpperCase();
  return text
    .split(" ")
    .map((word, i) => {
      const plain = word.replace(/[^\p{L}]/gu, "");
      if (!plain) return word;
      if (i > 0 && small.has(word.toLowerCase()) && (shouting || word === word.toLowerCase())) return word.toLowerCase();
      if (/^(\p{L}\.)+\p{L}?\.?$/u.test(word)) return word.toUpperCase();
      const oneCase = word === word.toLowerCase() || (word === word.toUpperCase() && (shouting || plain.length > 3));
      const apostrophe = /^\p{Lu}['’]\p{Ll}/u.test(word);
      return oneCase || apostrophe ? word.split(/([-'’(])/).map((part) => (part.length ? capital(part) : part)).join("") : word;
    })
    .join(" ");
}

/* Phone numbers */
const phones: Record<Country, { code: string; local: RegExp; show: (d: string) => string }> = {
  in: { code: "91", local: /^[6-9]\d{9}$/, show: (d) => `${d.slice(0, 5)} ${d.slice(5)}` },
  gb: { code: "44", local: /^[1237]\d{9}$/, show: (d) => `${d.slice(0, 4)} ${d.slice(4)}` },
  us: { code: "1", local: /^[2-9]\d{2}[2-9]\d{6}$/, show: (d) => `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}` },
};
export const countries = Object.keys(phones) as Country[];
export const codeOf = (country: Country) => phones[country].code;

/** Gives "+44 7700 900123", or nothing if it can't be a real number */
export function cleanPhone(value: string, country: Country): string | undefined {
  let text = tidy(value).replace(/^tel:/i, "").replace(/\(0\)/, "");
  // Excel turns long numbers into 4.47701E+11, and the real digits are lost
  if (/^\d(\.\d+)?E\+\d+$/i.test(text)) return undefined;
  text = text.replace(/\.0$/, "").replace(/(?:ext|x)\.?\s*\d+$/i, "");
  const abroad = /^(\+|00)/.test(text);
  const digits = text.replace(/\D/g, "").replace(abroad ? /^00/ : /^$/, "");
  const show = (c: Country, local: string) => (phones[c].local.test(local) ? `+${phones[c].code} ${phones[c].show(local)}` : undefined);

  if (abroad) {
    for (const c of countries) if (digits.startsWith(phones[c].code)) return show(c, digits.slice(phones[c].code.length).replace(/^0/, ""));
    // Somewhere else in the world: keep the digits and trust the code
    return /^[2-9]\d{7,14}$/.test(digits) ? `+${digits}` : undefined;
  }
  const { code } = phones[country];
  return show(country, digits) ?? show(country, digits.replace(/^0/, "")) ?? (digits.startsWith(code) ? show(country, digits.slice(code.length)) : undefined);
}

/* Emails */
const domains: Record<string, string> = {
  "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gmal.com": "gmail.com", "gamil.com": "gmail.com", "gnail.com": "gmail.com", "gmail.co": "gmail.com",
  "yaho.com": "yahoo.com", "yahooo.com": "yahoo.com", "hotmial.com": "hotmail.com", "hotmal.com": "hotmail.com", "outlok.com": "outlook.com",
};
export function cleanEmail(value: string): string | undefined {
  const text = tidy(value).replace(/^mailto:/i, "").replace(/^.*<([^>]+)>$/, "$1").replace(/\s+/g, "").replace(/[,;.]+$/, "").toLowerCase();
  if (/\s(at|\(at\))\s/i.test(value)) return undefined;
  const [user, host, ...more] = text.split("@");
  if (!user || !host || more.length) return undefined;
  const domain = host.replace(/,/g, ".").replace(/\.(con|cmo|vom|ocm)$/, ".com");
  const fixed = `${user}@${domains[domain] ?? domain}`;
  return /^[^\s@,;:()<>]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(fixed) && !/\.\.|^\.|\.@/.test(fixed) ? fixed : undefined;
}

/* Dates */
const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
type DateParts = { numbers: [number, number]; year: number } | { day: number; month: number; year: number };
export type DayOrder = { dayFirst: boolean; /** The column never contradicts itself */ sure: boolean };

const fullYear = (y: string) => (y.length === 4 ? Number(y) : Number(y) + (Number(y) < 50 ? 2000 : 1900));
const isReal = (d: number, m: number, y: number) => {
  const date = new Date(Date.UTC(y, m - 1, d));
  return y >= 1900 && y <= 2100 && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
};
const monthOf = (word: string) => months.findIndex((m) => word.startsWith(m)) + 1;

export function dateParts(value: string): DateParts | undefined {
  const text = tidy(value).toLowerCase().replace(/(\d)(st|nd|rd|th)\b/g, "$1").replace(/[ t]\d{1,2}:\d{2}.*$/, "");
  let m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(text);
  if (m) return { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) };
  m = /^(\d{1,2})[-/. ](\d{1,2})[-/. ](\d{4}|\d{2})$/.exec(text);
  if (m) return { numbers: [Number(m[1]), Number(m[2])], year: fullYear(m[3]) };
  m = /^(\d{1,2})[-/. ,]*([a-z]{3,9})[-/. ,']*(\d{4}|\d{2})$/.exec(text);
  if (m && monthOf(m[2])) return { day: Number(m[1]), month: monthOf(m[2]), year: fullYear(m[3]) };
  m = /^([a-z]{3,9})[-/. ]*(\d{1,2})[-/. ,]+(\d{4}|\d{2})$/.exec(text);
  if (m && monthOf(m[1])) return { day: Number(m[2]), month: monthOf(m[1]), year: fullYear(m[3]) };
  return undefined;
}

/** Works out from the whole column whether 04/03 means 4 March or April 3 */
export function dayOrder(values: string[], country: Country): DayOrder {
  let day = 0;
  let month = 0;
  for (const v of values) {
    const p = dateParts(v);
    if (!p || !("numbers" in p)) continue;
    if (p.numbers[0] > 12) day++;
    if (p.numbers[1] > 12) month++;
  }
  return day === month ? { dayFirst: country !== "us", sure: day === 0 } : { dayFirst: day > month, sure: day === 0 || month === 0 };
}

export function cleanDate(value: string, order: DayOrder): { text: string; unsure: boolean } | undefined {
  const p = dateParts(value);
  if (!p) return undefined;
  let { day, month } = "numbers" in p ? { day: p.numbers[0], month: p.numbers[1] } : p;
  let unsure = false;
  if ("numbers" in p) {
    if (!order.dayFirst) [day, month] = [month, day];
    if (month > 12) [day, month] = [month, day];
    else unsure = !order.sure && day <= 12 && day !== month;
  }
  return isReal(day, month, p.year) ? { text: `${day} ${capital(months[month - 1])} ${p.year}`, unsure } : undefined;
}

/* Money */
const symbol = "(?:rs\\.?|inr|gbp|usd|eur|[₹£$€])";
/** "Rs. 1,20,000/-" and "£1,250.00" become plain numbers a spreadsheet can add up */
export function cleanAmount(value: string): string | undefined {
  let text = tidy(value).toLowerCase().replace(/\/-$/, "");
  const negative = /^\(.*\)$/.test(text) || text.startsWith("-");
  text = text.replace(/^[-(]+|\)$/g, "").replace(new RegExp(`^${symbol}\\s*|\\s*${symbol}$`, "g"), "").trim();
  const thousands = /^(\d+(?:\.\d+)?)\s*k$/.exec(text);
  if (thousands) text = String(Math.round(Number(thousands[1]) * 1000));
  if (!/^\d{1,3}(,\d{2,3})*(\.\d+)?$|^\d+(\.\d+)?$/.test(text)) return undefined;
  return `${negative ? "-" : ""}${text.replace(/,/g, "").replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "")}`;
}
