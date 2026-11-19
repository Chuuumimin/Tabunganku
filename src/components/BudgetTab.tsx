import { Edit2, PiggyBank, PlusCircle } from 'lucide-react';
import type { AppState, CategoryName, ViewMode } from '../types/finance';
import { formatCompactRp, formatRp, getSpentByCategory } from '../utils/calculations';

interface BudgetTabProps {
  state: AppState;
  viewMode: ViewMode;
  onOpenBudgetModal: (presetCategory?: CategoryName) => void;
  onOpenSavingsModal: () => void;
}

export function BudgetTab({
  state,
  viewMode,
  onOpenBudgetModal,
  onOpenSavingsModal,
}: BudgetTabProps) {
  const isMobileShell = viewMode === 'mobile';
  const spentMap = getSpentByCategory(state);

  let totalLimit = 0;
  let totalUsed = 0;

  for (const b of state.budgets) {
    totalLimit += b.limit;
    totalUsed += spentMap[b.category] || 0;
  }

  const overallPercent =
    totalLimit > 0 ? Math.min(100, Math.round((totalUsed / totalLimit) * 100)) : 0;
  const remainingBudget = Math.max(0, totalLimit - totalUsed);
  const safeDaily = Math.max(0, Math.round(remainingBudget / 3));

  const savingsPercent =
    state.savingsTarget.targetAmount > 0
      ? Math.min(
          100,
          Math.round(
            (state.savingsTarget.currentAmount / state.savingsTarget.targetAmount) * 100
          )
        )
      : 0;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Rencana Bulanan
          </span>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
            Anggaran
          </h2>
        </div>
        <button
          type="button"
          onClick={() => onOpenBudgetModal()}
          className="px-3.5 py-2.5 bg-brand-600 text-white rounded-xl text-xs font-bold hover:bg-brand-700 shadow-sm flex items-center gap-1.5 transition shrink-0 min-h-[42px]"
        >
          <PlusCircle className="w-4 h-4" /> Buat Anggaran
        </button>
      </div>

      {/* Hero + Savings Grid on Desktop */}
      <div
        className={
          isMobileShell
            ? 'space-y-4'
            : 'grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch'
        }
      >
        {/* Purple Hero Monthly Budget Card */}
        <div
          className={`bg-gradient-to-br from-brand-700 to-brand-900 rounded-3xl p-5 sm:p-6 text-white shadow-lg relative overflow-hidden flex flex-col justify-between ${
            isMobileShell ? '' : 'lg:col-span-7'
          }`}
        >
          <div className="flex justify-between items-start gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-brand-200">
                ANGGARAN MEI 2026
              </span>
              <div className="text-2xl font-extrabold text-white mt-1 tabular-nums">
                {formatRp(totalUsed)}
              </div>
              <div className="text-xs text-brand-100 mt-0.5 tabular-nums">
                terpakai dari{' '}
                <span className="font-bold text-white">
                  {formatRp(totalLimit)}
                </span>
              </div>
            </div>

            <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
              <svg
                className="w-full h-full transform -rotate-90"
                viewBox="0 0 36 36"
                role="img"
                aria-label={`Anggaran terpakai ${overallPercent}%`}
              >
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="rgba(255,255,255,0.2)"
                  strokeWidth="4"
                />
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={`${overallPercent}, 100`}
                />
              </svg>
              <span className="absolute text-xs font-extrabold text-white tabular-nums">
                {overallPercent}%
              </span>
            </div>
          </div>

          <div className="mt-5 pt-3.5 border-t border-white/15 flex items-center justify-between text-xs text-brand-100 gap-2">
            <span className="tabular-nums">
              Sisa anggaranmu:{' '}
              <strong className="text-white">{formatRp(remainingBudget)}</strong>
            </span>
            <span className="font-semibold text-white tabular-nums shrink-0">
              Aman {formatCompactRp(safeDaily)} / hr
            </span>
          </div>
        </div>

        {/* Target Tabungan Section */}
        <div
          className={`bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4 ${
            isMobileShell ? '' : 'lg:col-span-5'
          }`}
        >
          <div className="flex justify-between items-center gap-2">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
                <PiggyBank className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 block">
                  Target Tabungan
                </span>
                <h4 className="text-sm font-bold text-slate-900">
                  {state.savingsTarget.title}
                </h4>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenSavingsModal}
              className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold rounded-xl transition min-h-[38px]"
            >
              + Tambah Dana
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs gap-2 tabular-nums">
              <span className="text-slate-600">
                {formatRp(state.savingsTarget.currentAmount)} dari target{' '}
                {formatRp(state.savingsTarget.targetAmount)}
              </span>
              <span className="font-extrabold text-emerald-700">
                {savingsPercent}%
              </span>
            </div>
            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${savingsPercent}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500 text-right pt-0.5">
              Target selesai: {state.savingsTarget.targetDate}
            </p>
          </div>
        </div>
      </div>

      {/* Category Budget Cards List */}
      <div className="space-y-3">
        <div className="flex justify-between items-center text-xs">
          <h3 className="font-bold uppercase text-slate-500 tracking-wider">
            Anggaran per Kategori
          </h3>
          <span className="text-slate-500">
            Ambang:{' '}
            <span className="text-amber-600 font-semibold">80% Waspada</span> ·{' '}
            <span className="text-rose-600 font-semibold">100% Melebihi</span>
          </span>
        </div>

        <div
          className={
            isMobileShell
              ? 'space-y-3'
              : 'grid grid-cols-1 md:grid-cols-2 gap-3'
          }
        >
          {state.budgets.map((budget) => {
            const spent = spentMap[budget.category] || 0;
            const percent =
              budget.limit > 0
                ? Math.min(100, Math.round((spent / budget.limit) * 100))
                : 0;
            const remaining = Math.max(0, budget.limit - spent);

            let barColor = 'bg-brand-600';
            let textColor = 'text-brand-700';
            let statusLabel = 'Aman';
            if (percent >= 100) {
              barColor = 'bg-rose-500';
              textColor = 'text-rose-600';
              statusLabel = 'Melebihi Batas';
            } else if (percent >= 80) {
              barColor = 'bg-amber-500';
              textColor = 'text-amber-600';
              statusLabel = 'Mendekati Batas';
            }

            return (
              <div
                key={budget.category}
                className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-2.5"
              >
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-slate-900">
                        {budget.category}
                      </h4>
                      <button
                        type="button"
                        onClick={() => onOpenBudgetModal(budget.category)}
                        aria-label={`Ubah anggaran ${budget.category}`}
                        className="p-1 text-slate-400 hover:text-brand-600 rounded transition"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-xs text-slate-600 tabular-nums">
                      {formatRp(spent)}{' '}
                      <span className="text-slate-400">
                        dari {formatRp(budget.limit)}
                      </span>
                    </span>
                  </div>
                  <div className="text-right tabular-nums">
                    <span className={`text-xs font-extrabold ${textColor}`}>
                      {percent}% terpakai
                    </span>
                    <span className="text-[11px] text-slate-500 block">
                      {statusLabel} · Sisa {formatRp(remaining)}
                    </span>
                  </div>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div
                    className={`${barColor} h-full rounded-full transition-all duration-300`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
