import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  Bell,
  CheckCircle2,
  LayoutGrid,
  Monitor,
  PieChart,
  Plus,
  Smartphone,
  Sparkles,
  UserCog,
  Wallet,
} from 'lucide-react';
import { AiAdvisorTab } from './components/AiAdvisorTab';
import { BudgetTab } from './components/BudgetTab';
import { DashboardTab } from './components/DashboardTab';
import {
  AnomalyModal,
  BudgetModal,
  NotificationDrawer,
  ProfileModal,
  SavingsModal,
  TransactionModal,
} from './components/Modals';
import { ReportsTab } from './components/ReportsTab';
import { TransactionsTab } from './components/TransactionsTab';
import { loadInitialState, SAMPLE_DATA, saveState } from './data/sampleData';
import type {
  AppState,
  CategoryName,
  TabId,
  Transaction,
  TransactionType,
  UserProfile,
  ViewMode,
} from './types/finance';
import {
  calculateAiScore,
  calculateMetrics,
  detectSpendingAnomaly,
  formatRp,
  generateNotifications,
} from './utils/calculations';

interface PendingTransaction {
  type: TransactionType;
  amount: number;
  merchant: string;
  category: CategoryName;
  date: string;
  reason?: string;
}

const NAV_ITEMS: { id: TabId; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'transaksi', label: 'Transaksi', icon: ArrowLeftRight },
  { id: 'laporan', label: 'Laporan', icon: BarChart3 },
  { id: 'anggaran', label: 'Anggaran', icon: PieChart },
  { id: 'ai', label: 'AI Advisor', icon: Sparkles },
];

export default function App() {
  const [state, setState] = useState<AppState>(() => loadInitialState());
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [viewMode, setViewMode] = useState<ViewMode>('desktop');

  // Modals & drawers
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTxId, setEditingTxId] = useState<number | null>(null);
  const [txDraft, setTxDraft] = useState<{
    type: TransactionType;
    amount: string;
    merchant: string;
    category: CategoryName;
    date: string;
  } | null>(null);
  const [pendingAnomaly, setPendingAnomaly] = useState<PendingTransaction | null>(null);

  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [budgetPresetCat, setBudgetPresetCat] = useState<CategoryName | undefined>(
    undefined
  );
  const [savingsModalOpen, setSavingsModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  // Toast state
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const mainScrollRef = useRef<HTMLDivElement | null>(null);

  // Persist to localStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Escape key closes active modal/drawer
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setTxModalOpen(false);
      setPendingAnomaly(null);
      setBudgetModalOpen(false);
      setSavingsModalOpen(false);
      setProfileModalOpen(false);
      setNotifOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 3000);
  };

  const metrics = useMemo(() => calculateMetrics(state), [state]);
  const aiScore = useMemo(() => calculateAiScore(state, metrics), [state, metrics]);
  const notifications = useMemo(
    () => generateNotifications(state, metrics, aiScore),
    [state, metrics, aiScore]
  );

  const handleSwitchTab = (tab: TabId) => {
    setActiveTab(tab);
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTop = 0;
    }
  };

  const commitTransaction = (tx: PendingTransaction, isAnomaly = false) => {
    const nowTime = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });

    if (editingTxId !== null) {
      setState((prev) => ({
        ...prev,
        transactions: prev.transactions.map((item) =>
          item.id === editingTxId
            ? {
                ...item,
                type: tx.type,
                merchant: tx.merchant,
                category: tx.category,
                amount: tx.amount,
                date: tx.date,
                isAnomaly,
              }
            : item
        ),
      }));
      setEditingTxId(null);
      showToast(`Transaksi ${tx.merchant} (${formatRp(tx.amount)}) berhasil diperbarui.`);
      return;
    }

    const newTx: Transaction = {
      id: Date.now(),
      type: tx.type,
      merchant: tx.merchant,
      category: tx.category,
      amount: tx.amount,
      date: tx.date,
      time: nowTime,
      isAnomaly,
    };
    setState((prev) => ({
      ...prev,
      transactions: [newTx, ...prev.transactions],
    }));
    showToast(`Transaksi ${tx.merchant} (${formatRp(tx.amount)}) berhasil dicatat.`);
  };

  const handleSubmitTransaction = (payload: PendingTransaction) => {
    if (payload.type === 'pengeluaran') {
      const check = detectSpendingAnomaly(
        state,
        payload.category,
        payload.amount,
        editingTxId ?? undefined
      );
      if (check.isAnomaly) {
        setTxModalOpen(false);
        setPendingAnomaly({ ...payload, reason: check.reason });
        return;
      }
    }
    commitTransaction(payload, false);
    setTxModalOpen(false);
    setTxDraft(null);
  };

  const handleConfirmAnomalyWajar = () => {
    if (!pendingAnomaly) return;
    commitTransaction(pendingAnomaly, true);
    setPendingAnomaly(null);
    setTxDraft(null);
  };

  const handleEditAnomaly = () => {
    if (!pendingAnomaly) return;
    setTxDraft({
      type: pendingAnomaly.type,
      amount: String(pendingAnomaly.amount),
      merchant: pendingAnomaly.merchant,
      category: pendingAnomaly.category,
      date: pendingAnomaly.date,
    });
    setPendingAnomaly(null);
    setTxModalOpen(true);
  };

  const handleStartEditTransaction = (tx: Transaction) => {
    setEditingTxId(tx.id);
    setTxDraft({
      type: tx.type,
      amount: String(tx.amount),
      merchant: tx.merchant,
      category: tx.category,
      date: tx.date,
    });
    setTxModalOpen(true);
  };

  const handleDeleteTransaction = (id: number) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== id),
    }));
    showToast('Transaksi dihapus.');
  };

  const handleSaveBudget = (category: CategoryName, limit: number) => {
    setState((prev) => {
      const exists = prev.budgets.some((b) => b.category === category);
      const nextBudgets = exists
        ? prev.budgets.map((b) => (b.category === category ? { ...b, limit } : b))
        : [...prev.budgets, { category, limit }];
      return { ...prev, budgets: nextBudgets };
    });
    setBudgetModalOpen(false);
    showToast(`Anggaran ${category} berhasil diperbarui.`);
  };

  const handleDeleteBudget = (category: CategoryName) => {
    setState((prev) => ({
      ...prev,
      budgets: prev.budgets.filter((b) => b.category !== category),
    }));
    setBudgetModalOpen(false);
    showToast(`Anggaran kategori ${category} dihapus.`);
  };

  const handleAddSavings = (amount: number) => {
    setState((prev) => ({
      ...prev,
      savingsTarget: {
        ...prev.savingsTarget,
        currentAmount: prev.savingsTarget.currentAmount + amount,
      },
    }));
    setSavingsModalOpen(false);
    showToast(`Berhasil menambah ${formatRp(amount)} ke ${state.savingsTarget.title}.`);
  };

  const handleAllocateSurplus = () => {
    setState((prev) => ({
      ...prev,
      surplusAllocated: true,
      savingsTarget: {
        ...prev.savingsTarget,
        currentAmount: prev.savingsTarget.currentAmount + 430_000,
      },
    }));
    showToast('Berhasil! Surplus Rp430.000 telah dialokasikan ke Dana Darurat.');
  };

  const handleSaveProfile = (profile: UserProfile) => {
    setState((prev) => ({ ...prev, profile }));
    setProfileModalOpen(false);
    showToast('Profil dan target tabungan berhasil diperbarui.');
  };

  const handleResetDemo = () => {
    setState(structuredClone(SAMPLE_DATA));
    setProfileModalOpen(false);
    showToast('Data demo Andi berhasil dipulihkan.');
  };

  const isMobileShell = viewMode === 'mobile';

  return (
    <div
      className={
        isMobileShell
          ? 'min-h-screen bg-slate-950 flex flex-col items-center justify-center p-2 sm:p-4'
          : 'min-h-screen bg-bg-light flex flex-col lg:flex-row'
      }
    >
      {/* Desktop Mode Switcher Floating Bar when in Mobile Preview Mode */}
      {isMobileShell && (
        <div className="hidden md:flex items-center justify-between w-full max-w-2xl px-4 py-2 text-white text-xs mb-2">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-200">Tabunganku</span>
            <span className="text-slate-500">·</span>
            <span className="text-slate-400">Pratinjau Perangkat Mobile</span>
          </div>
          <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl border border-slate-700">
            <button
              type="button"
              onClick={() => setViewMode('mobile')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold transition bg-brand-600 text-white flex items-center gap-1.5"
            >
              <Smartphone className="w-3.5 h-3.5" /> Tampilan Mobile
            </button>
            <button
              type="button"
              onClick={() => setViewMode('desktop')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold transition text-slate-300 hover:text-white flex items-center gap-1.5"
            >
              <Monitor className="w-3.5 h-3.5" /> Full Screen
            </button>
          </div>
        </div>
      )}

      {/* DESKTOP SIDEBAR (Only shown in Desktop Full-Screen Mode on >= lg) */}
      {!isMobileShell && (
        <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col bg-white border-r border-slate-200/80 min-h-screen sticky top-0 h-screen justify-between p-5">
          <div className="space-y-6">
            {/* Wordmark */}
            <div className="flex items-center gap-2.5 px-2">
              <div className="w-9 h-9 rounded-xl bg-brand-600 text-white flex items-center justify-center shadow-sm">
                <Wallet className="w-5 h-5" />
              </div>
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                Tabunganku
              </span>
            </div>

            {/* Primary Nav */}
            <nav className="space-y-1" aria-label="Navigasi utama">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                const isAi = item.id === 'ai';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSwitchTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                      active
                        ? isAi
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-brand-50 text-brand-700'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="whitespace-nowrap">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                setEditingTxId(null);
                setTxDraft(null);
                setTxModalOpen(true);
              }}
              className="w-full py-2.5 px-4 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-sm transition flex items-center justify-center gap-1.5 min-h-[42px]"
            >
              <Plus className="w-4 h-4" /> Catat Transaksi
            </button>

            <div className="flex items-center justify-between gap-1 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setViewMode('desktop')}
                className="flex-1 py-1.5 rounded-lg text-[11px] font-semibold bg-white text-slate-900 shadow-xs flex items-center justify-center gap-1"
              >
                <Monitor className="w-3.5 h-3.5" /> Desktop
              </button>
              <button
                type="button"
                onClick={() => setViewMode('mobile')}
                className="flex-1 py-1.5 rounded-lg text-[11px] font-semibold text-slate-600 hover:text-slate-900 flex items-center justify-center gap-1"
              >
                <Smartphone className="w-3.5 h-3.5" /> Mobile
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* MAIN APP SHELL (Phone Frame in Mobile Mode, Full Fluid Canvas in Desktop Mode) */}
      <div
        className={
          isMobileShell
            ? 'w-full max-w-[420px] rounded-[40px] shadow-[0_25px_50px_-12px_rgba(109,40,217,0.25),0_0_0_12px_#0f172a] h-[calc(100vh-4.5rem)] bg-bg-light flex flex-col relative overflow-hidden'
            : 'flex-1 flex flex-col min-w-0 min-h-screen bg-bg-light'
        }
      >
        {/* Mobile Frame Notch */}
        {isMobileShell && (
          <div className="w-[140px] h-[24px] bg-slate-900 rounded-b-[14px] absolute top-0 left-1/2 -translate-x-1/2 z-40 flex items-center justify-center pointer-events-none">
            <div className="w-12 h-1 bg-slate-700 rounded-full mt-0.5" />
          </div>
        )}

        {/* Header Bar */}
        <header
          className={`bg-white/95 backdrop-blur-xs border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shrink-0 ${
            isMobileShell ? 'pt-8 pb-3' : 'py-3.5'
          }`}
        >
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              RABU, 29 MEI 2026
            </span>
            <h1 className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
              Selamat pagi, {state.profile.name}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              aria-label="Buka pemberitahuan"
              className="relative p-2.5 rounded-xl bg-slate-100 hover:bg-brand-50 text-slate-600 hover:text-brand-700 transition min-h-[42px] min-w-[42px] flex items-center justify-center"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center tabular-nums">
                {notifications.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setProfileModalOpen(true)}
              aria-label="Pengaturan profil dan data demo"
              title="Pengaturan Profil / Reset Demo"
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-brand-50 text-slate-600 hover:text-brand-700 transition min-h-[42px] min-w-[42px] flex items-center justify-center"
            >
              <UserCog className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingTxId(null);
                setTxDraft(null);
                setTxModalOpen(true);
              }}
              aria-label="Tambah transaksi baru"
              className="px-3 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 text-xs font-bold min-h-[42px] min-w-[42px]"
            >
              <Plus className="w-5 h-5" />
              {!isMobileShell && (
                <span className="hidden sm:inline whitespace-nowrap">
                  Tambah Transaksi
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Main Scrollable Content */}
        <main
          ref={mainScrollRef}
          className={`flex-1 overflow-y-auto overflow-x-hidden w-full ${
            isMobileShell
              ? 'p-4 pb-24'
              : 'p-4 sm:p-6 lg:p-8 pb-24 lg:pb-10 max-w-6xl mx-auto'
          }`}
        >
          {activeTab === 'dashboard' && (
            <DashboardTab
              state={state}
              metrics={metrics}
              viewMode={viewMode}
              onSwitchTab={handleSwitchTab}
              onOpenProfileModal={() => setProfileModalOpen(true)}
            />
          )}

          {activeTab === 'transaksi' && (
            <TransactionsTab
              state={state}
              onOpenAddModal={() => {
                setEditingTxId(null);
                setTxDraft(null);
                setTxModalOpen(true);
              }}
              onEditTransaction={handleStartEditTransaction}
              onDeleteTransaction={handleDeleteTransaction}
            />
          )}

          {activeTab === 'laporan' && (
            <ReportsTab
              state={state}
              metrics={metrics}
              viewMode={viewMode}
              onShowToast={showToast}
            />
          )}

          {activeTab === 'anggaran' && (
            <BudgetTab
              state={state}
              viewMode={viewMode}
              onOpenBudgetModal={(preset) => {
                setBudgetPresetCat(preset);
                setBudgetModalOpen(true);
              }}
              onOpenSavingsModal={() => setSavingsModalOpen(true)}
            />
          )}

          {activeTab === 'ai' && (
            <AiAdvisorTab
              state={state}
              metrics={metrics}
              aiScore={aiScore}
              viewMode={viewMode}
              onAllocateSurplus={handleAllocateSurplus}
              onRecalculate={() =>
                showToast(
                  `Analisis selesai. Skor kesehatan finansialmu ${aiScore.finalScore}/100.`
                )
              }
            />
          )}
        </main>

        {/* Mobile Bottom Navigation Bar (Shown on Mobile Mode OR < lg screens) */}
        <nav
          aria-label="Navigasi bawah"
          className={`bg-white/95 backdrop-blur-xs border-t border-slate-200 px-2 py-1.5 grid grid-cols-5 items-center z-30 ${
            isMobileShell
              ? 'absolute bottom-0 left-0 right-0'
              : 'fixed bottom-0 left-0 right-0 lg:hidden'
          }`}
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const isAi = item.id === 'ai';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSwitchTab(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl transition min-h-[48px] ${
                  active
                    ? isAi
                      ? 'text-emerald-600'
                      : 'text-brand-600'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span
                  className={`text-[10px] whitespace-nowrap ${
                    active ? 'font-extrabold' : 'font-medium'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Non-blocking Toast */}
        {toastMsg && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-20 lg:bottom-6 right-4 left-4 md:left-auto md:max-w-sm bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl border border-emerald-400/30 z-50 flex items-center gap-2.5 text-xs font-semibold"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMsg}</span>
          </div>
        )}
      </div>

      {/* Modals & Drawers */}
      <TransactionModal
        open={txModalOpen}
        isEditing={editingTxId !== null}
        initialDraft={txDraft}
        onClose={() => {
          setTxModalOpen(false);
          setEditingTxId(null);
          setTxDraft(null);
        }}
        onSubmit={handleSubmitTransaction}
      />

      <AnomalyModal
        amount={pendingAnomaly ? pendingAnomaly.amount : null}
        merchant={pendingAnomaly ? pendingAnomaly.merchant : ''}
        reason={pendingAnomaly?.reason}
        onConfirmWajar={handleConfirmAnomalyWajar}
        onEdit={handleEditAnomaly}
      />

      <BudgetModal
        open={budgetModalOpen}
        presetCategory={budgetPresetCat}
        budgets={state.budgets}
        onClose={() => setBudgetModalOpen(false)}
        onSave={handleSaveBudget}
        onDelete={handleDeleteBudget}
      />

      <SavingsModal
        open={savingsModalOpen}
        targetTitle={state.savingsTarget.title}
        onClose={() => setSavingsModalOpen(false)}
        onSubmit={handleAddSavings}
      />

      <ProfileModal
        open={profileModalOpen}
        profile={state.profile}
        onClose={() => setProfileModalOpen(false)}
        onSave={handleSaveProfile}
        onResetDemo={handleResetDemo}
      />

      <NotificationDrawer
        open={notifOpen}
        notifications={notifications}
        onClose={() => setNotifOpen(false)}
      />
    </div>
  );
}
