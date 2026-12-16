import assert from "node:assert/strict";
import { test } from "node:test";
import { site } from "../src/data/site.ts";
import { clean, guessCountry, guessKinds, sameName, type Settings } from "../src/lib/clean.ts";
import { cleanAmount, cleanDate, cleanEmail, cleanName, cleanPhone, dayOrder } from "../src/lib/fixes.ts";
import { readTable, splitCells, writeCsv } from "../src/lib/table.ts";

const on = { spaces: true, names: true, phones: true, emails: true, dates: true, amounts: true, doubles: true, empty: true };
const all: Settings = { on, country: "gb" };
const each = (fn: (v: string) => unknown, cases: Record<string, unknown>) => {
  for (const [k, v] of Object.entries(cases)) assert.equal(fn(k), v, k);
};
const wash = (text: string, settings = all) => {
  const t = readTable(text)!;
  return clean(t, guessKinds(t), settings);
};

test("reads quotes, line breaks in cells, tabs and semicolons", () => {
  assert.deepEqual(splitCells('a,"b ""x"", y"\r\n"line\nbreak",', ","), [["a", 'b "x", y'], ["line\nbreak", ""]]);
  assert.deepEqual(readTable("Name\tPhone\nA, B\t1")!.rows, [["A, B", "1"]]);
  assert.deepEqual(readTable("﻿Name;Total\nA;1,5")!.header, ["Name", "Total"]);
  assert.equal(readTable("  \n "), undefined);
});

test("notices when there's no heading row", () => {
  const t = readTable("Asha,asha@example.com\nRavi,ravi@example.com")!;
  assert.equal(t.hadHeader, false);
  assert.equal(t.rows.length, 2);
  assert.deepEqual(guessKinds(t), ["text", "email"]);
});

test("names", () =>
  each(cleanName, {
    "RAMESH  kumar": "Ramesh Kumar", "ronald McDonald": "Ronald McDonald", "o'brien": "O'Brien", "Tom O'connell": "Tom O'Connell",
    "ANNE-MARIE DE SOUZA": "Anne-Marie de Souza", "r.k. sharma": "R.K. Sharma", "JP Morgan": "JP Morgan", "José núñez": "José Núñez",
  }));

test("phone numbers", () => {
  each((v) => cleanPhone(v, "gb"), {
    "07700 900123": "+44 7700 900123", "+44 (0)7700-900123": "+44 7700 900123", "00447700900123": "+44 7700 900123", "447700900123": "+44 7700 900123",
    "7700900123.0": "+44 7700 900123", "4.47701E+11": undefined, "12345": undefined, "+1 202 555 0143": "+1 202 555 0143", "+4912345678901": "+4912345678901", "+44 12": undefined,
  });
  each((v) => cleanPhone(v, "in"), { "098765-43210": "+91 98765 43210", "98765 43210": "+91 98765 43210", "0117 496 0000": undefined });
  each((v) => cleanPhone(v, "us"), { "(202) 555-0143": "+1 202 555 0143", "1-202-555-0143 x12": "+1 202 555 0143" });
});

test("emails", () =>
  each(cleanEmail, {
    " Asha@Example.COM ": "asha@example.com", "asha@gmial.com": "asha@gmail.com", "asha@example.con": "asha@example.com", "Asha <asha@example.com>": "asha@example.com",
    "asha at example.com": undefined, "a@@b.com": undefined, "asha@example": undefined,
  }));

test("dates", () => {
  each((v) => cleanDate(v, { dayFirst: true, sure: true })?.text, {
    "3/4/26": "3 Apr 2026", "2026-04-03": "3 Apr 2026", "April 3rd, 2026": "3 Apr 2026", "03-Apr-26": "3 Apr 2026", "2026-04-03 10:22:00": "3 Apr 2026",
    "12/25/2025": "25 Dec 2025", "31/02/2026": undefined, soon: undefined,
  });
  assert.deepEqual(dayOrder(["25/12/2025", "03/04/2026"], "us"), { dayFirst: true, sure: true });
  assert.deepEqual(dayOrder(["12/25/2025", "03/04/2026"], "gb"), { dayFirst: false, sure: true });
  assert.equal(cleanDate("03/04/2026", dayOrder(["12/25/2025", "25/12/2025", "13/1/2025"], "gb"))?.unsure, true);
});

test("money", () =>
  each(cleanAmount, { "Rs. 1,20,000/-": "120000", "£1,250.00": "1250", "$ 40.50": "40.5", "2.5k": "2500", "(300)": "-300", "-£5": "-5", "₹0": "0", "n/a": undefined }));

test("knows when two names could be one person", () => {
  for (const [a, b] of [["R. Kumar", "Ramesh Kumar"], ["Asha", "Asha Patel"], ["", "Asha"], ["ASHA PATEL", "asha patel"]]) assert.ok(sameName(a, b), `${a} / ${b}`);
  for (const [a, b] of [["Asha Patel", "Sunil Patel"], ["Asha Patel", "Asha Rao"]]) assert.ok(!sameName(a, b), `${a} / ${b}`);
});

test("merges doubles, keeps what the first one lacked, and doesn't merge a family", () => {
  const r = wash("Name,Phone,Email\nA. Patel,07700 900111,\nASHA PATEL,+447700900111,asha@example.com\nSunil Patel,07700900111,s@example.com");
  assert.deepEqual(r.kept, [["Asha Patel", "+44 7700 900111", "asha@example.com"], ["Sunil Patel", "+44 7700 900111", "s@example.com"]]);
  assert.deepEqual(r.rows[1].gone, { why: "double", of: 2 });
  assert.equal(r.rows[2].cells[1].check, "sharedContact");
});

test("says so when a merged row had a different value", () => {
  const r = wash("Name,Phone,Spent\nAsha Patel,07700 900111,£20\nAsha Patel,07700 900111,£60\nAsha Patel,07700 900111,£5");
  assert.equal(r.kept.length, 1);
  assert.deepEqual([r.rows[0].cells[2].check, r.rows[0].cells[2].other, r.checks], ["differs", "60, 5", 1]);
});

test("every fix can be switched off", () => {
  const t = readTable(site.sample)!;
  const off = Object.fromEntries(Object.keys(on).map((k) => [k, false])) as Settings["on"];
  const r = clean(t, guessKinds(t), { on: off, country: "gb" });
  assert.deepEqual(r.kept, t.rows);
  assert.ok(Object.values(r.counts).every((n) => n === 0));
});

test("washing twice changes nothing more", () => {
  const first = wash(site.sample);
  const again = wash(writeCsv(first.header, first.kept));
  assert.deepEqual(again.kept, first.kept);
  assert.ok(Object.values(again.counts).every((n) => n === 0), JSON.stringify(again.counts));
});

test("the sample shows off every fix", () => {
  const t = readTable(site.sample)!;
  const r = wash(site.sample);
  assert.equal(guessCountry(t, r.kinds), "gb");
  const local = readTable("Phone\n07700 900123\n07700 900124")!;
  assert.equal(guessCountry(local, ["phone"]), "gb", "a leading 0 is usually British");
  for (const [k, n] of Object.entries(r.counts)) assert.ok(n > 0, k);
  assert.ok(r.checks > 0);
});

test("cells that look like formulas can't run in Excel", () => {
  assert.equal(writeCsv(["a"], [["=1+1"], ["@x"], ["+44 7700 900123"], ["-5"], ["+cmd|x"]]), "﻿a\r\n'=1+1\r\n'@x\r\n+44 7700 900123\r\n-5\r\n'+cmd|x\r\n");
});

test("a list of 20,000 is quick", () => {
  const rows = Array.from({ length: 20_000 }, (_, i) => `person ${i},07700 ${String(i).padStart(6, "0")},p${i}@example.com,3/4/26`).join("\n");
  const start = performance.now();
  assert.equal(wash(`Name,Phone,Email,Date\n${rows}`).kept.length, 20_000);
  assert.ok(performance.now() - start < 3000);
});
