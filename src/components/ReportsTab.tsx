import { useState } from 'react';
import { Award, Download } from 'lucide-react';
import type {
  AppState,
  CalculatedMetrics,
  ReportPeriod,
  ViewMode,
} from '../types/finance';
import {
  buildReportPeriodDataset,
  exportTransactionsCsv,
  formatCompactRp,
  formatRp,
} from '../utils/calculations';

interface ReportsTabProps {
  state: AppState;
  metrics: CalculatedMetrics;
  viewMode: ViewMode;
  onShowToast: (msg: string) => void;
}

const PERIOD_OPTIONS: { id: ReportPeriod; label: string }[] = [
  { id: '7hari', label: '7 Hari' },
  { id: 'bulanini', label: 'Bulan Ini' },
  { id: '6bulan', label: '6 Bulan' },
  { id: '1tahun', label: '1 Tahun' },
];

export function ReportsTab({
  state,
  metrics,
  viewMode,
  onShowToast,
}: ReportsTabProps) {
  const [period, setPeriod] = useState<ReportPeriod>('bulanini');
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);
  const [hoveredDonutIndex, setHoveredDonutIndex] = useState<number | null>(null);

  const isMobileShell = viewMode === 'mobile';
  const periodData = buildReportPeriodDataset(period, state, metrics);

  const is12Months = periodData.barItems.length > 7;
  const maxBarVal = Math.max(
    1_000_000,
    ...periodData.barItems.map((b) => Math.max(b.inc, b.exp))
  );

  let accumulatedPercent = 0;
  const donutSegments = periodData.donutItems.map((item) => {
    const strokeDasharray = `${item.pct} ${Math.max(0, 100 - item.pct)}`;
    const strokeDashoffset = 100 - accumulatedPercent + 25;
    accumulatedPercent += item.pct;
    return { ...item, strokeDasharray, strokeDashoffset };
  });

  const hoveredBar =
    hoveredBarIndex !== null ? periodData.barItems[hoveredBarIndex] : null;

  const handleDownloadCsv = () => {
    exportTransactionsCsv(state, period, metrics);
    onShowToast(`Laporan periode ${period} berhasil diunduh (CSV).`);
  };

  return (
    <div className="space-y-4 max-w-full overflow-hidden">
      <div className="flex justify-between items-center gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Analisis Keuangan
          </span>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
            Laporan
          </h2>
        </div>
        <button
          type="button"
          onClick={handleDownloadCsv}
          className="px-3 py-2 bg-white hover:bg-brand-50 text-slate-700 hover:text-brand-700 rounded-xl text-xs font-semibold border border-slate-200 flex items-center gap-1.5 transition shrink-0 min-h-[40px]"
        >
          <Download className="w-3.5 h-3.5" /> Unduh CSV
        </button>
      </div>

      {/* Period Selector */}
      <div className="grid grid-cols-4 gap-1 bg-slate-100 p-1 rounded-xl w-full max-w-lg">
        {PERIOD_OPTIONS.map((opt) => {
          const active = period === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setPeriod(opt.id);
                setHoveredBarIndex(null);
              }}
              className={`py-2 text-xs font-semibold rounded-lg text-center truncate transition ${
                active
                  ? 'bg-white text-brand-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Dynamic Key Metrics Cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3 w-full">
        <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 overflow-hidden">
          <span className="text-[10px] sm:text-xs text-slate-500 font-semibold block truncate">
            Arus Kas Bersih
          </span>
          <span className="text-xs sm:text-base font-extrabold text-slate-900 block mt-1 tabular-nums truncate">
            {formatRp(periodData.netCashflow)}
          </span>
          <span className="text-[10px] sm:text-[11px] text-emerald-700 font-semibold truncate block mt-0.5">
            {periodData.netGrowth}
          </span>
        </div>

        <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 overflow-hidden">
          <span className="text-[10px] sm:text-xs text-slate-500 font-semibold block truncate">
            Rata-rata Harian
          </span>
          <span className="text-xs sm:text-base font-extrabold text-slate-900 block mt-1 tabular-nums truncate">
            {formatRp(periodData.avgDaily)}
          </span>
          <span className="text-[10px] sm:text-[11px] text-emerald-700 font-semibold truncate block mt-0.5">
            {periodData.avgGrowth}
          </span>
        </div>

        <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 overflow-hidden">
          <span className="text-[10px] sm:text-xs text-slate-500 font-semibold block truncate">
            Proyeksi Saldo
          </span>
          <span className="text-xs sm:text-base font-extrabold text-brand-700 block mt-1 tabular-nums truncate">
            {formatRp(periodData.projectedSaldo)}
          </span>
          <span className="text-[10px] sm:text-[11px] text-slate-500 font-medium truncate block mt-0.5">
            {periodData.projectionSub}
          </span>
        </div>
      </div>

      {/* Charts Grid */}
      <div
        className={
          isMobileShell
            ? 'space-y-4'
            : 'grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch'
        }
      >
        {/* Dynamic Bar Chart */}
        <div
          className={`bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-3 w-full overflow-hidden flex flex-col justify-between ${
            isMobileShell ? '' : 'lg:col-span-7'
          }`}
        >
          <div className="flex justify-between items-start gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {periodData.barTitle}
              </h3>
              <span className="text-xs text-slate-500 block">
                {periodData.barSubtitle}
              </span>
            </div>
            {hoveredBar ? (
              <div className="text-right text-[11px] bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 tabular-nums shrink-0">
                <span className="font-bold text-slate-800">{hoveredBar.label}:</span>{' '}
                <span className="text-brand-700 font-semibold">
                  +{formatCompactRp(hoveredBar.inc)}
                </span>{' '}
                /
                <span className="text-rose-600 font-semibold ml-1">
                  -{formatCompactRp(hoveredBar.exp)}
                </span>
              </div>
            ) : is12Months ? (
              <span className="text-[10px] font-bold text-brand-700 bg-brand-50 border border-brand-200 px-2.5 py-1 rounded-lg shrink-0">
                Geser 12 Bln &rarr;
              </span>
            ) : null}
          </div>

          <div className="w-full overflow-x-auto pb-2 hide-scrollbar">
            <div
              className={`h-48 flex items-end justify-between gap-2 px-1 pt-6 ${
                is12Months ? 'min-w-[540px]' : 'min-w-full'
              }`}
            >
              {periodData.barItems.map((bar, idx) => {
                const incHeight = Math.round((bar.inc / maxBarVal) * 100);
                const expHeight = Math.round((bar.exp / maxBarVal) * 100);
                return (
                  <div
                    key={bar.label}
                    onMouseEnter={() => setHoveredBarIndex(idx)}
                    onMouseLeave={() => setHoveredBarIndex(null)}
                    className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end relative cursor-pointer"
                  >
                    {bar.note && (
                      <span className="absolute -top-5 text-[9px] font-bold bg-amber-50 text-amber-800 border border-amber-200 px-1.5 py-0.5 rounded truncate max-w-[68px]">
                        {bar.note}
                      </span>
                    )}
                    <div className="w-full flex items-end justify-center gap-1 h-32">
                      <div
                        className="w-2.5 sm:w-3.5 bg-brand-600 rounded-t-sm transition-all duration-300 hover:brightness-110"
                        style={{ height: `${Math.max(bar.inc > 0 ? 4 : 0, incHeight)}%` }}
                        title={`${bar.label} Pemasukan: ${formatRp(bar.inc)}`}
                      />
                      <div
                        className="w-2.5 sm:w-3.5 bg-rose-400 rounded-t-sm transition-all duration-300 hover:brightness-110"
                        style={{ height: `${Math.max(bar.exp > 0 ? 4 : 0, expHeight)}%` }}
                        title={`${bar.label} Pengeluaran: ${formatRp(bar.exp)}`}
                      />
                    </div>
                    <span className="text-[10px] font-bold text-slate-500">
                      {bar.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-center items-center gap-6 text-xs text-slate-600 border-t border-slate-100 pt-2.5">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-brand-600 inline-block" />
              Pemasukan
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-rose-400 inline-block" />
              Pengeluaran
            </span>
          </div>
        </div>

        {/* Donut Chart: Komposisi Pengeluaran */}
        <div
          className={`bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-3 w-full overflow-hidden flex flex-col justify-between ${
            isMobileShell ? '' : 'lg:col-span-5'
          }`}
        >
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Komposisi Pengeluaran
            </h3>
            <p className="text-xs text-slate-500">{periodData.donutSubtitle}</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-2">
            <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
              <svg
                className="w-full h-full transform -rotate-90"
                viewBox="0 0 36 36"
                role="img"
                aria-label="Diagram donat komposisi pengeluaran"
              >
                <circle
                  cx="18"
                  cy="18"
                  r="15.915"
                  fill="transparent"
                  stroke="#f1f5f9"
                  strokeWidth="4"
                />
                {donutSegments.map((seg, idx) => (
                  <circle
                    key={seg.cat}
                    cx="18"
                    cy="18"
                    r="15.915"
                    fill="transparent"
                    stroke={seg.color}
                    strokeWidth={hoveredDonutIndex === idx ? '4.8' : '4'}
                    strokeDasharray={seg.strokeDasharray}
                    strokeDashoffset={seg.strokeDashoffset}
                    className="transition-all duration-200 cursor-pointer"
                    onMouseEnter={() => setHoveredDonutIndex(idx)}
                    onMouseLeave={() => setHoveredDonutIndex(null)}
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-3">
                <span className="text-[10px] text-slate-400 font-semibold uppercase">
                  Total
                </span>
                <span className="text-xs font-extrabold text-slate-900 tabular-nums truncate max-w-full">
                  {periodData.donutTotal}
                </span>
              </div>
            </div>

            <div className="flex-1 space-y-2.5 text-xs w-full min-w-0">
              {donutSegments.map((item, idx) => (
                <div
                  key={item.cat}
                  onMouseEnter={() => setHoveredDonutIndex(idx)}
                  onMouseLeave={() => setHoveredDonutIndex(null)}
                  className={`flex items-center justify-between min-w-0 rounded-lg px-1.5 py-0.5 transition ${
                    hoveredDonutIndex === idx ? 'bg-slate-50' : ''
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1 pr-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-slate-700 font-medium truncate">
                      {item.cat}
                    </span>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <span className="font-bold text-slate-900">
                      {formatRp(item.amount)}
                    </span>
                    <span className="text-slate-500 text-[10px] ml-1.5">
                      {item.pct}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Achievement Card */}
      <div className="bg-emerald-50 rounded-2xl p-4 sm:p-5 border border-emerald-200/80 flex items-start gap-3.5 w-full">
        <div className="p-2.5 bg-emerald-600 text-white rounded-xl shrink-0">
          <Award className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <span className="text-[11px] font-extrabold uppercase text-emerald-800 tracking-wider">
            Pencapaian Terbaik Periode Ini
          </span>
          <h4 className="text-sm font-bold text-slate-900 mt-0.5">
            {periodData.achieveTitle}
          </h4>
          <p className="text-xs text-slate-700 mt-1 leading-relaxed">
            {periodData.achieveDesc}
          </p>
        </div>
      </div>
    </div>
  );
}
