export function AnalysisGuide() {
  return (
    <section aria-labelledby="analysis-guide" className="glass-card-transparent w-full p-5 sm:p-6 text-left space-y-4">
      <div className="space-y-2">
        <h2 id="analysis-guide" className="text-xl font-bold font-syne text-white">
          Solar I–V curve analysis guide
        </h2>
        <p className="text-sm leading-relaxed text-slate-300">
          Compare field measurements from a PVA-1500 CSV with expected short-circuit current (Isc)
          and open-circuit voltage (Voc) for the recorded irradiance and module temperature.
        </p>
      </div>
      <div className="grid gap-5 md:grid-cols-2 text-sm leading-relaxed text-slate-300">
        <div className="space-y-2">
          <h3 className="font-semibold text-white">Prepare your CSV and module specifications</h3>
          <p>
            Use one file per module and include irradiance in W/m², module temperature in °C,
            Isc in amps and Voc in volts. A supported key/value CSV looks like this:
          </p>
          <pre className="overflow-x-auto rounded-lg bg-slate-950/80 px-3 py-2 text-xs text-cyan-200">
            {'Irradiance,985\nModule Temperature,42.5\nIsc,13.12\nVoc,46.50\nPmax,460'}
          </pre>
          <p>
            Enter the STC values and temperature coefficients from the tested module’s datasheet.
            Check parsed values against the source file before relying on the result. Files with
            missing required inputs need to be corrected before the tool can compare them.
          </p>
        </div>
        <div className="space-y-2">
          <h3 className="font-semibold text-white">Try the six-module example</h3>
          <p>
            Select <strong>Load Sample Data</strong> to use the example specifications and find
            module 1. The tool expects about 13.47 A and 47.45 V. The example readings of 13.12 A
            and 46.50 V are 2.59% and 2.00% below those expected values. Both are within the
            default ±10% tolerance, so the row passes.
          </p>
          <p>
            Lowering the tolerance to 2% changes the result for module 1. The table evaluates
            both endpoints, so a single deviation outside the selected tolerance changes
            the row to FAIL. The chart models the curve from these endpoints. Use the
            original instrument trace when you need to inspect its measured shape.
          </p>
          <p>
            After checking the inputs and results, download the inspection summary as PDF
            or export the comparison table as XLSX.
          </p>
        </div>
      </div>
    </section>
  );
}
