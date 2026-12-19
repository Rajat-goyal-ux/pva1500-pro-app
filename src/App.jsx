'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useAuth } from './context/AuthContext';
import { AnalysisGuide } from './components/AnalysisGuide';
import { Header } from './components/Header';
import { StatsOverview } from './components/StatsOverview';
import { IVCurveChart } from './components/IVCurveChart';
import { UpgradeModal } from './components/UpgradeModal';
import { FeedbackModal } from './components/FeedbackModal';
import { LegalModals } from './components/LegalModals';
import { Footer } from './components/Footer';
import { ActiveTheoryBackground } from './components/ActiveTheoryBackground';
import { CursorFollower } from './components/CursorFollower';
import { parsePvaCsv, calculateStcMetrics } from './utils/ivAnalysisEngine';
import { exportPdfReport } from './utils/pdfExport';
import { exportExcelData } from './utils/excelExport';

import {
  UploadCloud,
  FileSpreadsheet,
  RefreshCw,
  Play,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Sliders,
  FolderOpen,
  Crown,
  Search,
  Zap,
  Download
} from 'lucide-react';

const INITIAL_STC_SPECS = {
  isc_stc: 13.56,
  voc_stc: 49.80,
  alpha: 0.048,
  beta: -0.270,
  stc_temp: 25,
  tolerance: 10.0
};

const PREMIER_PANELS = [
  [525, 13.63, 49.43],
  [530, 13.70, 49.43],
  [535, 13.82, 49.51],
  [540, 13.94, 49.68],
  [545, 13.99, 49.76],
  [550, 14.06, 49.82],
  [555, 14.12, 49.88],
].map(([watts, isc_stc, voc_stc]) => ({
  watts, specs: { isc_stc, voc_stc, alpha: 0.045, beta: -0.30, stc_temp: 25 }
}));

const INITIAL_SAMPLE_MODULES = [
  { fileName: 'Mod_01_PVA1500.csv', irr: 985, temp: 42.5, isc_meas: 13.12, voc_meas: 46.50, pmax_meas: 460 },
  { fileName: 'Mod_02_PVA1500.csv', irr: 990, temp: 43.1, isc_meas: 13.18, voc_meas: 46.40, pmax_meas: 462 },
  { fileName: 'Mod_03_PVA1500.csv', irr: 978, temp: 42.0, isc_meas: 13.01, voc_meas: 46.70, pmax_meas: 456 },
  { fileName: 'Mod_04_PVA1500.csv', irr: 995, temp: 44.0, isc_meas: 13.25, voc_meas: 46.10, pmax_meas: 464 },
  { fileName: 'Mod_05_PVA1500.csv', irr: 960, temp: 41.5, isc_meas: 12.80, voc_meas: 46.90, pmax_meas: 450 },
  { fileName: 'Mod_06_PVA1500.csv', irr: 988, temp: 43.5, isc_meas: 13.15, voc_meas: 44.20, pmax_meas: 435 }
];

export function App() {
  const { user, isPro } = useAuth();
  const [darkMode, setDarkMode] = useState(true);

  // Modals state
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [activeLegalModal, setActiveLegalModal] = useState(null);

  // STC Configuration Specs
  const [stcSpecs, setStcSpecs] = useState(INITIAL_STC_SPECS);

  const selectedPanel = PREMIER_PANELS.find(panel =>
    Object.entries(panel.specs).every(([key, value]) => stcSpecs[key] === value)
  );

  // Report Information
  const [reportInfo, setReportInfo] = useState({
    projectName: 'Artemis Solar Park 01',
    stringName: 'String A-12',
    inspector: user ? user.displayName : 'Rajat Goyal',
    date: new Date().toISOString().split('T')[0]
  });

  // Uploaded Files & Processed Data
  const [rawModules, setRawModules] = useState([]);
  const uploadVersion = useRef(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isSample, setIsSample] = useState(false);
  const analysisData = useMemo(() => calculateStcMetrics(rawModules, stcSpecs), [rawModules, stcSpecs]);
  const resultInfo = { ...reportInfo, isSample };

  const [statusMsg, setStatusMsg] = useState({ text: 'Upload a CSV or load the sample data to start.', type: 'info' });
  const [tableSearch, setTableSearch] = useState('');

  useEffect(() => {
    if (user && !reportInfo.inspector) {
      setReportInfo(prev => ({ ...prev, inspector: user.displayName }));
    }
  }, [user]);

  // STC Presets
  const applyStcPreset = (type) => {
    if (type === 'perc') {
      setStcSpecs({ isc_stc: 13.56, voc_stc: 49.80, alpha: 0.048, beta: -0.270, stc_temp: 25, tolerance: 10.0 });
    } else if (type === 'topcon') {
      setStcSpecs({ isc_stc: 14.20, voc_stc: 52.40, alpha: 0.045, beta: -0.250, stc_temp: 25, tolerance: 8.0 });
    } else if (type === 'hjt') {
      setStcSpecs({ isc_stc: 15.10, voc_stc: 55.60, alpha: 0.035, beta: -0.230, stc_temp: 25, tolerance: 5.0 });
    }
  };

  // Handle File Upload
  const handleFileUpload = async (files) => {
    const fileList = Array.from(files);
    if (!fileList.length) return;

    const version = ++uploadVersion.current;
    setRawModules([]);
    setIsSample(false);
    setIsLoading(false);
    setTableSearch('');

    if (!isPro && fileList.length > 5) {
      setShowUpgradeModal(true);
      setStatusMsg({ text: 'The free tier supports up to 5 files per batch.', type: 'err' });
      return;
    }

    setIsLoading(true);
    setStatusMsg({ text: 'Reading measurement files…', type: 'info' });
    const reads = await Promise.allSettled(fileList.map(async file => parsePvaCsv(await file.text(), file.name)));
    if (version !== uploadVersion.current) return;

    setIsLoading(false);
    const rejected = fileList.filter((_, index) => reads[index].status !== 'fulfilled' || !reads[index].value);
    if (rejected.length) {
      const names = rejected.map(file => file.name).join(', ');
      setStatusMsg({
        text: `Could not analyse: ${names}. Check that each file is readable and has irradiance, module temperature, Isc and Voc, then re-upload the batch.`,
        type: 'err',
      });
      return;
    }

    const modules = reads.map(result => result.value);
    setIsSample(modules.some(module => module.isSample));
    setRawModules(modules);
    setStatusMsg({ text: `Loaded ${reads.length} measurement file(s). Check the module specifications and compare the results below.`, type: 'ok' });
  };

  const loadSampleData = () => {
    uploadVersion.current++;
    applyStcPreset('perc');
    setIsLoading(false);
    setIsSample(true);
    setTableSearch('');
    setRawModules(INITIAL_SAMPLE_MODULES);
    setStatusMsg({ text: 'Loaded 6 synthetic training modules with the example specifications.', type: 'ok' });
  };

  const runAnalysis = () => {
    if (!rawModules.length) {
      setStatusMsg({ text: 'Upload a CSV or load the sample data first.', type: 'info' });
      return;
    }
    if (analysisData.length) {
      setStatusMsg({ text: `Compared measured and expected values for ${analysisData.length} module(s).`, type: 'ok' });
    }
  };

  const handleReset = () => {
    uploadVersion.current++;
    setRawModules([]);
    setIsSample(false);
    setIsLoading(false);
    setTableSearch('');
    setStatusMsg({ text: 'Upload a CSV or select Load Sample Data.', type: 'info' });
  };

  const currentStatus = rawModules.length && !analysisData.length
    ? { text: 'Enter valid module specifications. Isc and Voc must give positive expected values, and tolerance must be zero or greater.', type: 'err' }
    : statusMsg;

  const filteredAnalysisData = analysisData.filter(m => {
    if (!tableSearch) return true;
    const q = tableSearch.toLowerCase();
    return (
      m.fileName.toLowerCase().includes(q) ||
      `m${m.idx}`.includes(q) ||
      (m.overall_pass ? 'pass' : 'fail').includes(q)
    );
  });

  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center relative overflow-hidden selection:bg-cyan-400 selection:text-slate-950 w-full">
      
      {/* 3D Particle Energy Canvas Background & Light Orb Follower */}
      <ActiveTheoryBackground />
      <CursorFollower />

      {/* Header */}
      <Header
        onOpenUpgrade={() => setShowUpgradeModal(true)}
        onOpenFeedback={() => setShowFeedbackModal(true)}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />

      {/* Sleek Compact Workspace Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-4 space-y-6 z-10 flex flex-col items-center justify-center text-center">

        <AnalysisGuide />

        {/* STEP 1: FILE UPLOAD DROPZONE */}
        <div className="glass-card-transparent max-w-xl w-full p-6 text-center relative group border border-cyan-500/35 mx-auto">
          <input
            type="file"
            accept=".csv,.txt,.dat,text/csv"
            multiple
            aria-label="Select PVA-1500 measurement files"
            onChange={(event) => {
              handleFileUpload(event.target.files);
              event.target.value = '';
            }}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />

          <div className="relative z-0 max-w-md mx-auto space-y-3 flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-400 via-violet-600 to-emerald-400 p-0.5 shadow-xl shadow-cyan-500/40 group-hover:scale-110 transition-transform duration-300 mx-auto">
              <div className="w-full h-full bg-[#020408] rounded-[14px] flex items-center justify-center text-cyan-400">
                <UploadCloud className="w-6 h-6 animate-bounce" />
              </div>
            </div>

            <div className="text-center">
              <h2 className="text-xl font-extrabold font-syne text-white tracking-tight text-center">
                Upload PVA-1500 CSV files
              </h2>
              <p className="text-xs text-slate-300 font-mono text-center">
                Choose inspection files from your device.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <span className="text-[11px] text-cyan-300 font-mono bg-cyan-500/10 px-3.5 py-1 rounded-full border border-cyan-500/30">
                ⚡ Auto CSV Engine Ready
              </span>
              {!isPro && (
                <span className="text-[11px] text-amber-300 font-mono bg-amber-500/10 px-3.5 py-1 rounded-full border border-amber-500/30 flex items-center gap-1.5">
                  <Crown className="w-3.5 h-3.5" /> Max 5 files (Free Tier)
                </span>
              )}
            </div>
          </div>
        </div>

        {/* STEP 2: STC SPECIFICATIONS & SITE DETAILS FORMS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full mx-auto">
          
          {/* Module STC Specs Card */}
          <div className="glass-card-transparent p-5 text-center space-y-4 flex flex-col items-center justify-center">
            <div className="flex flex-col items-center justify-center space-y-2 pb-2 border-b border-white/10 w-full text-center">
              <div className="flex items-center justify-center gap-2 text-cyan-400 font-syne font-bold text-xs uppercase tracking-wider text-center">
                <Sliders className="w-4 h-4" /> STC Specifications
              </div>
              
              <label htmlFor="premier-panel" className="text-xs font-mono">
                Premier Energies panel wattage
              </label>
              <select
                id="premier-panel"
                className="w-full rounded px-3 py-2 bg-white text-slate-900"
                value={selectedPanel?.watts ?? ''}
                onChange={event => {
                  const panel = PREMIER_PANELS.find(item => item.watts === Number(event.target.value));
                  if (panel) setStcSpecs(previous => ({ ...previous, ...panel.specs }));
                }}
              >
                <option value="" disabled>Select panel wattage</option>
                {PREMIER_PANELS.map(({ watts }) => (
                  <option key={watts} value={watts}>{watts} W · PE-{watts}HB</option>
                ))}
              </select>
              {/* Presets */}
              <div className="flex items-center justify-center gap-2 pt-0.5">
                <button onClick={() => applyStcPreset('perc')} className="btn-animated-glass py-1 px-3 text-[10px] font-mono">
                  PERC
                </button>
                <button onClick={() => applyStcPreset('topcon')} className="btn-animated-glass py-1 px-3 text-[10px] font-mono border-cyan-500/40 text-cyan-300">
                  TOPCon
                </button>
                <button onClick={() => applyStcPreset('hjt')} className="btn-animated-glass py-1 px-3 text-[10px] font-mono border-violet-500/40 text-violet-300">
                  HJT 650W
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center w-full">
              <div>
                <label className="block text-[11px] text-slate-400 font-mono mb-1 text-center">Isc STC (A)</label>
                <input
                  type="number"
                  step="0.01"
                  value={stcSpecs.isc_stc}
                  onChange={e => setStcSpecs({ ...stcSpecs, isc_stc: parseFloat(e.target.value) || 0 })}
                  className="input-centered py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 font-mono mb-1 text-center">Voc STC (V)</label>
                <input
                  type="number"
                  step="0.01"
                  value={stcSpecs.voc_stc}
                  onChange={e => setStcSpecs({ ...stcSpecs, voc_stc: parseFloat(e.target.value) || 0 })}
                  className="input-centered py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 font-mono mb-1 text-center">α Isc (%/°C)</label>
                <input
                  type="number"
                  step="0.001"
                  value={stcSpecs.alpha}
                  onChange={e => setStcSpecs({ ...stcSpecs, alpha: parseFloat(e.target.value) || 0 })}
                  className="input-centered py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 font-mono mb-1 text-center">β Voc (%/°C)</label>
                <input
                  type="number"
                  step="0.001"
                  value={stcSpecs.beta}
                  onChange={e => setStcSpecs({ ...stcSpecs, beta: parseFloat(e.target.value) || 0 })}
                  className="input-centered py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 font-mono mb-1 text-center">STC Temp (°C)</label>
                <input
                  type="number"
                  value={stcSpecs.stc_temp}
                  onChange={e => setStcSpecs({ ...stcSpecs, stc_temp: parseFloat(e.target.value) || 25 })}
                  className="input-centered py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 font-mono mb-1 text-center">Tolerance (±%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={stcSpecs.tolerance}
                  onChange={e => setStcSpecs({ ...stcSpecs, tolerance: parseFloat(e.target.value) || 10 })}
                  className="input-centered py-2 text-xs border-amber-500/40 text-amber-300"
                />
              </div>
            </div>
          </div>

          {/* Site Inspection Metadata Card */}
          <div className="glass-card-transparent p-5 text-center space-y-4 flex flex-col items-center justify-center">
            <div className="flex flex-col items-center justify-center space-y-1 pb-2 border-b border-white/10 w-full text-center">
              <div className="flex items-center justify-center gap-2 text-cyan-400 font-syne font-bold text-xs uppercase tracking-wider text-center">
                <FolderOpen className="w-4 h-4" /> Site Report Details
              </div>
              <span className="text-[11px] font-mono text-slate-400 text-center">PDF Report Headers</span>
            </div>

            <div className="space-y-3 text-center w-full">
              <div>
                <label className="block text-[11px] text-slate-400 font-mono mb-1 text-center">Project / Plant Name</label>
                <input
                  type="text"
                  value={reportInfo.projectName}
                  onChange={e => setReportInfo({ ...reportInfo, projectName: e.target.value })}
                  className="input-centered py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 font-mono mb-1 text-center">String ID</label>
                  <input
                    type="text"
                    value={reportInfo.stringName}
                    onChange={e => setReportInfo({ ...reportInfo, stringName: e.target.value })}
                    className="input-centered py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 font-mono mb-1 text-center">Inspection Date</label>
                  <input
                    type="date"
                    value={reportInfo.date}
                    onChange={e => setReportInfo({ ...reportInfo, date: e.target.value })}
                    className="input-centered py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 font-mono mb-1 text-center">Inspector name</label>
                <input
                  type="text"
                  value={reportInfo.inspector}
                  onChange={e => setReportInfo({ ...reportInfo, inspector: e.target.value })}
                  className="input-centered py-2 text-xs"
                />
              </div>
            </div>
          </div>

        </div>

        {/* STEP 3: RUN ANALYSIS BUTTON */}
        <div className="glass-card-transparent max-w-xl w-full p-4 flex flex-wrap items-center justify-center gap-4 text-center mx-auto border-2 border-cyan-400/40 shadow-xl shadow-cyan-500/20">
          <button
            onClick={runAnalysis}
            disabled={isLoading}
            className="btn-animated-cyber bg-gradient-to-r from-cyan-400 via-cyan-500 to-emerald-400 text-slate-950 font-extrabold text-xs py-3 px-8 shadow-cyan-500/50"
          >
            <Zap className="w-4 h-4 fill-current animate-bounce" />
            <span>Compare measurements</span>
          </button>

          <button onClick={loadSampleData} className="btn-animated-cyber btn-animated-emerald text-[11px] py-2 px-4">
            <Sparkles className="w-3.5 h-3.5 text-slate-950" />
            <span>Load Sample Data</span>
          </button>

          <button onClick={handleReset} className="btn-animated-glass text-slate-300 hover:text-white text-[11px] py-2 px-4">
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        {/* Status Notification Pill */}
        <div role="status" className={`text-[11px] font-mono px-5 py-2 rounded-xl border flex items-center gap-2 justify-center text-center mx-auto max-w-xl w-full ${
          currentStatus.type === 'err'
            ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
            : currentStatus.type === 'ok'
            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
            : 'bg-slate-900/80 text-slate-300 border-slate-700'
        }`}>
          {currentStatus.type === 'err' ? <AlertCircle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
          <span>{currentStatus.text}</span>
        </div>

        {/* STEP 4 & 5: RESULTS SECTION */}
        {analysisData.length > 0 && (
          <div className="w-full space-y-8 pt-2 text-center">

            {isSample && <p className="text-sm text-cyan-200">Includes synthetic training data</p>}
            {/* Metrics Overview Bento Cards */}
            <StatsOverview analysisData={analysisData} stcSpecs={stcSpecs} />

            {/* I-V & P-V Graph */}
            <IVCurveChart analysisData={analysisData} />

            {/* Results Table Card */}
            <div className="glass-card-transparent p-5 text-center flex flex-col items-center justify-center">
              <div className="flex flex-col items-center justify-center gap-4 mb-4 pb-3 border-b border-white/10 w-full text-center">
                <div className="text-center">
                  <h3 className="text-base font-bold font-syne text-white flex items-center justify-center gap-2 text-center">
                    Measured vs. expected Isc and Voc
                  </h3>
                  <p className="text-[11px] text-slate-400 font-mono mt-0.5 text-center">
                    Expected values are estimated at the recorded measurement conditions.
                  </p>
                </div>

                {/* Table Filter Search */}
                <div className="relative max-w-[220px] w-full mx-auto">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Filter modules..."
                    value={tableSearch}
                    onChange={e => setTableSearch(e.target.value)}
                    className="input-centered text-xs pl-9 py-2"
                  />
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto w-full">
                <table className="table-spacious-centered">
                  <thead>
                    <tr>
                      <th>Module / file</th>
                      <th>Irr (W/m²)</th>
                      <th>Temp (°C)</th>
                      <th>Isc Exp</th>
                      <th>Isc Meas</th>
                      <th>Isc Dev</th>
                      <th>Voc Exp</th>
                      <th>Voc Meas</th>
                      <th>Voc Dev</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAnalysisData.map((m) => (
                      <tr key={m.id}>
                        <td className="font-bold text-white">M{m.idx}<span className="block max-w-40 truncate text-slate-400" title={m.fileName}>{m.fileName}</span></td>
                        <td>{m.irr.toFixed(0)}</td>
                        <td>{m.temp.toFixed(1)}</td>
                        <td>{m.isc_exp.toFixed(2)}</td>
                        <td>{m.isc_meas.toFixed(2)}</td>
                        <td className={`font-bold ${m.isc_pass ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {m.isc_dev > 0 ? '+' : ''}{m.isc_dev.toFixed(2)}%
                        </td>
                        <td>{m.voc_exp.toFixed(2)}</td>
                        <td>{m.voc_meas.toFixed(2)}</td>
                        <td className={`font-bold ${m.voc_pass ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {m.voc_dev > 0 ? '+' : ''}{m.voc_dev.toFixed(2)}%
                        </td>
                        <td>
                          <span className={m.overall_pass ? 'badge-linear-pass' : 'badge-linear-fail'}>
                            {m.overall_pass ? 'PASS' : 'FAIL'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* STEP 6: REPORT GENERATE & DOWNLOAD BUTTONS */}
            <div className="glass-card-transparent max-w-2xl w-full p-5 flex flex-col sm:flex-row items-center justify-center gap-4 text-center mx-auto border-2 border-cyan-400/40 shadow-xl shadow-cyan-500/20">
              <div className="space-y-2 text-center w-full">
                <div className="text-base font-bold font-syne text-white">
                  Download inspection results
                </div>
                <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                  <button
                    onClick={() => exportPdfReport(resultInfo, stcSpecs, analysisData, isPro)}
                    className="btn-animated-cyber bg-gradient-to-r from-cyan-400 via-cyan-500 to-emerald-400 text-slate-950 font-extrabold text-xs py-3 px-6 shadow-cyan-500/50"
                  >
                    <Download className="w-4 h-4 fill-current" />
                    <span>Download PDF report</span>
                  </button>

                  <button
                    onClick={() => exportExcelData(resultInfo, stcSpecs, analysisData)}
                    className="btn-animated-glass py-3 px-6 text-xs text-emerald-400 border-emerald-500/40 hover:bg-emerald-500/10 font-bold"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    <span>Export XLSX Sheet</span>
                  </button>
                </div>
              </div>
            </div>

          </div>
        )}

      </main>

      {/* Footer */}
      <Footer onOpenLegal={(modalType) => setActiveLegalModal(modalType)} />

      {/* Modals */}
      <UpgradeModal isOpen={showUpgradeModal} onClose={() => setShowUpgradeModal(false)} />
      <FeedbackModal isOpen={showFeedbackModal} onClose={() => setShowFeedbackModal(false)} />
      <LegalModals activeModal={activeLegalModal} onClose={() => setActiveLegalModal(null)} />
    </div>
  );
}
