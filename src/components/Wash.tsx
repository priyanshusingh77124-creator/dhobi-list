"use client";

import { useDeferredValue, useMemo, useRef, useState } from "react";
import { site } from "@/data/site";
import { clean, guessCountry, guessKinds, type Country, type Fix, type Kind, type Settings } from "@/lib/clean";
import { readTable } from "@/lib/table";
import { CareLabel } from "./CareLabel";
import { CleanList } from "./CleanList";

const allOn = Object.fromEntries(site.label.fixes.map((f) => [f.id, true])) as Record<Fix, boolean>;
const MAX_BYTES = 5_000_000;

/** Holds the messy text and the choices. Everything else is worked out from them. */
export function Wash() {
  const { basket } = site;
  const [text, setText] = useState(site.sample);
  const [on, setOn] = useState(allOn);
  const [pickedCountry, setPickedCountry] = useState<Country>();
  const [pickedKinds, setPickedKinds] = useState<Record<string, Kind>>({});
  const [problem, setProblem] = useState("");
  /** Goes up with each new list, so the results start fresh */
  const [batch, setBatch] = useState(0);
  const box = useRef<HTMLTextAreaElement>(null);
  const file = useRef<HTMLInputElement>(null);

  // Typing stays quick: the wash catches up a moment later
  const washing = useDeferredValue(text);
  const table = useMemo(() => readTable(washing), [washing]);
  const guessed = useMemo(() => {
    const kinds = table ? guessKinds(table) : [];
    return { kinds, country: table ? guessCountry(table, kinds) : undefined };
  }, [table]);
  const country = pickedCountry ?? guessed.country ?? "in";
  const result = useMemo(() => {
    if (!table) return undefined;
    const kinds = guessed.kinds.map((k, i) => pickedKinds[`${i}:${table.header[i]}`] ?? k);
    return clean(table, kinds, { on, country } satisfies Settings);
  }, [table, guessed, pickedKinds, on, country]);

  function load(next: string) {
    setText(next);
    setProblem("");
    setPickedCountry(undefined);
    setPickedKinds({});
    setBatch((n) => n + 1);
  }

  async function openFile(picked: File | undefined) {
    if (!picked) return;
    if (picked.size > MAX_BYTES) return setProblem(basket.tooBig);
    const bytes = new Uint8Array(await picked.arrayBuffer());
    // Excel's own files start with PK, and no text file has empty bytes in it
    if ((bytes[0] === 0x50 && bytes[1] === 0x4b) || bytes.subarray(0, 4000).includes(0)) return setProblem(basket.notText);
    let contents: string;
    try {
      contents = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch {
      // Older Excel saves CSV files in the Windows alphabet
      contents = new TextDecoder("windows-1252").decode(bytes);
    }
    load(contents);
  }

  return (
    <>
      <div id="list" className="gingham px-4 py-8 sm:px-8 sm:py-12">
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10">
          <section
            aria-labelledby="basket-heading"
            className="flex flex-col bg-white p-4 shadow-[0_10px_18px_-10px_rgb(27_34_56/0.45)] sm:p-6 lg:order-2"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              if (!e.dataTransfer.files.length) return;
              e.preventDefault();
              void openFile(e.dataTransfer.files[0]);
            }}
          >
            <h2 id="basket-heading" className="font-tall text-5xl leading-none font-black">
              {basket.heading}
            </h2>
            <p id="basket-help" className="mt-2 text-pretty">
              {basket.help} {text === site.sample && basket.sampleNote}
            </p>
            <textarea
              ref={box}
              aria-labelledby="basket-heading"
              aria-describedby="basket-help"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={basket.placeholder}
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="off"
              wrap="off"
              className="field mt-3 min-h-72 w-full grow resize-y overflow-auto bg-soap text-base leading-relaxed whitespace-pre"
            />
            <p role="alert" className="mt-2 font-bold text-tang-deep empty:hidden">
              {problem}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
              <button type="button" onClick={() => file.current?.click()} className="btn btn-ink">
                {basket.open}
              </button>
              <input
                ref={file}
                type="file"
                accept=".csv,.tsv,.txt,text/csv,text/plain"
                aria-label={basket.open}
                tabIndex={-1}
                className="hidden"
                onChange={(e) => {
                  void openFile(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              {text && (
                <button
                  type="button"
                  onClick={() => {
                    load("");
                    box.current?.focus();
                  }}
                  className="text-link py-2"
                >
                  {basket.clear}
                </button>
              )}
              {text !== site.sample && (
                <button type="button" onClick={() => load(site.sample)} className="text-link py-2">
                  {basket.sample}
                </button>
              )}
            </div>
          </section>
          <CareLabel settings={{ on, country }} onToggle={(fix) => setOn((all) => ({ ...all, [fix]: !all[fix] }))} onCountry={setPickedCountry} />
        </div>
      </div>
      <CleanList key={batch} result={result} onKind={(i, header, kind) => setPickedKinds((all) => ({ ...all, [`${i}:${header}`]: kind }))} />
    </>
  );
}
