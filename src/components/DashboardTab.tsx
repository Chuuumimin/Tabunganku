import { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  Edit3,
  Sparkles,
  Target,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import type {
  AppState,
  CalculatedMetrics,
  TabId,
  ViewMode,
} from '../types/finance';
import { formatCompactRp, formatRp, getSpentByCategory } from '../utils/calculations';
import { CategoryIcon, getCategoryIconBg } from './CategoryIcon';

interface DashboardTabProps {
  state: AppState;
  metrics: CalculatedMetrics;
  viewMode: ViewMode;
  onSwitchTab: (tab: TabId) => void;
  onOpenProfileModal: () => void;
}

export function DashboardTab({
  state,
  metrics,
  viewMode,
  onSwitchTab,
  onOpenProfileModal,
}: DashboardTabProps) {
  const [hoveredMonthIndex, setHoveredMonthIndex] = useState<number | null>(null);
  const isMobileShell = viewMode === 'mobile';
  const spentMap = getSpentByCategory(state);
  const recentTransactions = state.transactions.slice(0, 4);

  // Sync latest month ("Mei") in 6-month cash flow chart with live transactions
  const liveMonthlyHistory = state.monthlyHistory.map((item, idx) =>
    idx === state.monthlyHistory.length - 1
      ? { ...item, income: metrics.totalIncome, expense: metrics.totalExpense }
      : item
  );

  // Compute dynamic AI insight based on live budgets/spending
  const highestBudgetUsage = state.budgets
    .map((b) => ({
      category: b.category,
      spent: spentMap[b.category] || 0,
      limit: b.limit,
      pct: b.limit > 0 ? Math.round(((spentMap[b.category] || 0) / b.limit) * 100) : 0,
    }))
    .sort((a, b) => b.pct - a.pct)[0];

  const svgWidth = 340;
  const svgHeight = 130;
  const paddingX = 22;
  const paddingTop = 18;
  const paddingBottom = 24;
  const plotHeight = svgHeight - paddingTop - paddingBottom;
  const maxVal = Math.max(
    10_000_000,
    ...liveMonthlyHistory.map((m) => Math.max(m.income, m.expense))
  );
  const stepX =
    liveMonthlyHistory.length > 1
      ? (svgWidth - paddingX * 2) / (liveMonthlyHistory.length - 1)
      : 0;

  const chartPoints = liveMonthlyHistory.map((item, idx) => {
    const x = paddingX + idx * stepX;
    const yInc = paddingTop + plotHeight - (item.income / maxVal) * plotHeight;
    const yExp = paddingTop + plotHeight - (item.expense / maxVal) * plotHeight;
    return { ...item, x, yInc, yExp };
  });

  const incomePolyline = chartPoints.map((p) => `${p.x},${p.yInc}`).join(' ');
  const expensePolyline = chartPoints.map((p) => `${p.x},${p.yExp}`).join(' ');

  const hoveredMonth =
    hoveredMonthIndex !== null ? chartPoints[hoveredMonthIndex] : null;

  return (
    <div className="space-y-4">
      {/* Top Financial KPI Grid */}
      <div
        className={
          isMobileShell
            ? 'space-y-3'
            : 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4'
        }
      >
        {/* Main Saldo Card */}
        <div
          className={`bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs relative overflow-hidden ${
            isMobileShell ? '' : 'md:col-span-2 xl:col-span-1'
          }`}
        >
          <div className="flex justify-between items-start mb-2">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-brand-50 text-brand-600 rounded-xl">
                <Wallet className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-slate-500">
                Total Saldo saat ini
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenProfileModal}
              className="text-xs text-brand-600 font-semibold hover:underline flex items-center gap-1 min-h-[32px] px-1"
            >
              Ubah <Edit3 className="w-3 h-3" />
            </button>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 tracking-tight tabular-nums">
            {formatRp(metrics.currentSaldo)}
          </div>
          <div className="mt-2 flex items-center text-xs text-emerald-700 font-semibold gap-1.5">
            <span className="p-0.5 rounded bg-emerald-50">
              <TrendingUp className="w-3.5 h-3.5" />
            </span>
            <span>+8,4% dari bulan lalu</span>
          </div>
        </div>

        {/* Pemasukan & Pengeluaran */}
        <div
          className={
            isMobileShell ? 'grid grid-cols-2 gap-3' : 'contents'
          }
        >
          {/* Pemasukan Card */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-500 font-semibold">
                Pemasukan
              </span>
              <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg">
                <ArrowDownLeft className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="text-base sm:text-lg font-extrabold text-slate-900 tabular-nums truncate">
                {formatRp(metrics.totalIncome)}
              </div>
              <div className="text-[11px] text-emerald-700 font-semibold flex items-center gap-0.5 mt-1">
                <ArrowUpRight className="w-3 h-3" /> +4,2% bulan ini
              </div>
            </div>
          </div>

          {/* Pengeluaran Card */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-500 font-semibold">
                Pengeluaran
              </span>
              <div className="p-1.5 bg-rose-50 text-rose-600 rounded-lg">
                <ArrowUpRight className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="text-base sm:text-lg font-extrabold text-slate-900 tabular-nums truncate">
                {formatRp(metrics.totalExpense)}
              </div>
              <div className="text-[11px] text-rose-600 font-semibold flex items-center gap-0.5 mt-1">
                <ArrowUpRight className="w-3 h-3" /> +6,8% bulan ini
              </div>
            </div>
          </div>
        </div>

        {/* Rasio Tabungan Card */}
        <div
          className={`bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between ${
            isMobileShell ? '' : 'md:col-span-2 xl:col-span-1'
          }`}
        >
          <div className="flex justify-between items-center mb-1">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-amber-50 text-amber-600 rounded-lg">
                <Target className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-slate-600">
                Rasio Tabungan
              </span>
            </div>
            <span className="text-xs text-slate-500">
              Target:{' '}
              <strong className="text-slate-800 tabular-nums">
                {state.profile.targetSavingsRatio}%
              </strong>
            </span>
          </div>
          <div>
            <div className="flex items-baseline justify-between mt-2">
              <span className="text-xl font-extrabold text-slate-900 tabular-nums">
                {String(metrics.savingRatio).replace('.', ',')}%
              </span>
              <span className="text-xs text-slate-500 tabular-nums">
                <strong className="text-slate-700">
                  {formatRp(metrics.netCashflow > 0 ? metrics.netCashflow : 0)}
                </strong>{' '}
                tersimpan
              </span>
            </div>
            <div className="w-full bg-slate-100 h-2.5 rounded-full mt-2.5 overflow-hidden">
              <div
                className="bg-amber-500 h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(
                      0,
                      (metrics.savingRatio /
                        Math.max(1, state.profile.targetSavingsRatio)) *
                        100
                    )
                  )}%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Middle Analytics & Budget Section */}
      <div
        className={
          isMobileShell
            ? 'space-y-4'
            : 'grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch'
        }
      >
        {/* Cashflow 6-Month Chart */}
        <div
          className={`bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-3 ${
            isMobileShell ? '' : 'lg:col-span-7'
          }`}
        >
          <div className="flex justify-between items-start gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Arus Kas</h3>
              <p className="text-xs text-slate-500">
                Perbandingan pemasukan &amp; pengeluaran · 6 bulan terakhir
              </p>
            </div>
            {hoveredMonth && (
              <div className="text-right text-[11px] bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 tabular-nums">
                <span className="font-bold text-slate-800">{hoveredMonth.month}:</span>{' '}
                <span className="text-brand-700 font-semibold">
                  +{formatCompactRp(hoveredMonth.income)}
                </span>{' '}
                /
                <span className="text-rose-600 font-semibold ml-1">
                  -{formatCompactRp(hoveredMonth.expense)}
                </span>
              </div>
            )}
          </div>

          <div className="relative h-44 w-full pt-1">
            <svg
              className="w-full h-full overflow-visible"
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              role="img"
              aria-label="Grafik arus kas 6 bulan terakhir"
            >
              <line
                x1={paddingX}
                y1={paddingTop}
                x2={svgWidth - paddingX}
                y2={paddingTop}
                stroke="#f1f5f9"
                strokeDasharray="3,3"
              />
              <line
                x1={paddingX}
                y1={paddingTop + plotHeight / 2}
                x2={svgWidth - paddingX}
                y2={paddingTop + plotHeight / 2}
                stroke="#f1f5f9"
                strokeDasharray="3,3"
              />
              <line
                x1={paddingX}
                y1={paddingTop + plotHeight}
                x2={svgWidth - paddingX}
                y2={paddingTop + plotHeight}
                stroke="#e2e8f0"
              />

              <polyline
                fill="none"
                stroke="#7C3AED"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={incomePolyline}
              />
              <polyline
                fill="none"
                stroke="#F43F5E"
                strokeDasharray="4,4"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={expensePolyline}
              />

              {chartPoints.map((pt, idx) => (
                <g
                  key={pt.month}
                  onMouseEnter={() => setHoveredMonthIndex(idx)}
                  onMouseLeave={() => setHoveredMonthIndex(null)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={pt.x}
                    cy={pt.yInc}
                    r={hoveredMonthIndex === idx ? 5 : 3}
                    fill="#7C3AED"
                  />
                  <circle
                    cx={pt.x}
                    cy={pt.yExp}
                    r={hoveredMonthIndex === idx ? 4.5 : 2.5}
                    fill="#F43F5E"
                  />
                  <rect
                    x={pt.x - 18}
                    y={0}
                    width={36}
                    height={svgHeight}
                    fill="transparent"
                  />
                  <text
                    x={pt.x}
                    y={svgHeight - 4}
                    textAnchor="middle"
                    fill={hoveredMonthIndex === idx ? '#4C1D95' : '#94a3b8'}
                    fontSize="10"
                    fontWeight="700"
                  >
                    {pt.month}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="flex justify-center items-center gap-6 text-xs text-slate-600 pt-1">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-600 inline-block" />
              Pemasukan
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400 inline-block" />
              Pengeluaran
            </span>
          </div>
        </div>

        {/* Anggaran Bulan Ini Summary */}
        <div
          className={`bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-3.5 ${
            isMobileShell ? '' : 'lg:col-span-5'
          }`}
        >
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Anggaran Bulan Ini
              </h3>
              <p className="text-xs text-slate-500">
                Pantau batas pengeluaranmu
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSwitchTab('anggaran')}
              className="text-xs text-brand-600 font-semibold hover:underline flex items-center gap-0.5 min-h-[32px]"
            >
              Lihat semua <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3.5">
            {state.budgets.map((budget) => {
              const spent = spentMap[budget.category] || 0;
              const percent =
                budget.limit > 0
                  ? Math.min(100, Math.round((spent / budget.limit) * 100))
                  : 0;

              let barColor = 'bg-brand-600';
              if (percent >= 100) barColor = 'bg-rose-500';
              else if (percent >= 80) barColor = 'bg-amber-500';

              return (
                <div key={budget.category} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs gap-2">
                    <span className="font-semibold text-slate-800 truncate">
                      {budget.category}
                    </span>
                    <span className="text-slate-600 tabular-nums shrink-0">
                      {formatRp(spent)}{' '}
                      <span className="text-slate-400">
                        dari {formatRp(budget.limit)}
                      </span>
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="flex-1 bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className={`${barColor} h-full rounded-full transition-all duration-300`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-bold text-slate-700 w-9 text-right tabular-nums">
                      {percent}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom AI Advisor Banner & Recent Transactions */}
      <div
        className={
          isMobileShell
            ? 'space-y-4'
            : 'grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch'
        }
      >
        {/* AI Advisor Insight Banner */}
        <div
          className={`bg-gradient-to-br from-slate-900 via-teal-950 to-emerald-950 rounded-2xl p-5 text-white shadow-lg relative overflow-hidden ai-glow-border flex flex-col justify-between ${
            isMobileShell ? '' : 'lg:col-span-5'
          }`}
        >
          <div className="absolute -right-4 -bottom-4 opacity-15 pointer-events-none">
            <Sparkles className="w-32 h-32 text-emerald-300" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-2.5 text-xs">
              <span className="text-emerald-300 font-bold uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                AI Advisor Insight
              </span>
              <span aria-hidden="true" className="text-slate-500">
                ·
              </span>
              <span className="text-slate-300 font-medium">
                {highestBudgetUsage && highestBudgetUsage.pct >= 80
                  ? 'Peringatan Anggaran'
                  : 'Peluang Hemat'}
              </span>
            </div>
            <h4 className="font-bold text-base text-white mb-1.5 leading-snug">
              {highestBudgetUsage && highestBudgetUsage.pct >= 80
                ? `Anggaran ${highestBudgetUsage.category} mencapai ${highestBudgetUsage.pct}%`
                : 'Kamu bisa hemat Rp420.000 bulan depan'}
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              {highestBudgetUsage && highestBudgetUsage.pct >= 80
                ? `Pengeluaran ${highestBudgetUsage.category} saat ini ${formatRp(highestBudgetUsage.spent)} dari batas ${formatRp(highestBudgetUsage.limit)}. Pantau agar tetap aman hingga akhir bulan.`
                : 'Pengeluaran makan di luar naik 18% bulan ini. Mengurangi 2 kali pesan antar per minggu bisa membantumu mencapai target tabungan lebih cepat.'}
            </p>
          </div>
          <div>
            <button
              type="button"
              onClick={() => onSwitchTab('ai')}
              className="text-xs bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold px-4 py-2.5 rounded-xl shadow-md transition inline-flex items-center gap-1 min-h-[40px]"
            >
              Lihat analisis lengkap <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Recent Transactions List */}
        <div
          className={`bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-3 ${
            isMobileShell ? '' : 'lg:col-span-7'
          }`}
        >
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Transaksi Terbaru
              </h3>
              <p className="text-xs text-slate-500">
                Aktivitas keuangan terkini
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSwitchTab('transaksi')}
              className="text-xs text-brand-600 font-semibold hover:underline flex items-center gap-0.5 min-h-[32px]"
            >
              Lihat semua <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {recentTransactions.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                Belum ada transaksi tercatat.
              </div>
            ) : (
              recentTransactions.map((tx) => {
                const isIncome = tx.type === 'pemasukan';
                return (
                  <div
                    key={tx.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`p-2.5 rounded-xl shrink-0 ${getCategoryIconBg(
                          tx.category,
                          tx.type
                        )}`}
                      >
                        <CategoryIcon category={tx.category} type={tx.type} />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs sm:text-sm font-bold text-slate-800 truncate">
                          {tx.merchant}
                        </h4>
                        <span className="text-[11px] text-slate-500 block truncate">
                          {tx.category} · {tx.date}
                        </span>
                      </div>
                    </div>
                    <div
                      className={`text-xs sm:text-sm font-bold tabular-nums shrink-0 ${
                        isIncome ? 'text-emerald-600' : 'text-slate-900'
                      }`}
                    >
                      {isIncome ? '+' : '-'}
                      {formatRp(tx.amount)}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
