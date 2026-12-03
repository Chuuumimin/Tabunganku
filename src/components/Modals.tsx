import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Bell,
  Calendar,
  Sparkles,
  X,
} from 'lucide-react';
import {
  BUDGET_CATEGORY_OPTIONS,
  CATEGORY_OPTIONS,
  suggestCategoryByMerchant,
} from '../data/sampleData';
import type {
  BudgetItem,
  CategoryName,
  NotificationItem,
  TransactionType,
  UserProfile,
} from '../types/finance';
import { formatRp } from '../utils/calculations';

/* 1. ADD / EDIT TRANSACTION MODAL */
interface TransactionModalProps {
  open: boolean;
  isEditing?: boolean;
  initialDraft?: {
    type: TransactionType;
    amount: string;
    merchant: string;
    category: CategoryName;
    date: string;
  } | null;
  onClose: () => void;
  onSubmit: (payload: {
    type: TransactionType;
    amount: number;
    merchant: string;
    category: CategoryName;
    date: string;
  }) => void;
}

export function TransactionModal({
  open,
  isEditing = false,
  initialDraft,
  onClose,
  onSubmit,
}: TransactionModalProps) {
  const [txType, setTxType] = useState<TransactionType>('pengeluaran');
  const [amount, setAmount] = useState('');
  const [merchant, setMerchant] = useState('');
  const [category, setCategory] = useState<CategoryName>('Makan & Minum');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [suggestedCat, setSuggestedCat] = useState<CategoryName | null>(null);

  useEffect(() => {
    if (!open) return;
    if (initialDraft) {
      setTxType(initialDraft.type);
      setAmount(initialDraft.amount);
      setMerchant(initialDraft.merchant);
      setCategory(initialDraft.category);
      setDate(initialDraft.date);
      setSuggestedCat(null);
    } else {
      const todayStr = new Date().toISOString().split('T')[0];
      setTxType('pengeluaran');
      setAmount('');
      setMerchant('');
      setCategory('Makan & Minum');
      setDate(todayStr);
      setSuggestedCat(null);
    }
  }, [open, initialDraft]);

  if (!open) return null;

  const handleMerchantChange = (val: string) => {
    setMerchant(val);
    const suggestion = suggestCategoryByMerchant(val);
    setSuggestedCat(suggestion);
    if (suggestion) {
      setCategory(suggestion);
      if (suggestion === 'Pendapatan') {
        setTxType('pemasukan');
      }
    }
  };

  const handleAddChip = (chipValue: number) => {
    const current = parseInt(amount || '0', 10);
    const next = (Number.isNaN(current) ? 0 : current) + chipValue;
    setAmount(String(next));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numericAmount = parseInt(amount, 10);
    if (!numericAmount || numericAmount <= 0 || !merchant.trim()) return;
    onSubmit({
      type: txType,
      amount: numericAmount,
      merchant: merchant.trim(),
      category,
      date,
    });
  };

  return (
    <div
      className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
    >
      <div
        className="bg-white rounded-3xl w-full max-w-sm p-5 space-y-4 shadow-2xl border border-slate-200/80"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center">
          <h3 id="tx-modal-title" className="text-sm font-bold text-slate-900">
            {isEditing ? 'Edit Transaksi' : 'Tambah Transaksi Baru'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal transaksi"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
          <button
            type="button"
            onClick={() => {
              setTxType('pengeluaran');
              if (category === 'Pendapatan') setCategory('Makan & Minum');
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
              txType === 'pengeluaran'
                ? 'bg-rose-500 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Pengeluaran
          </button>
          <button
            type="button"
            onClick={() => {
              setTxType('pemasukan');
              if (category === 'Makan & Minum') setCategory('Pendapatan');
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
              txType === 'pemasukan'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Pemasukan
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label
              htmlFor="tx-amount"
              className="text-[11px] font-bold text-slate-500 uppercase block mb-1"
            >
              Nominal (Rp)
            </label>
            <input
              id="tx-amount"
              type="number"
              min={1}
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              className="w-full text-xl font-extrabold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-900 tabular-nums focus:outline-none focus:border-brand-500"
            />
            <div className="flex gap-1.5 mt-2 overflow-x-auto hide-scrollbar">
              {[10000, 25000, 50000, 100000].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleAddChip(chip)}
                  className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold rounded-lg whitespace-nowrap transition"
                >
                  +{chip / 1000}rb
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="tx-merchant"
              className="text-[11px] font-bold text-slate-500 uppercase block mb-1"
            >
              Merchant / Sumber Dana
            </label>
            <input
              id="tx-merchant"
              type="text"
              required
              value={merchant}
              onChange={(e) => handleMerchantChange(e.target.value)}
              placeholder="Contoh: Kopi Kenangan, Grab, Gaji"
              className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 focus:outline-none focus:border-brand-500"
            />
            {suggestedCat && (
              <span className="text-[11px] text-brand-700 font-semibold mt-1 block">
                Disarankan otomatis: {suggestedCat}
              </span>
            )}
          </div>

          <div>
            <label
              htmlFor="tx-category"
              className="text-[11px] font-bold text-slate-500 uppercase block mb-1"
            >
              Kategori
            </label>
            <select
              id="tx-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as CategoryName)}
              className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 focus:outline-none focus:border-brand-500"
            >
              {CATEGORY_OPTIONS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="tx-date"
              className="text-[11px] font-bold text-slate-500 uppercase block mb-1"
            >
              Tanggal
            </label>
            <input
              id="tx-date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 focus:outline-none focus:border-brand-500"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-md transition min-h-[44px]"
          >
            Simpan Transaksi
          </button>
        </form>
      </div>
    </div>
  );
}

/* 2. ANOMALY SPENDING ALERT MODAL */
interface AnomalyModalProps {
  amount: number | null;
  merchant: string;
  reason?: string;
  onConfirmWajar: () => void;
  onEdit: () => void;
}

export function AnomalyModal({
  amount,
  merchant,
  reason,
  onConfirmWajar,
  onEdit,
}: AnomalyModalProps) {
  if (amount === null) return null;

  return (
    <div
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="anomaly-title"
    >
      <div className="bg-white rounded-3xl w-full max-w-sm p-5 space-y-4 shadow-2xl text-center border border-slate-200">
        <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-2xl mx-auto flex items-center justify-center">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <div>
          <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">
            Deteksi Anomali Pengeluaran
          </span>
          <h3 id="anomaly-title" className="text-sm font-bold text-slate-900 mt-1">
            Transaksi {formatRp(amount)} ({merchant}) Terdeteksi Anomali
          </h3>
          <p className="text-xs text-slate-600 mt-2 leading-relaxed">
            {reason ||
              'Nominal transaksi ini melampaui rata-rata histori kategorimu. Apakah ini transaksi wajar atau ada kesalahan ketik?'}
          </p>
        </div>
        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={onConfirmWajar}
            className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl min-h-[42px]"
          >
            Wajar
          </button>
          <button
            type="button"
            onClick={onEdit}
            className="flex-1 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl min-h-[42px]"
          >
            Koreksi Data
          </button>
        </div>
      </div>
    </div>
  );
}

/* 3. BUDGET LIMIT MODAL */
interface BudgetModalProps {
  open: boolean;
  presetCategory?: CategoryName;
  budgets: BudgetItem[];
  onClose: () => void;
  onSave: (category: CategoryName, limit: number) => void;
  onDelete?: (category: CategoryName) => void;
}

export function BudgetModal({
  open,
  presetCategory,
  budgets,
  onClose,
  onSave,
  onDelete,
}: BudgetModalProps) {
  const [category, setCategory] = useState<CategoryName>('Makan & Minum');
  const [limit, setLimit] = useState('1500000');

  useEffect(() => {
    if (!open) return;
    const targetCat = presetCategory || 'Makan & Minum';
    setCategory(targetCat);
    const existing = budgets.find((b) => b.category === targetCat);
    setLimit(existing ? String(existing.limit) : '1500000');
  }, [open, presetCategory, budgets]);

  if (!open) return null;

  const existingForSelected = budgets.some((b) => b.category === category);

  const handleCategoryChange = (cat: CategoryName) => {
    setCategory(cat);
    const existing = budgets.find((b) => b.category === cat);
    if (existing) setLimit(String(existing.limit));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numericLimit = parseInt(limit, 10);
    if (!numericLimit || numericLimit <= 0) return;
    onSave(category, numericLimit);
  };

  return (
    <div
      className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="budget-modal-title"
    >
      <div
        className="bg-white rounded-3xl w-full max-w-sm p-5 space-y-4 shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center">
          <h3 id="budget-modal-title" className="text-sm font-bold text-slate-900">
            Atur Anggaran Kategori
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal anggaran"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label
              htmlFor="budget-category"
              className="text-[11px] font-bold text-slate-500 uppercase block mb-1"
            >
              Pilih Kategori
            </label>
            <select
              id="budget-category"
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value as CategoryName)}
              className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800"
            >
              {BUDGET_CATEGORY_OPTIONS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="budget-limit"
              className="text-[11px] font-bold text-slate-500 uppercase block mb-1"
            >
              Batas Maksimal Bulanan (Rp)
            </label>
            <input
              id="budget-limit"
              type="number"
              min={10000}
              required
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              placeholder="Contoh: 1500000"
              className="w-full text-base font-extrabold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-900 tabular-nums"
            />
          </div>

          <div className="flex gap-2 pt-1">
            {existingForSelected && budgets.length > 1 && onDelete && (
              <button
                type="button"
                onClick={() => onDelete(category)}
                className="px-4 py-3 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl min-h-[44px]"
              >
                Hapus
              </button>
            )}
            <button
              type="submit"
              className="flex-1 py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-md min-h-[44px]"
            >
              Simpan Batas Anggaran
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* 4. ADD SAVINGS TARGET MODAL */
interface SavingsModalProps {
  open: boolean;
  targetTitle: string;
  onClose: () => void;
  onSubmit: (amount: number) => void;
}

export function SavingsModal({
  open,
  targetTitle,
  onClose,
  onSubmit,
}: SavingsModalProps) {
  const [amount, setAmount] = useState('');

  useEffect(() => {
    if (open) setAmount('');
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const num = parseInt(amount, 10);
    if (!num || num <= 0) return;
    onSubmit(num);
  };

  return (
    <div
      className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="savings-modal-title"
    >
      <div
        className="bg-white rounded-3xl w-full max-w-sm p-5 space-y-4 shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center">
          <h3 id="savings-modal-title" className="text-sm font-bold text-slate-900">
            Tambah Alokasi {targetTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal tabungan"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label
              htmlFor="savings-amount"
              className="text-[11px] font-bold text-slate-500 uppercase block mb-1"
            >
              Nominal Alokasi (Rp)
            </label>
            <input
              id="savings-amount"
              type="number"
              min={1000}
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="500000"
              className="w-full text-base font-extrabold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-900 tabular-nums"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md min-h-[44px]"
          >
            Konfirmasi Tambah Dana
          </button>
        </form>
      </div>
    </div>
  );
}

/* 5. PROFILE / DEMO RESET MODAL */
interface ProfileModalProps {
  open: boolean;
  profile: UserProfile;
  onClose: () => void;
  onSave: (profile: UserProfile) => void;
  onResetDemo: () => void;
}

export function ProfileModal({
  open,
  profile,
  onClose,
  onSave,
  onResetDemo,
}: ProfileModalProps) {
  const [name, setName] = useState(profile.name);
  const [initialBalance, setInitialBalance] = useState(
    String(profile.initialBalance)
  );
  const [targetSavingsRatio, setTargetSavingsRatio] = useState(
    String(profile.targetSavingsRatio)
  );

  useEffect(() => {
    if (!open) return;
    setName(profile.name);
    setInitialBalance(String(profile.initialBalance));
    setTargetSavingsRatio(String(profile.targetSavingsRatio));
  }, [open, profile]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const balance = parseInt(initialBalance, 10);
    const ratio = parseInt(targetSavingsRatio, 10);
    if (!name.trim() || Number.isNaN(balance) || Number.isNaN(ratio)) return;
    onSave({
      name: name.trim(),
      initialBalance: balance,
      targetSavingsRatio: Math.min(90, Math.max(5, ratio)),
    });
  };

  return (
    <div
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div
        className="bg-white rounded-3xl w-full max-w-sm p-5 space-y-4 shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center">
          <h3 id="profile-modal-title" className="text-sm font-bold text-slate-900">
            Pengaturan Profil &amp; Data Demo
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal profil"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label
              htmlFor="prof-name"
              className="text-[11px] font-bold text-slate-500 uppercase block mb-1"
            >
              Nama Panggilan
            </label>
            <input
              id="prof-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800"
            />
          </div>
          <div>
            <label
              htmlFor="prof-saldo"
              className="text-[11px] font-bold text-slate-500 uppercase block mb-1"
            >
              Saldo Awal (Rp)
            </label>
            <input
              id="prof-saldo"
              type="number"
              required
              value={initialBalance}
              onChange={(e) => setInitialBalance(e.target.value)}
              className="w-full text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-900 tabular-nums"
            />
          </div>
          <div>
            <label
              htmlFor="prof-ratio"
              className="text-[11px] font-bold text-slate-500 uppercase block mb-1"
            >
              Target Rasio Tabungan (%)
            </label>
            <input
              id="prof-ratio"
              type="number"
              required
              min={5}
              max={90}
              value={targetSavingsRatio}
              onChange={(e) => setTargetSavingsRatio(e.target.value)}
              className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 tabular-nums"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onResetDemo}
              className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl min-h-[42px]"
            >
              Reset Data Demo Andi
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl min-h-[42px]"
            >
              Simpan Profil
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* 6. NOTIFICATION DRAWER */
interface NotificationDrawerProps {
  open: boolean;
  notifications: NotificationItem[];
  onClose: () => void;
}

export function NotificationDrawer({
  open,
  notifications,
  onClose,
}: NotificationDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex flex-col justify-end md:justify-center md:items-center md:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="notif-drawer-title"
    >
      <div
        className="bg-white rounded-t-3xl md:rounded-3xl p-5 space-y-4 max-h-[80vh] w-full md:max-w-md overflow-y-auto shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto md:hidden" />
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-brand-600" />
            <h3 id="notif-drawer-title" className="text-sm font-bold text-slate-900">
              Pemberitahuan &amp; Peringatan
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pemberitahuan"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          {notifications.map((item) => {
            const toneStyles =
              item.tone === 'amber'
                ? 'bg-amber-50 border-amber-200/70 text-amber-600'
                : item.tone === 'purple'
                ? 'bg-brand-50 border-brand-200/70 text-brand-600'
                : 'bg-emerald-50 border-emerald-200/70 text-emerald-600';

            return (
              <div
                key={item.id}
                className={`p-3.5 rounded-2xl border flex items-start gap-3 ${toneStyles}`}
              >
                {item.tone === 'amber' && (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                {item.tone === 'purple' && (
                  <Calendar className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                {item.tone === 'emerald' && (
                  <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <div>
                  <h4 className="text-xs font-bold text-slate-900">
                    {item.title}
                  </h4>
                  <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
