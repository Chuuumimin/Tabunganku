import { REPORT_PERIOD_DATA } from '../data/sampleData';
import type {
  AiScoreBreakdown,
  AppState,
  CalculatedMetrics,
  CategoryName,
  NotificationItem,
  ReportBarItem,
  ReportDonutItem,
  ReportPeriod,
  ReportPeriodDataset,
} from '../types/finance';

export function formatRp(amount: number): string {
  const isNegative = amount < 0;
  const formatted = new Intl.NumberFormat('id-ID').format(Math.abs(Math.round(amount)));
  return `${isNegative ? '-' : ''}Rp${formatted}`;
}

export function formatCompactRp(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);
  if (abs >= 1_000_000) {
    return `${sign}Rp${(abs / 1_000_000).toFixed(2).replace('.', ',')}jt`;
  }
  if (abs >= 1_000) {
    return `${sign}Rp${Math.round(abs / 1_000)}rb`;
  }
  return formatRp(amount);
}

export function calculateMetrics(state: AppState): CalculatedMetrics {
  let totalIncome = 0;
  let totalExpense = 0;

  for (const tx of state.transactions) {
    if (tx.type === 'pemasukan') {
      totalIncome += tx.amount;
    } else {
      totalExpense += tx.amount;
    }
  }

  const currentSaldo = state.profile.initialBalance + totalIncome - totalExpense;
  const netCashflow = totalIncome - totalExpense;
  const savingRatio =
    totalIncome > 0 ? Number(((netCashflow / totalIncome) * 100).toFixed(1)) : 0;

  return {
    totalIncome,
    totalExpense,
    currentSaldo,
    netCashflow,
    savingRatio,
  };
}

export function getSpentByCategory(state: AppState): Record<string, number> {
  const map: Record<string, number> = {};
  for (const tx of state.transactions) {
    if (tx.type === 'pengeluaran') {
      map[tx.category] = (map[tx.category] || 0) + tx.amount;
    }
  }
  return map;
}

export function detectSpendingAnomaly(
  state: AppState,
  category: CategoryName,
  amount: number,
  excludeTxId?: number
): { isAnomaly: boolean; categoryAvg: number; reason: string } {
  const categoryExpenses = state.transactions.filter(
    (t) =>
      t.type === 'pengeluaran' &&
      t.category === category &&
      t.id !== excludeTxId
  );

  const categoryAvg =
    categoryExpenses.length > 0
      ? Math.round(
          categoryExpenses.reduce((sum, t) => sum + t.amount, 0) /
            categoryExpenses.length
        )
      : 0;

  if (amount > 1_000_000) {
    return {
      isAnomaly: true,
      categoryAvg,
      reason:
        categoryAvg > 0
          ? `Nominal ${formatRp(amount)} melebihi batas wajar Rp1.000.000 dan di atas rata-rata ${category} (${formatRp(categoryAvg)}).`
          : `Nominal ${formatRp(amount)} melebihi ambang batas transaksi tunggal Rp1.000.000.`,
    };
  }

  if (categoryExpenses.length >= 2 && amount >= 250_000 && amount > categoryAvg * 2.5) {
    return {
      isAnomaly: true,
      categoryAvg,
      reason: `Nominal ${formatRp(amount)} lebih dari 2,5x rata-rata histori kategori ${category} (${formatRp(categoryAvg)}).`,
    };
  }

  return { isAnomaly: false, categoryAvg, reason: '' };
}

function getWeeklyBarsFromTransactions(state: AppState): ReportBarItem[] {
  const weeks: ReportBarItem[] = [
    { label: 'M-1', inc: 0, exp: 0 },
    { label: 'M-2', inc: 0, exp: 0 },
    { label: 'M-3', inc: 0, exp: 0 },
    { label: 'M-4', inc: 0, exp: 0 },
  ];

  for (const tx of state.transactions) {
    const parts = tx.date.split('-');
    const day = parseInt(parts[2] || '1', 10);
    let weekIdx = 0;
    if (day >= 22) weekIdx = 3;
    else if (day >= 15) weekIdx = 2;
    else if (day >= 8) weekIdx = 1;

    if (tx.type === 'pemasukan') {
      weeks[weekIdx].inc += tx.amount;
    } else {
      weeks[weekIdx].exp += tx.amount;
    }
  }

  return weeks;
}

export function buildReportPeriodDataset(
  period: ReportPeriod,
  state: AppState,
  metrics: CalculatedMetrics
): ReportPeriodDataset {
  if (period !== 'bulanini') {
    const base = REPORT_PERIOD_DATA[period];
    if (period === '6bulan' || period === '1tahun') {
      const updatedBars = base.barItems.map((item, idx) =>
        idx === base.barItems.length - 1
          ? { ...item, inc: metrics.totalIncome, exp: metrics.totalExpense }
          : item
      );
      return { ...base, barItems: updatedBars };
    }
    return base;
  }

  const catExpenses = getSpentByCategory(state);
  const colors = ['#7C3AED', '#F59E0B', '#F43F5E', '#10B981', '#64748B', '#6366F1'];
  const donutItems: ReportDonutItem[] = Object.entries(catExpenses)
    .sort((a, b) => b[1] - a[1])
    .map(([cat, amount], index) => ({
      cat,
      amount,
      pct: metrics.totalExpense > 0 ? Math.round((amount / metrics.totalExpense) * 100) : 0,
      color: colors[index % colors.length],
    }));

  const weeklyBars = getWeeklyBarsFromTransactions(state);

  return {
    netCashflow: metrics.netCashflow,
    netGrowth: metrics.netCashflow >= 0 ? 'Surplus bulan ini' : 'Defisit bulan ini',
    avgDaily: Math.round(metrics.totalExpense / 30),
    avgGrowth: 'Estimasi 30 hari',
    projectedSaldo: metrics.currentSaldo + (metrics.netCashflow > 0 ? metrics.netCashflow : 0),
    projectionSub: 'Proyeksi 30 hr lagi',
    barTitle: 'Tren Pemasukan vs Pengeluaran Bulan Ini',
    barSubtitle: 'Bulan Mei 2026 (Minggu 1 - 4 · Real-time)',
    barItems: weeklyBars,
    donutSubtitle: 'Berdasarkan transaksi bulan ini',
    donutTotal: formatCompactRp(metrics.totalExpense),
    donutItems:
      donutItems.length > 0
        ? donutItems
        : [{ cat: 'Belum ada pengeluaran', amount: 0, pct: 100, color: '#CBD5E1' }],
    achieveTitle: `Rasio tabunganmu di angka ${String(metrics.savingRatio).replace('.', ',')}%!`,
    achieveDesc:
      metrics.netCashflow >= 0
        ? `Arus kas bersih positif sebesar ${formatRp(metrics.netCashflow)}. Pertahankan ritme finansial ini!`
        : `Pengeluaran melebihi pemasukan sebesar ${formatRp(Math.abs(metrics.netCashflow))}. Evaluasi ulang kategori terbesar.`,
  };
}

export function calculateAiScore(
  state: AppState,
  metrics: CalculatedMetrics
): AiScoreBreakdown {
  const ratioScore = Math.min(
    30,
    Math.max(
      0,
      Math.round((metrics.savingRatio / Math.max(1, state.profile.targetSavingsRatio)) * 30)
    )
  );

  const spentMap = getSpentByCategory(state);
  let overBudgetCount = 0;
  let nearBudgetCount = 0;
  for (const b of state.budgets) {
    const spent = spentMap[b.category] || 0;
    const pct = b.limit > 0 ? (spent / b.limit) * 100 : 0;
    if (pct >= 100) overBudgetCount++;
    else if (pct >= 80) nearBudgetCount++;
  }
  const budgetScore = Math.max(10, 30 - overBudgetCount * 6 - nearBudgetCount * 2);

  const burnRate = Math.max(1, Math.round(metrics.totalExpense / 30));
  const runwayDays =
    metrics.currentSaldo > 0 ? Math.min(365, Math.round(metrics.currentSaldo / burnRate)) : 0;
  const runwayScore = Math.min(25, Math.round((runwayDays / 30) * 25));

  const recurringTotal = state.subscriptions
    .filter((s) => s.active)
    .reduce((acc, s) => acc + s.amount, 0);
  const subRatio = metrics.totalIncome > 0 ? recurringTotal / metrics.totalIncome : 0;
  const subScore = subRatio < 0.08 ? 12 : subRatio < 0.15 ? 8 : 5;

  const finalScore = Math.min(100, Math.max(0, ratioScore + budgetScore + runwayScore + subScore));

  let label = 'Sangat Baik';
  if (finalScore < 40) label = 'Perlu Perhatian';
  else if (finalScore < 70) label = 'Cukup';
  else if (finalScore < 85) label = 'Baik';

  return {
    ratioScore,
    budgetScore,
    runwayScore,
    subScore,
    finalScore,
    label,
    runwayDays,
    burnRate,
  };
}

export function generateNotifications(
  state: AppState,
  metrics: CalculatedMetrics,
  aiScore: AiScoreBreakdown
): NotificationItem[] {
  const items: NotificationItem[] = [];
  const spentMap = getSpentByCategory(state);

  const anomalyTxs = state.transactions.filter((t) => t.isAnomaly);
  if (anomalyTxs.length > 0) {
    const latest = anomalyTxs[0];
    items.push({
      id: `anomaly-${latest.id}`,
      tone: 'amber',
      title: `Transaksi Anomali Tercatat: ${latest.merchant}`,
      description: `Nominal ${formatRp(latest.amount)} pada kategori ${latest.category} ditandai sebagai anomali.`,
    });
  }

  for (const budget of state.budgets) {
    const spent = spentMap[budget.category] || 0;
    const pct = budget.limit > 0 ? Math.round((spent / budget.limit) * 100) : 0;
    if (pct >= 80) {
      items.push({
        id: `budget-${budget.category}`,
        tone: 'amber',
        title: `Anggaran ${budget.category} Mencapai ${pct}%`,
        description: `Pengeluaran saat ini ${formatRp(spent)} dari batas ${formatRp(budget.limit)}.`,
      });
    }
  }

  if (items.length === 0) {
    items.push({
      id: 'budget-safe',
      tone: 'amber',
      title: 'Semua Anggaran Masih Dalam Batas Aman',
      description: 'Belum ada kategori yang melewati 80% batas anggaran bulananmu.',
    });
  }

  const nextSub = state.subscriptions[0];
  if (nextSub) {
    items.push({
      id: `sub-${nextSub.id}`,
      tone: 'purple',
      title: `Tagihan ${nextSub.merchant} Jatuh Tempo ${nextSub.nextBillDate}`,
      description: `Nominal ${formatRp(nextSub.amount)} akan otomatis memotong perkiraan saldo.`,
    });
  }

  items.push({
    id: 'ai-score',
    tone: 'emerald',
    title: `Skor Kesehatan Finansial: ${aiScore.finalScore}/100`,
    description: `Rasio tabungan bulananmu ${String(metrics.savingRatio).replace('.', ',')}% (target ${state.profile.targetSavingsRatio}%).`,
  });

  return items;
}

export function exportTransactionsCsv(
  state: AppState,
  period: ReportPeriod,
  metrics: CalculatedMetrics
): void {
  const lines: string[] = [
    `Laporan Keuangan Tabunganku - Periode: ${period}`,
    `Nama Profil,${state.profile.name}`,
    `Total Saldo Saat Ini,${metrics.currentSaldo}`,
    `Total Pemasukan,${metrics.totalIncome}`,
    `Total Pengeluaran,${metrics.totalExpense}`,
    `Arus Kas Bersih,${metrics.netCashflow}`,
    `Rasio Tabungan (%),${metrics.savingRatio}`,
    '',
    'ID,Tipe,Merchant,Kategori,Nominal,Tanggal,Waktu,Anomali',
  ];

  const sorted = [...state.transactions].sort((a, b) =>
    b.date.localeCompare(a.date)
  );

  for (const t of sorted) {
    lines.push(
      `${t.id},${t.type},"${t.merchant.replace(/"/g, '""')}","${t.category}",${t.amount},${t.date},${t.time},${t.isAnomaly ? 'Ya' : 'Tidak'}`
    );
  }

  const csvContent = '\uFEFF' + lines.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.setAttribute('href', url);
  a.setAttribute('download', `Laporan_Tabunganku_${period}.csv`);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
}
