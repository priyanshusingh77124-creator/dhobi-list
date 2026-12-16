export type Table = { header: string[]; rows: string[][]; /** False when the first row was data, so the headings are made up */ hadHeader: boolean };

const separators = [",", "\t", ";", "|"];

/** Splits text into rows and cells, respecting quotes. Cells copied from Excel arrive separated by tabs. */
export function splitCells(text: string, separator: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') cell += text[i++];
      else quoted = false;
    } else if (c === '"' && cell.trim() === "") {
      quoted = true;
      cell = "";
    } else if (c === separator) {
      row.push(cell);
      cell = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  if (cell || row.length) rows.push([...row, cell]);
  return rows;
}

/** The separator that splits the first lines into the same number of cells most often */
function guessSeparator(text: string): string {
  const start = text.slice(0, 20_000);
  let best = { separator: ",", score: 0 };
  for (const separator of separators) {
    const widths = splitCells(start, separator).slice(0, 20).map((r) => r.length);
    const widest = Math.max(...widths, 1);
    const score = widest > 1 ? widths.filter((w) => w === widths[0]).length * Math.min(widest, 8) : 0;
    if (score > best.score) best = { separator, score };
  }
  return best.separator;
}

const looksLikeData = (cell: string) => /@|^\W*\d[\d\s()+\-./,]{2,}$/.test(cell.trim());

export function readTable(text: string, columnName = (n: number) => `Column ${n}`): Table | undefined {
  const clean = text.replace(/^﻿/, "");
  if (!clean.trim()) return undefined;
  const rows = splitCells(clean, guessSeparator(clean));
  while (rows.length && rows[0].every((c) => !c.trim())) rows.shift();
  if (!rows.length) return undefined;
  const hadHeader = rows.length > 1 && !rows[0].some(looksLikeData);
  const body = hadHeader ? rows.slice(1) : rows;
  const width = rows.reduce((w, r) => Math.max(w, r.length), 0);
  const header = Array.from({ length: width }, (_, i) => (hadHeader && rows[0][i]?.replace(/\s+/g, " ").trim()) || columnName(i + 1));
  return { header, rows: body.map((r) => Array.from({ length: width }, (_, i) => r[i] ?? "")), hadHeader };
}

/** Excel runs cells that start like a formula, so those get a ' in front. Phone numbers with a + are left alone. */
const safe = (cell: string) => (/^[=@\t]|^[+-](?![\d\s().-]+$)/.test(cell) ? `'${cell}` : cell);
const quote = (cell: string) => (/[",\r\n]|^\s|\s$/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell);

/** The mark at the start makes Excel read ₹ and é properly */
export const writeCsv = (header: string[], rows: string[][]) =>
  `﻿${[header, ...rows].map((r) => r.map((c) => quote(safe(c))).join(",")).join("\r\n")}\r\n`;
