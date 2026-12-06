import { notFound } from 'next/navigation';
import { articles } from '../articles';
import { GuideAd } from '../GuideAd';

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(articles).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const article = articles[slug];
  if (!Object.hasOwn(articles, slug)) notFound();
  return { title: `${article.title} | PVA-1500 Pro`, description: article.description };
}

export default async function GuidePage({ params }) {
  const { slug } = await params;
  if (!Object.hasOwn(articles, slug)) notFound();
  const article = articles[slug];

  return (
    <>
      <article className="space-y-7 leading-relaxed text-slate-300">
        <header className="space-y-3">
          <h1 className="font-syne text-3xl font-bold text-white sm:text-4xl">{article.title}</h1>
          <p>{article.description}</p>
        </header>
        {article.sections.map(({ heading, paragraphs, example }, index) => (
          <section key={heading} className="space-y-3">
            <h2 className="text-xl font-semibold text-white">{heading}</h2>
            {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            {example && <pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 text-sm text-cyan-200">{example}</pre>}
            {index === 1 && <GuideAd slot={process.env.ADSENSE_GUIDE_SLOT} />}
          </section>
        ))}
      </article>
      <nav aria-label="Related guides" className="mt-9 flex flex-wrap gap-5 border-t border-slate-700 pt-5 text-sm text-cyan-200">
        {Object.entries(articles).filter(([key]) => key !== slug).map(([key, next]) => (
          <a key={key} href={`/guides/${key}`} className="underline">{next.title}</a>
        ))}
        <a href="/" className="underline">Open the analysis tool</a>
      </nav>
    </>
  );
}
