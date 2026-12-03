import { useState } from 'react';
import {
  Info,
  PiggyBank,
  RefreshCw,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import type {
  AiScoreBreakdown,
  AppState,
  CalculatedMetrics,
  ViewMode,
} from '../types/finance';
import { formatCompactRp, formatRp } from '../utils/calculations';

interface AiAdvisorTabProps {
  state: AppState;
  metrics: CalculatedMetrics;
  aiScore: AiScoreBreakdown;
  viewMode: ViewMode;
  onAllocateSurplus: () => void;
  onRecalculate: () => void;
}

export function AiAdvisorTab({
  state,
  metrics,
  aiScore,
  viewMode,
  onAllocateSurplus,
  onRecalculate,
}: AiAdvisorTabProps) {
  const [feedback, setFeedback] = useState<Record<string, 'up' | 'down'>>({});
  const [lastUpdatedLabel, setLastUpdatedLabel] = useState('Diperbarui 5 menit lalu');
  const isMobileShell = viewMode === 'mobile';

  const recurringTotal = state.subscriptions
    .filter((s) => s.active)
    .reduce((acc, s) => acc + s.amount, 0);

  const projectedSaldo =
    metrics.currentSaldo + Math.round(metrics.netCashflow * 0.45);
  const isPositiveFlow = projectedSaldo >= metrics.currentSaldo;
  const strokeColor = isPositiveFlow ? '#34D399' : '#FB7185';
  const svgCurvePath = isPositiveFlow
    ? 'M 10 55 Q 80 42, 150 48 T 290 18'
    : 'M 10 22 Q 80 34, 150 44 T 290 60';
  const endY = isPositiveFlow ? 18 : 60;

  const handleRecalculateClick = () => {
    onRecalculate();
    setLastUpdatedLabel('Diperbarui baru saja');
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center gap-3">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-teal-700">
            ASISTEN PINTAR
          </span>
          <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
            AI Advisor
            <span className="text-xs font-bold text-emerald-700">· Analisis Aktif</span>
          </h2>
        </div>
        <button
          type="button"
          onClick={handleRecalculateClick}
          className="px-3.5 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 shadow-sm transition flex items-center gap-1.5 shrink-0 min-h-[42px]"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Analisis Ulang
        </button>
      </div>

      {/* Top Row: Financial Health Score & Runway Projection */}
      <div
        className={
          isMobileShell
            ? 'space-y-4'
            : 'grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch'
        }
      >
        {/* Financial Health Score Card */}
        <div
          className={`bg-gradient-to-br from-slate-900 via-slate-950 to-teal-950 rounded-3xl p-5 sm:p-6 text-white shadow-lg relative overflow-hidden ai-glow-border flex flex-col justify-between ${
            isMobileShell ? '' : 'lg:col-span-6'
          }`}
        >
          <div className="flex justify-between items-start gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                Skor Kesehatan Finansial
              </span>
              <div className="flex items-baseline gap-1 mt-1 tabular-nums">
                <span className="text-4xl font-black text-white">
                  {aiScore.finalScore}
                </span>
                <span className="text-sm text-slate-400 font-bold">/100</span>
              </div>
              <div className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-300">
                <ShieldCheck className="w-4 h-4 text-emerald-300" />
                <span>{aiScore.label}</span>
              </div>
            </div>

            <div className="text-right space-y-1.5 bg-slate-900/80 p-3 rounded-2xl border border-slate-800 tabular-nums">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">
                Bobot Evaluasi
              </span>
              <div className="text-[11px] text-slate-300">
                Rasio Tabungan:{' '}
                <strong className="text-emerald-300">{aiScore.ratioScore}/30</strong>
              </div>
              <div className="text-[11px] text-slate-300">
                Disiplin Anggaran:{' '}
                <strong className="text-emerald-300">{aiScore.budgetScore}/30</strong>
              </div>
              <div className="text-[11px] text-slate-300">
                Ketahanan Saldo:{' '}
                <strong className="text-emerald-300">{aiScore.runwayScore}/25</strong>
              </div>
              <div className="text-[11px] text-slate-300">
                Beban Langganan:{' '}
                <strong className="text-amber-300">{aiScore.subScore}/15</strong>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-300 flex items-center justify-between gap-2">
            <span>
              Kondisi keuanganmu terlihat{' '}
              {aiScore.finalScore >= 70 ? 'sehat' : 'perlu penyesuaian'},{' '}
              {state.profile.name}!
            </span>
            <span className="text-emerald-300 font-medium shrink-0">
              {lastUpdatedLabel}
            </span>
          </div>
        </div>

        {/* Predictive Cash Flow & Runway */}
        <div
          className={`bg-slate-900 rounded-3xl p-5 sm:p-6 shadow-lg border border-slate-800 text-white space-y-3 flex flex-col justify-between ${
            isMobileShell ? '' : 'lg:col-span-6'
          }`}
        >
          <div className="flex justify-between items-start gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase text-emerald-300 tracking-wider block">
                PROYEKSI SALDO (30 HARI)
              </span>
              <h3 className="text-base font-bold text-white mt-0.5 tabular-nums">
                Saldo Aman Hingga {aiScore.runwayDays} Hari
              </h3>
            </div>
            <span className="text-xs text-emerald-300 font-bold shrink-0">
              Status: {aiScore.runwayDays >= 30 ? 'Aman' : 'Waspada'}
            </span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Dengan rata-rata pengeluaran harian {formatRp(aiScore.burnRate)}, saldo
            tetap terjaga sampai pemasukan berikutnya dan berpotensi menyisakan
            surplus kas.
          </p>

          <div className="h-28 w-full pt-1">
            <svg
              className="w-full h-full"
              viewBox="0 0 300 80"
              role="img"
              aria-label="Proyeksi arus kas 30 hari"
            >
              <path
                d={svgCurvePath}
                fill="none"
                stroke={strokeColor}
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <circle cx="290" cy={endY} r="4.5" fill={strokeColor} />
              <text
                x="10"
                y="74"
                fill="#94a3b8"
                fontSize="9.5"
                fontWeight="700"
              >
                Hari ini: {formatCompactRp(metrics.currentSaldo)}
              </text>
              <text
                x="290"
                y="74"
                textAnchor="end"
                fill={strokeColor}
                fontSize="9.5"
                fontWeight="700"
              >
                30 Hr: {formatCompactRp(projectedSaldo)}
              </text>
            </svg>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-bold uppercase text-slate-600 tracking-wider">
            Rekomendasi Cerdas untukmu
          </h3>
          <span className="text-xs text-emerald-700 font-bold">
            3 Rekomendasi Aktif
          </span>
        </div>

        <div
          className={
            isMobileShell
              ? 'space-y-3'
              : 'grid grid-cols-1 lg:grid-cols-3 gap-4'
          }
        >
          {/* Insight 1 */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-2.5 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold uppercase text-amber-700 tracking-wide">
                  Peluang Hemat
                </span>
                <div className="flex gap-1 text-slate-400">
                  {feedback['food'] ? (
                    <span className="text-[11px] text-emerald-700 font-bold">
                      {feedback['food'] === 'up' ? '✓ Diterima' : 'Terima kasih'}
                    </span>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setFeedback((f) => ({ ...f, food: 'up' }))}
                        aria-label="Saran berguna"
                        className="hover:text-emerald-600 p-1.5 rounded-lg"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setFeedback((f) => ({ ...f, food: 'down' }))}
                        aria-label="Saran kurang relevan"
                        className="hover:text-rose-600 p-1.5 rounded-lg"
                      >
                        <ThumbsDown className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
              <h4 className="text-sm font-bold text-slate-900">
                Hemat Rp420.000 dari pesan antar makanan
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Frekuensi pesan makananmu naik 18%. Kurangi 2 kali per minggu untuk
                mencapai target tabungan bulanan lebih cepat.
              </p>
            </div>
            <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-100">
              Alasan AI: Pengeluaran Makan &amp; Minum mendekati pola puncak akhir
              bulan.
            </div>
          </div>

          {/* Insight 2: Smart Surplus Allocation */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold uppercase text-emerald-700 tracking-wide">
                  Smart Surplus Allocation
                </span>
                <div className="flex gap-1 text-slate-400">
                  {feedback['surplus'] ? (
                    <span className="text-[11px] text-emerald-700 font-bold">
                      {feedback['surplus'] === 'up' ? '✓ Diterima' : 'Terima kasih'}
                    </span>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setFeedback((f) => ({ ...f, surplus: 'up' }))}
                        aria-label="Saran berguna"
                        className="hover:text-emerald-600 p-1.5 rounded-lg"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setFeedback((f) => ({ ...f, surplus: 'down' }))}
                        aria-label="Saran kurang relevan"
                        className="hover:text-rose-600 p-1.5 rounded-lg"
                      >
                        <ThumbsDown className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
              <h4 className="text-sm font-bold text-slate-900">
                Alokasikan Sisa Margin Anggaran ke Tabungan
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Terdapat estimasi sisa margin Rp430.000 dari kategori Transportasi
                &amp; Belanja bulan ini. Realokasikan langsung ke target tabunganmu.
              </p>
            </div>
            <button
              type="button"
              onClick={onAllocateSurplus}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 min-h-[42px]"
            >
              <PiggyBank className="w-4 h-4" />
              {state.surplusAllocated
                ? 'Tambah Alokasi Surplus Rp430.000 Lagi'
                : 'Alokasikan Rp430.000 ke Dana Darurat'}
            </button>
          </div>

          {/* Insight 3: Historical Forecasting */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-2 flex flex-col justify-between">
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase text-teal-700 tracking-wide block">
                Historical Forecasting
              </span>
              <h4 className="text-sm font-bold text-slate-900">
                Persiapan Pengeluaran Musiman Tahun Ajaran Baru
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Berdasarkan histori tahun lalu, terdapat kenaikan biaya belanja
                musiman di bulan Juli. Disarankan menyisihkan Rp250.000/bulan dari
                sekarang.
              </p>
            </div>
            <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-100">
              Basis historis: Lonjakan musiman +23% pada Juli tahun sebelumnya.
            </div>
          </div>
        </div>
      </div>

      {/* Recurring Payment Tracking */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-3">
        <div className="flex justify-between items-center gap-2">
          <div>
            <span className="text-[10px] font-bold uppercase text-brand-700 tracking-wider block">
              Langganan Terdeteksi
            </span>
            <h3 className="text-sm font-bold text-slate-900">
              Pengeluaran Berulang Setiap Bulan
            </h3>
          </div>
          <span className="text-xs sm:text-sm font-extrabold text-slate-900 tabular-nums shrink-0">
            {formatRp(recurringTotal)} /bln
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {state.subscriptions.map((sub) => (
            <div
              key={sub.id}
              className="py-2.5 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-700 font-bold flex items-center justify-center text-xs shrink-0">
                  {sub.merchant.charAt(0)}
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs sm:text-sm font-bold text-slate-800 truncate">
                    {sub.merchant}
                  </h4>
                  <span className="text-[11px] text-slate-500 block truncate">
                    {sub.category} · Tagihan berikutnya {sub.nextBillDate}
                  </span>
                </div>
              </div>
              <div className="text-xs sm:text-sm font-bold text-slate-900 tabular-nums shrink-0">
                {formatRp(sub.amount)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Educational Disclaimer */}
      <div className="p-3.5 bg-slate-900 text-slate-300 rounded-2xl text-center border border-slate-800">
        <p className="text-[11px] leading-relaxed flex items-center justify-center gap-1.5 flex-wrap">
          <Info className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
          <span>
            Saran AI Advisor bersifat edukatif berbasis histori transaksimu.
            Tabunganku tidak memindahkan dana sungguhan tanpa persetujuanmu.
          </span>
        </p>
      </div>
    </div>
  );
}
