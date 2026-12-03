import type { AppState, CategoryName } from '../types/finance';

const BACKUP_FORMAT = 'tabunganku-backup';
const BACKUP_VERSION = 1;

const categories = new Set<CategoryName>([
  'Makan & Minum',
  'Transportasi',
  'Tagihan Rumah',
  'Belanja',
  'Hiburan & Langganan',
  'Pendapatan',
  'Lainnya',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isAppState(value: unknown): value is AppState {
  if (!isRecord(value) || !isRecord(value.profile) || !isRecord(value.savingsTarget)) {
    return false;
  }

  const { profile, savingsTarget } = value;
  if (
    typeof profile.name !== 'string' ||
    !isFiniteNumber(profile.initialBalance) ||
    !isFiniteNumber(profile.targetSavingsRatio) ||
    typeof savingsTarget.title !== 'string' ||
    !isFiniteNumber(savingsTarget.currentAmount) ||
    !isFiniteNumber(savingsTarget.targetAmount) ||
    typeof savingsTarget.targetDate !== 'string' ||
    !Array.isArray(value.budgets) ||
    !Array.isArray(value.monthlyHistory) ||
    !Array.isArray(value.transactions) ||
    !Array.isArray(value.subscriptions)
  ) {
    return false;
  }

  const validBudgets = value.budgets.every(
    (item) => isRecord(item) && categories.has(item.category as CategoryName) && isFiniteNumber(item.limit)
  );
  const validHistory = value.monthlyHistory.every(
    (item) =>
      isRecord(item) &&
      typeof item.month === 'string' &&
      isFiniteNumber(item.income) &&
      isFiniteNumber(item.expense)
  );
  const validTransactions = value.transactions.every(
    (item) =>
      isRecord(item) &&
      isFiniteNumber(item.id) &&
      (item.type === 'pemasukan' || item.type === 'pengeluaran') &&
      typeof item.merchant === 'string' &&
      categories.has(item.category as CategoryName) &&
      isFiniteNumber(item.amount) &&
      typeof item.date === 'string' &&
      typeof item.time === 'string'
  );
  const validSubscriptions = value.subscriptions.every(
    (item) =>
      isRecord(item) &&
      isFiniteNumber(item.id) &&
      typeof item.merchant === 'string' &&
      categories.has(item.category as CategoryName) &&
      isFiniteNumber(item.amount) &&
      typeof item.nextBillDate === 'string' &&
      typeof item.active === 'boolean'
  );

  return validBudgets && validHistory && validTransactions && validSubscriptions;
}

export function downloadBackup(state: AppState): void {
  const backup = {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data: state,
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `tabunganku-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export async function readBackup(file: File): Promise<AppState> {
  const parsed: unknown = JSON.parse(await file.text());
  if (
    !isRecord(parsed) ||
    parsed.format !== BACKUP_FORMAT ||
    parsed.version !== BACKUP_VERSION ||
    !isAppState(parsed.data)
  ) {
    throw new Error('File bukan backup Tabunganku yang valid atau versinya tidak didukung.');
  }
  return parsed.data;
}
