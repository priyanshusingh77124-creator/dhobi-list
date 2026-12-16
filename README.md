# Dhobi List

Cleans messy customer lists in the browser. A free tool and portfolio demo by [HeadScratch](https://headscratch.vercel.app).

**Live:** https://dhobi-list.vercel.app

- Reads CSV files, or cells pasted from Excel and Google Sheets
- Puts names, phone numbers, emails, dates and money into one style each
- Merges the same person entered twice, keeping what either row was missing
- Marks what it can't fix, such as 30 February, for a person to check
- Shows every change next to the original, and downloads a CSV that opens properly in Excel
- Your list is never uploaded

Opening it with `?plain` hides the link to the portfolio, for freelance sites that don't allow contact links.

## Run it

```
npm install
npm run dev
npm test
```

## Deploy

`npx vercel deploy --prod`. The Vercel project is not connected to GitHub, so pushes do not deploy by themselves.

## Change it

Wording and the sample list are in `src/data/site.ts`. The cleaning rules are in `src/lib/fixes.ts`.

## What it doesn't do

- Open `.xlsx` files. Copy the cells, or save as CSV first.
- Check that a phone number or email really belongs to someone
- Know every country's phone numbers. India, the UK, the US and Canada are checked properly; others are kept if they start with a country code.

## Built with

Next.js 16, TypeScript, Tailwind CSS 4 and the Sofia Sans typefaces.
