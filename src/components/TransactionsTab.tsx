import { useState } from 'react';
import { Edit2, Plus, Search, Trash2 } from 'lucide-react';
import { CATEGORY_OPTIONS } from '../data/sampleData';
import type {
  AppState,
  Transaction,
  TransactionFilterType,
} from '../types/finance';
import { formatRp } from '../utils/calculations';
import { CategoryIcon, getCategoryIconBg } from './CategoryIcon';

interface TransactionsTabProps {
  state: AppState;
  onOpenAddModal: () => void;
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (id: number) => void;
}

export function TransactionsTab({
  state,
  onOpenAddModal,
  onEditTransaction,
  onDeleteTransaction,
}: TransactionsTabProps) {
  const [filterType, setFilterType] = useState<TransactionFilterType>('semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('semua');

  let incomeSum = 0;
  let expenseSum = 0;
  let incomeCount = 0;
  let expenseCount = 0;

  for (const tx of state.transactions) {
    if (tx.type === 'pemasukan') {
      incomeSum += tx.amount;
      incomeCount++;
    } else {
      expenseSum += tx.amount;
      expenseCount++;
    }
  }

  const filtered = state.transactions.filter((tx) => {
    const matchType = filterType === 'semua' || tx.type === filterType;
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      tx.merchant.toLowerCase().includes(q) ||
      tx.category.toLowerCase().includes(q);
    const matchCategory =
      categoryFilter === 'semua' || tx.category === categoryFilter;
    return matchType && matchSearch && matchCategory;
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Aktivitas Keuangan
          </span>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
            Transaksi
          </h2>
        </div>
        <button
          type="button"
          onClick={onOpenAddModal}
          className="px-3.5 py-2.5 bg-brand-600 text-white rounded-xl text-xs font-bold hover:bg-brand-700 shadow-sm flex items-center gap-1.5 transition whitespace-nowrap shrink-0 min-h-[42px]"
        >
          <Plus className="w-4 h-4" /> Tambah Transaksi
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 text-center">
          <span className="text-[11px] text-slate-500 font-semibold block">
            Total Transaksi
          </span>
          <span className="text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
            {state.transactions.length}
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">
            Bulan ini
          </span>
        </div>
        <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 text-center overflow-hidden">
          <span className="text-[11px] text-slate-500 font-semibold block">
            Pemasukan
          </span>
          <span className="text-xs sm:text-base font-extrabold text-emerald-600 block truncate tabular-nums mt-0.5">
            {formatRp(incomeSum)}
          </span>
          <span className="text-[10px] text-emerald-600 font-medium block mt-0.5">
            {incomeCount} transaksi
          </span>
        </div>
        <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 text-center overflow-hidden">
          <span className="text-[11px] text-slate-500 font-semibold block">
            Pengeluaran
          </span>
          <span className="text-xs sm:text-base font-extrabold text-rose-600 block truncate tabular-nums mt-0.5">
            {formatRp(expenseSum)}
          </span>
          <span className="text-[10px] text-rose-600 font-medium block mt-0.5">
            {expenseCount} transaksi
          </span>
        </div>
      </div>

      {/* Filter & Search Controls */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 space-y-3">
        <div className="flex items-center bg-slate-100 rounded-xl p-1 gap-1">
          {(['semua', 'pemasukan', 'pengeluaran'] as TransactionFilterType[]).map(
            (type) => {
              const active = filterType === type;
              const label =
                type === 'semua'
                  ? 'Semua'
                  : type === 'pemasukan'
                  ? 'Pemasukan'
                  : 'Pengeluaran';
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFilterType(type)}
                  className={`flex-1 py-2 text-xs font-semibold rounded-lg transition ${
                    active
                      ? 'bg-white text-brand-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              );
            }
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari merchant / transaksi..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-brand-500 min-h-[40px]"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter kategori transaksi"
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-brand-500 text-slate-700 font-medium min-h-[40px]"
          >
            <option value="semua">Semua Kategori</option>
            {CATEGORY_OPTIONS.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Full Transaction History List */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs">
        {filtered.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <p className="text-xs text-slate-500">
              Tidak ada transaksi yang cocok dengan filter saat ini.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilterType('semua');
                setSearchQuery('');
                setCategoryFilter('semua');
              }}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((tx) => {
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
                        {tx.category} · {tx.date} · {tx.time}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <div className="text-right">
                      <div
                        className={`text-xs sm:text-sm font-bold tabular-nums ${
                          isIncome ? 'text-emerald-600' : 'text-slate-900'
                        }`}
                      >
                        {isIncome ? '+' : '-'}
                        {formatRp(tx.amount)}
                      </div>
                      {tx.isAnomaly && (
                        <span className="text-[10px] text-amber-700 font-semibold">
                          Terdeteksi Anomali
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onEditTransaction(tx)}
                      aria-label={`Edit transaksi ${tx.merchant}`}
                      className="p-2 text-slate-400 hover:text-brand-600 rounded-lg hover:bg-brand-50 transition min-h-[36px] min-w-[36px] flex items-center justify-center"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTransaction(tx.id)}
                      aria-label={`Hapus transaksi ${tx.merchant}`}
                      className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition min-h-[36px] min-w-[36px] flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
