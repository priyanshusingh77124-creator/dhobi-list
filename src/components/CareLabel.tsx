import type { ReactNode } from "react";
import { site } from "@/data/site";
import type { Country, Fix, Settings } from "@/lib/clean";

const letter = { fill: "currentColor", stroke: "none", fontWeight: 800, textAnchor: "middle" } as const;

/** Real care-label shapes: washtub, iron, tumble dryer, bleach, drip dry, dry clean, dry flat */
const symbols: Record<Fix, ReactNode> = {
  spaces: <path d="M4 12l5 24h30l5-24M6 20c5-4 8-4 12 0s8 4 12 0 8-4 12 0" />,
  names: (
    <>
      <path d="M4 36h40l-5-20c-1-3-3-4-6-4H17M4 36c1-9 7-14 16-14h20" />
      <text x="26" y="34" fontSize="11" {...letter}>
        Aa
      </text>
    </>
  ),
  phones: (
    <>
      <rect x="6" y="6" width="36" height="36" />
      <circle cx="24" cy="24" r="14" />
      <text x="24" y="30" fontSize="17" {...letter}>
        #
      </text>
    </>
  ),
  emails: (
    <>
      <path d="M24 5l20 36H4z" />
      <text x="24" y="36" fontSize="17" {...letter}>
        @
      </text>
    </>
  ),
  dates: <path d="M6 8h36v34H6zM6 17h36M15 17v25M24 17v25M33 17v25" />,
  amounts: (
    <>
      <circle cx="24" cy="24" r="18" />
      <text x="24" y="32" fontSize="22" {...letter}>
        £
      </text>
    </>
  ),
  doubles: <path d="M6 6h25v25H6zM17 31v11h25V17H31" />,
  empty: <path d="M6 6h36v36H6zM14 24h20" />,
};

type Props = { settings: Settings; onToggle: (fix: Fix) => void; onCountry: (country: Country) => void };

export function CareLabel({ settings, onToggle, onCountry }: Props) {
  const { label } = site;
  return (
    <section aria-labelledby="label-heading" className="care-label px-3 pt-3 pb-5 sm:px-4">
      <h2 id="label-heading" className="text-center text-xl font-extrabold">
        {label.heading}
      </h2>
      <p className="text-center text-base">{label.text}</p>
      <ul className="mt-2 grid grid-cols-4 gap-1 lg:grid-cols-2">
        {label.fixes.map(({ id, name }) => (
          <li key={id}>
            <button type="button" aria-pressed={settings.on[id]} onClick={() => onToggle(id)} className="symbol">
              <svg viewBox="0 0 48 48" width="52" height="52" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
                {symbols[id]}
                <path className="cross" d="M3 3l42 42" stroke="var(--color-tang-deep)" strokeWidth="4.5" />
                <path className="cross" d="M45 3L3 45" stroke="var(--color-tang-deep)" strokeWidth="4.5" />
              </svg>
              {name}
            </button>
          </li>
        ))}
      </ul>
      <label className="mt-3 block border-t border-line px-1 pt-3 text-base leading-snug">
        {label.country}
        <select value={settings.country} onChange={(e) => onCountry(e.target.value as Country)} className="field mt-1 block w-full text-lg">
          {(Object.keys(label.countries) as Country[]).map((c) => (
            <option key={c} value={c}>
              {label.countries[c]}
            </option>
          ))}
        </select>
      </label>
      <p className="mt-4 text-center text-base text-faded">{label.small}</p>
    </section>
  );
}
