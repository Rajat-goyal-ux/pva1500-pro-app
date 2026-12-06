import { GuideAd } from '../GuideAd';

export const metadata = {
  title: 'Solar CSV Practice Lab | PVA-1500 Pro',
  description: 'Download three synthetic inspection CSVs and reproduce a passing result, a voltage deviation and a missing-input error.',
};

const examples = [
  { label: 'Reference measurement', file: 'pva-training-reference.csv', voc: '46.50 V', deviation: '−2.00%', result: 'Pass' },
  { label: 'Low measured Voc', file: 'pva-training-low-voc.csv', voc: '42.00 V', deviation: '−11.48%', result: 'Fail' },
  { label: 'Missing module temperature', file: 'pva-training-missing-temperature.csv', voc: '46.50 V', deviation: 'Unavailable', result: 'File rejected' },
];

export default function InspectionLab() {
  return (
    <article className="space-y-8 leading-relaxed text-slate-300">
      <header className="space-y-3">
        <h1 className="font-syne text-3xl font-bold text-white sm:text-4xl">Solar CSV practice lab</h1>
        <p>Use these three synthetic files to reproduce a pass, investigate an out-of-tolerance voltage and see how the tool handles an incomplete export.</p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-white">Reproduce the comparison</h2>
        <p>Open the <a href="/" className="text-cyan-200 underline">analysis tool</a> and select the PERC preset. The example uses 13.56 A Isc, 49.80 V Voc, coefficients of +0.048%/°C and −0.270%/°C, a 25°C reference and 10% tolerance. Upload the reference and low-Voc files together. Upload the incomplete file separately.</p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="pb-2 text-left">Expected results at 10% tolerance</caption>
            <thead className="border-b border-slate-600 text-white">
              <tr>
                <th scope="col" className="p-2">CSV download</th>
                <th scope="col" className="p-2">Measured Voc</th>
                <th scope="col" className="p-2">Voc deviation</th>
                <th scope="col" className="p-2">Result</th>
              </tr>
            </thead>
            <tbody>
              {examples.map(({ label, file, voc, deviation, result }) => (
                <tr key={file} className="border-b border-slate-800">
                  <th scope="row" className="p-2 font-medium"><a className="text-cyan-200 underline" href={`/samples/${file}`} download>{label}</a></th>
                  <td className="p-2 whitespace-nowrap">{voc}</td>
                  <td className="p-2">{deviation}</td>
                  <td className="p-2">{result}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-white">Trace the failed row to its input</h2>
        <p>Both complete files use 985 W/m², 42.5°C and 13.12 A. They have the same expected Isc, 13.47 A, and expected Voc, 47.45 V. The tool estimates that expected Voc as 49.80 × [1 − 0.00270 × (42.5 − 25)].</p>
        <p>The second file changes the measured Voc from 46.50 V to 42.00 V. Relative to 47.45 V, that moves the voltage deviation from about −2% to −11.48%. The Isc deviation stays near −2.59%. This isolates the reason the row fails at 10%: the measured voltage is outside the selected tolerance.</p>
      </section>

      <GuideAd slot={process.env.ADSENSE_GUIDE_SLOT} />

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-white">Recover from a rejected upload</h2>
        <p>Open the third CSV to find the missing module-temperature line. For real inspections, restore the value from the original instrument record and upload again. Keep ambient air temperature separate. If the recorded module temperature is unavailable, leave the comparison out of the inspection report and document the missing input.</p>
        <p>Export the two complete examples to XLSX to check the input values against the deviation columns. The report identifies that the batch includes synthetic training data.</p>
        <a href="/guides/prepare-pva-csv" className="text-cyan-200 underline">See the required CSV fields and units</a>
      </section>
    </article>
  );
}
