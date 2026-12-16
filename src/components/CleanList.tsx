"use client";

import { useState } from "react";
import { site } from "@/data/site";
import type { Cell, Fix, Kind, Result, Row } from "@/lib/clean";
import { writeCsv } from "@/lib/table";

const copy = site.result;
const STEP = 50;
type Filter = keyof typeof copy.filters;

const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (all, key: string) => String(values[key] ?? all));
const count = ([one, many]: [string, string], n: number) => fill(n === 1 ? one : many, { n: n.toLocaleString("en-GB") });

const shows: Record<Filter, (row: Row) => boolean> = {
  all: () => true,
  changed: (row) => !!row.gone || row.cells.some((c) => c.fix),
  check: (row) => !row.gone && row.cells.some((c) => c.check),
};

export function CleanList({ result, onKind }: { result?: Result; onKind: (column: number, header: string, kind: Kind) => void }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [limit, setLimit] = useState(STEP);
  const [said, setSaid] = useState("");

  function download() {
    if (!result) return;
    const url = URL.createObjectURL(new Blob([writeCsv(result.header, result.kept)], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: copy.fileName }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function copyCells() {
    if (!result) return;
    const cells = [result.header, ...result.kept].map((r) => r.map((c) => c.replace(/[\t\r\n]+/g, " ")).join("\t")).join("\n");
    try {
      await navigator.clipboard.writeText(cells);
      setSaid(copy.copied);
    } catch {
      setSaid(copy.copyFailed);
    }
  }

  const rows = result?.rows.filter(shows[filter]) ?? [];
  const fixes = result ? site.label.fixes.filter((f) => result.counts[f.id]) : [];

  return (
    <section aria-labelledby="clean-heading" className="mx-auto max-w-6xl px-4 py-12 sm:px-8 sm:py-16">
      <h2 id="clean-heading" className="font-tall text-6xl leading-[0.9] font-black sm:text-7xl">
        {copy.heading}
      </h2>
      {!result ? (
        <p className="mt-4 text-xl">{copy.empty}</p>
      ) : (
        <>
          <div role="status" className="mt-4">
            <p className="text-2xl font-extrabold">
              {fill(copy.rows, { before: result.rows.length.toLocaleString("en-GB"), after: result.kept.length.toLocaleString("en-GB") })}
            </p>
            {fixes.length ? (
              <ul className="mt-2 max-w-4xl columns-1 gap-10 sm:columns-2 lg:columns-3">
                {fixes.map((f) => (
                  <li key={f.id}>{count(copy.counts[f.id as Fix], result.counts[f.id])}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2">{copy.nothing}</p>
            )}
            {result.checks > 0 && (
              <p className="mt-3">
                <span className="bg-stain box-decoration-clone px-2 py-1 font-bold">{count(copy.checks, result.checks)}</span>
              </p>
            )}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button type="button" onClick={download} className="btn btn-ink">
              {copy.download}
            </button>
            <button type="button" onClick={copyCells} className="btn btn-line">
              {copy.copy}
            </button>
            <p role="status">{said}</p>
          </div>
          <fieldset className="mt-8 flex flex-wrap items-center gap-x-1">
            <legend className="sr-only">{copy.filterLabel}</legend>
            {(Object.keys(copy.filters) as Filter[]).map((f) => (
              <label key={f} className="choice">
                <input
                  type="radio"
                  name="filter"
                  checked={f === filter}
                  onChange={() => {
                    setFilter(f);
                    setLimit(STEP);
                  }}
                  className="sr-only"
                />
                {copy.filters[f]}
              </label>
            ))}
          </fieldset>
          <div role="region" aria-label={copy.tableLabel} tabIndex={0} className="relative -mx-4 mt-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <table className="cloth-table">
              <thead>
                <tr>
                  <th scope="col">{copy.line}</th>
                  {result.header.map((title, i) => (
                    <th key={i} scope="col" className="min-w-40">
                      <span className="block text-lg font-extrabold wrap-anywhere">{title}</span>
                      <select aria-label={fill(copy.kind, { column: title })} value={result.kinds[i]} onChange={(e) => onKind(i, title, e.target.value as Kind)} className="field mt-1 w-full font-normal">
                        {(Object.keys(copy.kinds) as Kind[]).map((k) => (
                          <option key={k} value={k}>
                            {copy.kinds[k]}
                          </option>
                        ))}
                      </select>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, limit).map((row) => (
                  <tr key={row.line}>
                    <th scope="row">{row.line}</th>
                    {row.gone ? (
                      <td colSpan={result.header.length} className="text-faded">
                        <strong className="text-ink">{row.gone.why === "double" ? fill(copy.gone.double, { of: row.gone.of }) : copy.gone.empty}</strong>{" "}
                        <s className="wrap-anywhere">{row.cells.map((c) => c.before.trim()).filter(Boolean).join(", ")}</s>
                      </td>
                    ) : (
                      row.cells.map((cell, i) => <CleanCell key={i} cell={cell} />)
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {rows.length === 0 && <p className="mt-4">{copy.none}</p>}
          {rows.length > limit && (
            <button type="button" onClick={() => setLimit((n) => n + STEP)} className="btn btn-line mt-5">
              {fill(copy.more, { n: Math.min(STEP, rows.length - limit) })}
            </button>
          )}
        </>
      )}
    </section>
  );
}

function CleanCell({ cell }: { cell: Cell }) {
  // Stray spaces can't be seen, so striking out the old value would only confuse
  const showBefore = cell.fix && cell.fix !== "spaces";
  return (
    <td className={cell.check ? "bg-stain" : cell.fix ? "bg-soap" : undefined}>
      <span className="block wrap-break-word">{cell.after}</span>
      {showBefore && (
        <span className={`block text-[0.9375rem] wrap-break-word ${cell.check ? "text-ink" : "text-faded"}`}>
          <span className="sr-only">{copy.was} </span>
          {cell.before.trim() ? <s>{cell.before}</s> : copy.blank}
        </span>
      )}
      {cell.check && <strong className="block text-[0.9375rem]">{fill(copy.why[cell.check], { other: cell.other ?? "" })}</strong>}
    </td>
  );
}
