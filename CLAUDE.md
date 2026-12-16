@AGENTS.md

# Dhobi List (spreadsheet cleaner)

## Goal
A freelance portfolio demo that is also a free tool: paste a messy list, get a clean one. The sample shop and its customers are fictional.

## Stack
- Next.js 16 (App Router, TypeScript, Turbopack), Tailwind CSS v4 (tokens in `@theme` in `src/app/globals.css`). No other libraries.
- Everything happens in the browser. The list is never sent or saved anywhere, and the page says so, so keep it true.
- Read `node_modules/next/dist/docs/` before using a Next API.

## How the cleaning works
- `src/lib/table.ts` reads CSV, Excel cells (tabs) and semicolons, and writes a CSV that opens properly in Excel.
- `src/lib/fixes.ts` has one cleaner per kind of cell. Each returns nothing when the value can't be right.
- `src/lib/clean.ts` guesses what each column holds, cleans it, and merges doubles.

## Design direction: "the care label"
A dhobi washes clothes; the list goes in dirty on an orange gingham cloth and comes out on plain white. The settings are a garment care label, and turning one off crosses out its symbol, as on a real label.

| Token | Hex | Use |
|---|---|---|
| `tang` / `tang-deep` | `#F4772B` / `#A6430A` | Header and gingham / crosses and error text |
| `ink` / `faded` | `#1B2238` / `#535B73` | Text and buttons / secondary text |
| `soap` | `#E3F3FB` | Cells that were changed, the paste box |
| `stain` | `#FFDF7E` | Cells a person needs to look at |
| `line` | `#D5D9E4` | Thin lines |

- **Type:** Sofia Sans for text, Sofia Sans Extra Condensed 900 for headings.
- **Signature:** the care label and its symbols.

## Rules
- **All wording and the sample list live in `src/data/site.ts`.**
- **Never guess silently.** If a value can't be fixed for certain, leave it as it was and mark it "needs a look". If merging drops a different value, say what it was.
- Washing a clean list must change nothing (there's a test). Run `npm test` after any change to `src/lib`.
- Sample phone numbers come from the UK's range for fiction (07700 900xxx) and emails use example.com.
- Mobile-first, Lighthouse 90+ on mobile, WCAG AA, one h1. Screenshots at 375, 768 and 1440 px after UI changes.
- Push after each commit (branch `main`). Never commit `.env*` files or secrets.
