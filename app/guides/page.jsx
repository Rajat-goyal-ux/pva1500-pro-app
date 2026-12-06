import { articles } from './articles';

export const metadata = {
  title: 'Solar I–V Analysis Guides | PVA-1500 Pro',
  description: 'Practical walkthroughs for preparing solar inspection CSVs and interpreting I–V analysis results.',
};

export default function GuidesPage() {
  return (
    <>
      <h1 className="font-syne text-3xl font-bold">Solar I–V analysis guides</h1>
      <ul className="mt-6 space-y-4">
        <li className="rounded-lg border border-cyan-800 p-5">
          <a className="font-semibold text-cyan-200 underline" href="/guides/inspection-lab">Solar CSV practice lab</a>
          <p className="mt-2 text-slate-300">Download practice files with known results and reproduce a pass, fail and incomplete upload in the tool.</p>
        </li>
        {Object.entries(articles).map(([slug, article]) => (
          <li key={slug} className="rounded-lg border border-slate-700 p-5">
            <a className="font-semibold text-cyan-200 underline" href={`/guides/${slug}`}>{article.title}</a>
            <p className="mt-2 text-slate-300">{article.description}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
