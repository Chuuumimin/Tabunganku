export type TabId = 'dashboard' | 'transaksi' | 'laporan' | 'anggaran' | 'ai';

export type TransactionType = 'pemasukan' | 'pengeluaran';

export type TransactionFilterType = 'semua' | TransactionType;

export type ReportPeriod = '7hari' | 'bulanini' | '6bulan' | '1tahun';

export type ViewMode = 'desktop' | 'mobile';

export type CategoryName =
  | 'Makan & Minum'
  | 'Transportasi'
  | 'Tagihan Rumah'
  | 'Belanja'
  | 'Hiburan & Langganan'
  | 'Pendapatan'
  | 'Lainnya';

export interface UserProfile {
  name: string;
  initialBalance: number;
  targetSavingsRatio: number;
}

export interface SavingsTarget {
  title: string;
  currentAmount: number;
  targetAmount: number;
  targetDate: string;
}

export interface BudgetItem {
  category: CategoryName;
  limit: number;
}

export interface MonthlyCashflow {
  month: string;
  income: number;
  expense: number;
}

export interface Transaction {
  id: number;
  type: TransactionType;
  merchant: string;
  category: CategoryName;
  amount: number;
  date: string;
  time: string;
  isRecurring?: boolean;
  isAnomaly?: boolean;
}

export interface SubscriptionItem {
  id: number;
  merchant: string;
  category: CategoryName;
  amount: number;
  nextBillDate: string;
  active: boolean;
}

export interface AppState {
  profile: UserProfile;
  savingsTarget: SavingsTarget;
  budgets: BudgetItem[];
  monthlyHistory: MonthlyCashflow[];
  transactions: Transaction[];
  subscriptions: SubscriptionItem[];
  surplusAllocated?: boolean;
}

export interface CalculatedMetrics {
  totalIncome: number;
  totalExpense: number;
  currentSaldo: number;
  netCashflow: number;
  savingRatio: number;
}

export interface ReportBarItem {
  label: string;
  inc: number;
  exp: number;
  note?: string;
}

export interface ReportDonutItem {
  cat: string;
  amount: number;
  pct: number;
  color: string;
}

export interface ReportPeriodDataset {
  netCashflow: number;
  netGrowth: string;
  avgDaily: number;
  avgGrowth: string;
  projectedSaldo: number;
  projectionSub: string;
  barTitle: string;
  barSubtitle: string;
  barItems: ReportBarItem[];
  donutSubtitle: string;
  donutTotal: string;
  donutItems: ReportDonutItem[];
  achieveTitle: string;
  achieveDesc: string;
}

export interface AiScoreBreakdown {
  ratioScore: number;
  budgetScore: number;
  runwayScore: number;
  subScore: number;
  finalScore: number;
  label: string;
  runwayDays: number;
  burnRate: number;
}

export interface NotificationItem {
  id: string;
  tone: 'amber' | 'purple' | 'emerald';
  title: string;
  description: string;
}
