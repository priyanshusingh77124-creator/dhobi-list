import { cleanAmount, cleanDate, cleanEmail, cleanName, cleanPhone, codeOf, countries, dateParts, dayOrder, tidy, type Country } from "./fixes.ts";
import type { Table } from "./table.ts";

export type { Country };
export type Kind = "name" | "phone" | "email" | "date" | "amount" | "text" | "skip";
/** One per symbol on the care label */
export type Fix = "spaces" | "names" | "phones" | "emails" | "dates" | "amounts" | "doubles" | "empty";
export type Check = "phone" | "email" | "date" | "dateOrder" | "amount" | "sharedContact" | "differs";
export type Settings = { on: Record<Fix, boolean>; country: Country };
export type Cell = { before: string; after: string; fix?: Fix; /** Why a person should look at it */ check?: Check; /** What the merged row said instead */ other?: string };
export type Row = { /** Line in the original, counting the heading as 1 */ line: number; cells: Cell[]; gone?: { why: "double"; of: number } | { why: "empty" } };
export type Result = { header: string[]; kinds: Kind[]; rows: Row[]; kept: string[][]; counts: Record<Fix, number>; checks: number };

const hints: [Kind, RegExp][] = [
  ["email", /e-?mail/i],
  ["phone", /phone|mobile|whats ?app|\btel|contact (no|num)|cell/i],
  ["date", /date|birthday|\bdob\b|since|joined|last (order|visit)/i],
  ["amount", /amount|price|total|spent|paid|balance|cost|₹|£|\$/i],
  ["name", /name|customer|client|city|town|place/i],
];

/** Goes by the heading first, then by what's in the column */
export function guessKinds({ header, rows, hadHeader }: Table): Kind[] {
  return header.map((title, i) => {
    const hint = hadHeader && hints.find(([, pattern]) => pattern.test(title));
    if (hint) return hint[0];
    const filled = rows.slice(0, 200).map((r) => r[i]).filter((c) => c.trim());
    const most = (test: (c: string) => unknown) => filled.length > 0 && filled.filter(test).length / filled.length > 0.6;
    if (most((c) => c.includes("@"))) return "email";
    if (most(dateParts)) return "date";
    if (most((c) => countries.some((x) => cleanPhone(c, x)))) return "phone";
    if (most((c) => /[₹£$€]|^rs/i.test(c) && cleanAmount(c))) return "amount";
    return "text";
  });
}

/** The country whose rules fit the most phone numbers */
export function guessCountry(table: Table, kinds: Kind[]): Country | undefined {
  const values = table.rows.slice(0, 500).flatMap((r) => r.filter((c, i) => kinds[i] === "phone" && c.trim()));
  const zeros = values.filter((v) => v.trim().startsWith("0")).length;
  const scores = countries.map((c) => ({
    c,
    // A number like 07700 900123 fits India too, but the leading 0 is a British habit
    n: values.filter((v) => cleanPhone(v, c)?.startsWith(`+${codeOf(c)} `)).length + (c === "gb" && zeros > values.length / 2 ? 0.5 : 0),
  }));
  const best = scores.reduce((a, b) => (b.n > a.n ? b : a));
  return best.n ? best.c : undefined;
}

const fixFor: Partial<Record<Kind, Fix>> = { name: "names", phone: "phones", email: "emails", date: "dates", amount: "amounts" };
const letters = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L} ]/gu, "").trim();

/** "R. Kumar" and "Ramesh Kumar" could be one person. "Ramesh Kumar" and "Sunita Rao" aren't. */
export function sameName(a: string, b: string): boolean {
  const [x, y] = [letters(a), letters(b)].map((s) => s.split(/\s+/).filter(Boolean));
  if (!x.length || !y.length) return true;
  const fits = (p: string, q: string) => p === q || (p.length === 1 && q.startsWith(p)) || (q.length === 1 && p.startsWith(q));
  const [short, long] = x.length <= y.length ? [x, y] : [y, x];
  return fits(short[0], long[0]) && (short.length === 1 || fits(short[short.length - 1], long[long.length - 1]));
}

function cleanCell(before: string, kind: Kind, { on, country }: Settings, order: ReturnType<typeof dayOrder> | undefined): Cell {
  if (kind === "skip") return { before, after: before };
  const spaced = on.spaces ? tidy(before) : before;
  const asIs: Cell = { before, after: spaced, fix: spaced !== before ? "spaces" : undefined };
  const fix = fixFor[kind];
  if (!tidy(before) || !fix || !on[fix]) return asIs;

  let after: string | undefined;
  let check: Check | undefined;
  switch (kind) {
    case "name":
      after = cleanName(before);
      break;
    case "phone":
      after = cleanPhone(before, country);
      break;
    case "email":
      after = cleanEmail(before);
      break;
    case "amount":
      after = cleanAmount(before);
      break;
    case "date": {
      const date = cleanDate(before, order!);
      after = date?.text;
      if (date?.unsure) check = "dateOrder";
    }
  }
  if (after === undefined) return { ...asIs, check: kind as Check };
  return { before, after, check, fix: after === before ? undefined : after === tidy(before) ? "spaces" : fix };
}

/** Marks later copies of a person as gone, and gives the first one anything it was missing */
function mergeDoubles(rows: Row[], kinds: Kind[], country: Country) {
  const nameAt = kinds.indexOf("name");
  const contacts = kinds.flatMap((k, i) => (k === "phone" || k === "email" ? [i] : []));
  const seen = new Map<string, Row>();
  for (const row of rows) {
    if (row.gone) continue;
    // Compare tidied values even if that fix is switched off
    const keys = contacts.flatMap((i) => {
      const value = kinds[i] === "phone" ? cleanPhone(row.cells[i].before, country) : cleanEmail(row.cells[i].before);
      return value ? [{ i, key: `${kinds[i]}:${value}` }] : [];
    });
    const whole = `row:${JSON.stringify(row.cells.map((c) => tidy(c.after).toLowerCase()))}`;
    let twin = seen.get(whole);
    for (const { i, key } of keys) {
      const other = seen.get(key);
      if (!other || other === twin) continue;
      if (nameAt < 0 || sameName(row.cells[nameAt].after, other.cells[nameAt].after)) twin ??= other;
      else row.cells[i].check ??= "sharedContact";
    }
    if (twin) {
      row.gone = { why: "double", of: twin.line };
      row.cells.forEach((cell, i) => {
        const kept = twin.cells[i];
        const fuller = i === nameAt && letters(cell.after).length > letters(kept.after).length;
        if (cell.after.trim() && (!kept.after.trim() || fuller)) twin.cells[i] = { before: kept.before, after: cell.after, fix: "doubles", check: cell.check };
        // Never drop a different value without saying so
        else if (i !== nameAt && cell.after.trim() && tidy(cell.after).toLowerCase() !== tidy(kept.after).toLowerCase())
          twin.cells[i] = { ...kept, check: "differs", other: [kept.other, cell.after].filter(Boolean).join(", ") };
      });
    }
    for (const key of [whole, ...keys.map((k) => k.key)]) if (!seen.has(key)) seen.set(key, twin ?? row);
  }
}

export function clean(table: Table, kinds: Kind[], settings: Settings): Result {
  const orders = kinds.map((k, i) => (k === "date" ? dayOrder(table.rows.map((r) => r[i]), settings.country) : undefined));
  const rows: Row[] = table.rows.map((values, r) => ({
    line: r + (table.hadHeader ? 2 : 1),
    cells: values.map((before, i) => cleanCell(before, kinds[i], settings, orders[i])),
  }));
  if (settings.on.empty) for (const row of rows) if (row.cells.every((c) => !c.after.trim())) row.gone = { why: "empty" };
  if (settings.on.doubles) mergeDoubles(rows, kinds, settings.country);

  const counts: Record<Fix, number> = { spaces: 0, names: 0, phones: 0, emails: 0, dates: 0, amounts: 0, doubles: 0, empty: 0 };
  let checks = 0;
  for (const row of rows) {
    if (row.gone) counts[row.gone.why === "double" ? "doubles" : "empty"]++;
    else
      for (const c of row.cells) {
        if (c.fix && c.fix !== "doubles") counts[c.fix]++;
        if (c.check) checks++;
      }
  }
  return { header: table.header, kinds, rows, kept: rows.filter((r) => !r.gone).map((r) => r.cells.map((c) => c.after)), counts, checks };
}
