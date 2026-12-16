import { Wash } from "@/components/Wash";
import { site } from "@/data/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: site.name,
  url: site.url,
  description: site.description,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Any",
  offers: { "@type": "Offer", price: 0, priceCurrency: "GBP" },
  creator: { "@type": "Organization", name: "HeadScratch", url: "https://headscratch.vercel.app" },
};

export default function Home() {
  const { hero, how } = site;
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="bg-tang">
        <div className="mx-auto max-w-6xl px-4 pt-5 pb-9 sm:px-8 sm:pt-7 sm:pb-12">
          <p className="text-xl font-extrabold">{site.name}</p>
          <h1 className="mt-5 font-tall text-[4.1rem] leading-[0.88] font-black text-balance sm:text-8xl lg:text-9xl">{hero.heading}</h1>
          <p className="mt-5 max-w-[56ch] text-xl leading-normal text-pretty">{hero.text}</p>
          <p className="mt-1 max-w-[56ch] text-xl leading-normal font-bold text-pretty">{hero.privacy}</p>
        </div>
      </div>
      <Wash />
      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-8 sm:py-20">
          <h2 className="font-tall text-6xl leading-[0.9] font-black text-balance sm:text-7xl">{how.heading}</h2>
          <dl className="mt-8 grid gap-x-16 gap-y-8 md:grid-cols-2">
            {how.points.map((p) => (
              <div key={p.title}>
                <dt className="text-2xl font-extrabold">{p.title}</dt>
                <dd className="mt-1 max-w-[54ch] text-pretty">{p.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </main>
  );
}
