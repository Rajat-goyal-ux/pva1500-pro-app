export const articles = {
  'prepare-pva-csv': {
    title: 'Prepare a PVA-1500 CSV for analysis',
    description: 'Check the measurement fields, units and module specifications before comparing a field test with expected values.',
    sections: [
      {
        heading: 'Start with one record per measurement',
        paragraphs: [
          'Keep the original export and work on a copy. In the app, use one file per module or measured string. Give each file a name that matches your inspection notes. The comparison uses the first recognised value for each measurement field, so split combined exports before uploading them.',
          'For a simple key/value file, put the field name first and its numeric value second. Here is an example you can save as module-01.csv and upload with the factory example specifications.',
        ],
        example: 'Irradiance,985\nModule Temperature,42.5\nIsc,13.12\nVoc,46.50\nPmax,460',
      },
      {
        heading: 'Check units before accepting the results',
        paragraphs: [
          'Use W/m² for irradiance, °C for module temperature, amps for Isc, volts for Voc and watts for Pmax. For example, convert an irradiance reading of 0.985 kW/m² to 985 W/m² before importing it. Use a decimal point in numeric fields. With comma-separated fields, 42,5 can be split into two values, causing the parser to use 42.',
          'In the result table, compare the displayed irradiance, temperature, Isc and Voc with the original export. The tool rejects files missing irradiance, module temperature or the required endpoints. A two-column voltage and current trace can supply Isc at 0 V and Voc at 0 A. If the file does not contain those endpoints, include the instrument’s summary values.',
        ],
      },
      {
        heading: 'Match specifications to what you measured',
        paragraphs: [
          'Enter the nameplate Isc and Voc and the datasheet temperature coefficients in percent per degree Celsius. Preserve the coefficient signs. The module presets are examples. For a string-level file, use reference specifications appropriate to the tested string and its wiring.',
          'When a batch contains different module types, analyse each group with its own reference specifications. One set of specifications applies to the entire batch. Record the module model, selected tolerance and measurement conditions with every report so a second reviewer can reproduce the comparison.',
        ],
      },
    ],
  },
  'read-iv-results': {
    title: 'Read Isc and Voc deviations in a solar inspection report',
    description: 'Work through a sample module, see what changes its PASS or FAIL status, and decide what to check in the source data.',
    sections: [
      {
        heading: 'Read the expected and measured values together',
        paragraphs: [
          'Open the analysis tool and choose Load Sample Data to restore the example specifications. Module 1 has a recorded irradiance of 985 W/m² and a module temperature of 42.5 °C. The tool estimates the expected field values using these conditions and the reference specifications you entered.',
          'The measured Isc of 13.12 A compares with an expected 13.47 A, giving a deviation of −2.59%. The measured Voc of 46.50 V compares with an expected 47.45 V, giving −2.00% after rounding. The app divides measured minus expected by expected and multiplies by 100. A minus sign means the measured value was lower.',
        ],
      },
      {
        heading: 'Change the tolerance and check what moves',
        paragraphs: [
          'At the starting ±10% tolerance, both deviations for module 1 are within range. Change the tolerance to ±2% and the row fails because the Isc deviation exceeds that limit. The comparison uses the underlying values before display rounding, so a displayed percentage on the boundary may need a closer look.',
          'Module 6 in the same example shows a much larger Voc deviation than module 1. Compare the original readings and expected values for both modules. Check the file-to-module mapping, the entered Voc and temperature coefficient, and the temperature recorded for the test before deciding whether to repeat the measurement.',
        ],
      },
      {
        heading: 'Use the original curve to investigate its shape',
        paragraphs: [
          'The app draws a modelled I–V and P–V shape from the endpoint values. Open the original instrument trace to investigate a step, shoulder or other detail. Keep the trace and the inspection conditions with the exported comparison so reviewers can follow up on an unexpected result.',
          'Export the PDF for a readable snapshot and the XLSX file for comparing individual rows. The PASS or FAIL column records the selected tolerance decision for Isc and Voc. A full inspection can require additional checks and acceptance criteria defined by your project.',
        ],
      },
    ],
  },
};
