/**
 * ALL wording and the sample list live in this file.
 * The sari shop and its customers are made up. Their phone numbers are from the range the UK
 * keeps aside for fiction (07700 900xxx), and their emails use example.com.
 */
import type { Check, Country, Fix, Kind } from "../lib/clean.ts";

export const site = {
  name: "Dhobi List",
  title: "Dhobi List: put a messy spreadsheet in the wash",
  description:
    "Paste a messy customer list and get back one style of name, phone and date, with the doubles merged. It works in your browser, so nothing is uploaded.",
  url: "https://dhobi-list.vercel.app",
  skipLink: "Skip to the list",
  newTab: "(opens in a new tab)",
  /** Personal previews for cold messages: ?for=Business+Name&city=City. See PreviewFor. */
  preview: {
    names: [],
    madeFor: "Preview made for {name}.",
    note: "The sample list is made up. Try it on your own spreadsheet: nothing leaves your browser.",
    cta: "Make it mine",
    dismiss: "Close the preview bar",
    whatsapp: "919555895510",
    message: "Hi Priyanshu! I saw the spreadsheet clean-up preview you made for {name}. I’d like to talk about one like it.",
    newTab: "(opens in a new tab)",
  },

  hero: {
    heading: "Put your list in the wash",
    text: "Paste a messy customer list. It comes back with one style of name, phone and date, and nobody in it twice.",
    privacy: "Your list never leaves this page. The washing happens in your own browser.",
  },

  label: {
    heading: "Care label",
    text: "Tap a symbol to cross it out.",
    fixes: [
      { id: "spaces", name: "Stray spaces" },
      { id: "names", name: "Capitals in names" },
      { id: "phones", name: "Phone numbers" },
      { id: "emails", name: "Email typos" },
      { id: "dates", name: "Dates" },
      { id: "amounts", name: "Money" },
      { id: "doubles", name: "Same person twice" },
      { id: "empty", name: "Empty rows" },
    ] as { id: Fix; name: string }[],
    country: "Phone numbers with no country code are from",
    countries: { in: "India", gb: "the UK", us: "the US or Canada" } as Record<Country, string>,
    small: "100% your own data",
  },

  basket: {
    heading: "Dirty list",
    help: "Copy cells straight from Excel or Google Sheets, or open a CSV file.",
    open: "Open a CSV file",
    clear: "Clear it and paste mine",
    sample: "Put the sample back",
    sampleNote: "This one’s from a made-up sari shop.",
    placeholder: "Paste your list here",
    tooBig: "That file is over 5 MB, more than this page can wash. A list that size needs its own script.",
    notText: "That isn’t a CSV file. In Excel, choose Save As and pick CSV, or copy the cells and paste them here.",
  },

  result: {
    heading: "Clean list",
    empty: "Paste something above and it’ll come out here.",
    rows: "{before} rows in, {after} out.",
    counts: {
      spaces: ["{n} cell had stray spaces", "{n} cells had stray spaces"],
      names: ["{n} name recapitalised", "{n} names recapitalised"],
      phones: ["{n} phone number restyled", "{n} phone numbers restyled"],
      emails: ["{n} email fixed", "{n} emails fixed"],
      dates: ["{n} date restyled", "{n} dates restyled"],
      amounts: ["{n} amount made a plain number", "{n} amounts made plain numbers"],
      doubles: ["{n} double merged", "{n} doubles merged"],
      empty: ["{n} empty row removed", "{n} empty rows removed"],
    } as Record<Fix, [string, string]>,
    nothing: "It was clean already. Nothing needed changing.",
    checks: ["{n} cell needs a person to look at it.", "{n} cells need a person to look at them."] as [string, string],
    download: "Download the clean list",
    copy: "Copy for Excel",
    copied: "Copied. Paste it into your spreadsheet.",
    copyFailed: "Your browser blocked copying. Download it instead.",
    filterLabel: "Show",
    filters: { all: "Every row", changed: "What changed", check: "Needs a look" },
    none: "No rows like that.",
    tableLabel: "The clean list, with what changed",
    line: "Row",
    was: "was",
    blank: "blank",
    kind: "{column} column holds",
    kinds: { name: "Names", phone: "Phone numbers", email: "Emails", date: "Dates", amount: "Money", text: "Other text", skip: "Leave alone" } as Record<Kind, string>,
    gone: { double: "Merged into row {of}", empty: "Empty, removed" },
    why: {
      phone: "Not a full phone number",
      email: "Not a working address",
      date: "No such date",
      dateOrder: "Day first or month first?",
      amount: "Not a number",
      sharedContact: "Someone else has this too",
      differs: "The merged row said {other}",
    } as Record<Check, string>,
    more: "Show {n} more rows",
    fileName: "clean-list.csv",
  },

  how: {
    heading: "When this page isn’t enough",
    points: [
      { title: "The same mess every week", text: "If a supplier sends the same broken sheet every Monday, I can write a script that washes it on its own." },
      { title: "Lists that don’t match", text: "Customers in one file, orders in another, names spelled two ways. I can join them and show you what didn’t fit." },
      { title: "Your own rules", text: "Sizes, colours, product codes, addresses. Tell me what “right” looks like and I’ll build it in." },
      { title: "Moving to new software", text: "Shop and billing systems are fussy about imports. I can turn the old list into exactly what the new one accepts." },
    ],
  },

  footer: {
    text: "Dhobi List is a demo by HeadScratch. A dhobi washes clothes for a living, and a dhobi list is the note that goes with them.",
    link: "Want yours cleaned?",
    href: "https://headscratch.in/#contact",
  },

  sample: `Customer name,Mobile,E-mail,City,Last order,Spent
MEERA  CHAUHAN,07700 900118,Meera.Chauhan@Example.com,leicester,03/04/26,"£1,240.00"
priya nair,+44 (0)7700 900142,priya.nair@example.con,Leicester,14-Mar-2026,£85
Farida Sheikh,7700900155,farida@example.com ,LOUGHBOROUGH,2026-02-28,"£2,310.50"
M. Chauhan,447700900118,,Leicester,21/05/2026,£60
Tom O'connell,07700-900 163,tom.oconnell@example.com,Coventry,"April 9th, 2026",£45.00
,,,,,
GURPREET KAUR,07700 900171,gurpreet@@example.com,leicester,30/02/2026,£310
Anil Desai,07700 9001,anil.desai@example.com,Nottingham ,07.01.26,ask Ravi
Sunita Desai,07700 900186,sunita.desai@example.com,nottingham,19/11/2025,"£1,005"
Priya Nair,07700900142,priya.nair@example.com,Leicester,14/03/2026,£85
harpreet  singh,07700 900171,harpreet.s@example.com,Derby,2 Jan 26,£150.75
`,
};
