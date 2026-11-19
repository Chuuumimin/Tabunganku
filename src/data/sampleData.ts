import type {
  AppState,
  CategoryName,
  ReportPeriod,
  ReportPeriodDataset,
} from '../types/finance';

export const STORAGE_KEY = 'tabunganku_state_v1';

export const CATEGORY_OPTIONS: CategoryName[] = [
  'Makan & Minum',
  'Transportasi',
  'Tagihan Rumah',
  'Belanja',
  'Hiburan & Langganan',
  'Pendapatan',
  'Lainnya',
];

export const BUDGET_CATEGORY_OPTIONS: CategoryName[] = [
  'Makan & Minum',
  'Transportasi',
  'Tagihan Rumah',
  'Belanja',
  'Hiburan & Langganan',
  'Lainnya',
];

export const SAMPLE_DATA: AppState = {
  profile: {
    name: 'Andi',
    initialBalance: 8620500,
    targetSavingsRatio: 30,
  },
  savingsTarget: {
    title: 'Dana Darurat',
    currentAmount: 9200000,
    targetAmount: 15000000,
    targetDate: 'September 2026',
  },
  budgets: [
    { category: 'Makan & Minum', limit: 2500000 },
    { category: 'Transportasi', limit: 1200000 },
    { category: 'Tagihan Rumah', limit: 1500000 },
    { category: 'Belanja', limit: 1000000 },
  ],
  monthlyHistory: [
    { month: 'Des', income: 8500000, expense: 4800000 },
    { month: 'Jan', income: 9000000, expense: 5200000 },
    { month: 'Feb', income: 8800000, expense: 4900000 },
    { month: 'Mar', income: 9200000, expense: 5100000 },
    { month: 'Apr', income: 9100000, expense: 5300000 },
    { month: 'Mei', income: 9500000, expense: 5640000 },
  ],
  transactions: [
    {
      id: 1,
      type: 'pengeluaran',
      merchant: 'Kopi Kenangan',
      category: 'Makan & Minum',
      amount: 38000,
      date: '2026-05-29',
      time: '09:42',
    },
    {
      id: 2,
      type: 'pemasukan',
      merchant: 'Gaji Bulanan',
      category: 'Pendapatan',
      amount: 9500000,
      date: '2026-05-28',
      time: '08:15',
    },
    {
      id: 3,
      type: 'pengeluaran',
      merchant: 'Grab Indonesia',
      category: 'Transportasi',
      amount: 46500,
      date: '2026-05-27',
      time: '19:20',
    },
    {
      id: 4,
      type: 'pengeluaran',
      merchant: 'Tokopedia',
      category: 'Belanja',
      amount: 324000,
      date: '2026-05-26',
      time: '14:05',
    },
    {
      id: 5,
      type: 'pengeluaran',
      merchant: 'Netflix',
      category: 'Hiburan & Langganan',
      amount: 186000,
      date: '2026-05-25',
      time: '10:00',
      isRecurring: true,
    },
    {
      id: 6,
      type: 'pengeluaran',
      merchant: 'Spotify',
      category: 'Hiburan & Langganan',
      amount: 54990,
      date: '2026-05-12',
      time: '11:30',
      isRecurring: true,
    },
    {
      id: 7,
      type: 'pengeluaran',
      merchant: 'Indihome Internet',
      category: 'Tagihan Rumah',
      amount: 401000,
      date: '2026-05-05',
      time: '09:00',
      isRecurring: true,
    },
    {
      id: 8,
      type: 'pengeluaran',
      merchant: 'Resto Sushi Tei',
      category: 'Makan & Minum',
      amount: 450000,
      date: '2026-05-20',
      time: '19:30',
    },
    {
      id: 9,
      type: 'pengeluaran',
      merchant: 'Bensin Pertamax',
      category: 'Transportasi',
      amount: 250000,
      date: '2026-05-18',
      time: '16:15',
    },
    {
      id: 10,
      type: 'pengeluaran',
      merchant: 'Listrik PLN',
      category: 'Tagihan Rumah',
      amount: 719000,
      date: '2026-05-02',
      time: '07:30',
    },
    {
      id: 11,
      type: 'pengeluaran',
      merchant: 'Supermarket Hero',
      category: 'Belanja',
      amount: 626000,
      date: '2026-05-15',
      time: '18:20',
    },
  ],
  subscriptions: [
    {
      id: 101,
      merchant: 'Netflix',
      category: 'Hiburan & Langganan',
      amount: 186000,
      nextBillDate: '25 Jun 2026',
      active: true,
    },
    {
      id: 102,
      merchant: 'Spotify',
      category: 'Hiburan & Langganan',
      amount: 54990,
      nextBillDate: '12 Jun 2026',
      active: true,
    },
    {
      id: 103,
      merchant: 'Internet Indihome',
      category: 'Tagihan Rumah',
      amount: 401000,
      nextBillDate: '05 Jun 2026',
      active: true,
    },
  ],
  surplusAllocated: false,
};

export const REPORT_PERIOD_DATA: Record<
  Exclude<ReportPeriod, 'bulanini'>,
  ReportPeriodDataset
> = {
  '7hari': {
    netCashflow: 645000,
    netGrowth: '+8,5% vs minggu lalu',
    avgDaily: 142000,
    avgGrowth: '-11,2% vs minggu lalu',
    projectedSaldo: 12850000,
    projectionSub: 'Proyeksi akhir minggu',
    barTitle: 'Tren Pemasukan vs Pengeluaran Harian',
    barSubtitle: '7 Hari Terakhir (Sen - Min)',
    barItems: [
      { label: 'Sen', inc: 500000, exp: 120000 },
      { label: 'Sel', inc: 0, exp: 95000 },
      { label: 'Rab', inc: 0, exp: 38000 },
      { label: 'Kam', inc: 9500000, exp: 250000 },
      { label: 'Jum', inc: 0, exp: 180000 },
      { label: 'Sab', inc: 0, exp: 210000 },
      { label: 'Min', inc: 0, exp: 101000 },
    ],
    donutSubtitle: 'Berdasarkan kategori 7 hari terakhir',
    donutTotal: 'Rp994rb',
    donutItems: [
      { cat: 'Makan & Minum', amount: 437360, pct: 44, color: '#7C3AED' },
      { cat: 'Transportasi', amount: 238560, pct: 24, color: '#10B981' },
      { cat: 'Belanja', amount: 178920, pct: 18, color: '#F59E0B' },
      { cat: 'Lainnya', amount: 139160, pct: 14, color: '#64748B' },
    ],
    achieveTitle: 'Pengeluaran harian turun 11,2% minggu ini!',
    achieveDesc:
      'Kamu berhasil menghemat Rp125.000 dibanding 7 hari sebelumnya. Pertahankan pola konsumsi positif ini!',
  },
  '6bulan': {
    netCashflow: 19420000,
    netGrowth: '+15,8% vs 6 bln lalu',
    avgDaily: 176500,
    avgGrowth: '-3,4% vs 6 bln lalu',
    projectedSaldo: 24800000,
    projectionSub: 'Proyeksi 6 bln mendatang',
    barTitle: 'Tren Arus Kas 6 Bulan Terakhir',
    barSubtitle: 'Des 2025 - Mei 2026',
    barItems: [
      { label: 'Des', inc: 8500000, exp: 4800000 },
      { label: 'Jan', inc: 9000000, exp: 5200000 },
      { label: 'Feb', inc: 8800000, exp: 4900000 },
      { label: 'Mar', inc: 9200000, exp: 5100000 },
      { label: 'Apr', inc: 9100000, exp: 5300000 },
      { label: 'Mei', inc: 9500000, exp: 5640000 },
    ],
    donutSubtitle: 'Komposisi kumulatif 6 bulan',
    donutTotal: 'Rp31,94jt',
    donutItems: [
      { cat: 'Makan & Minum', amount: 10220800, pct: 32, color: '#7C3AED' },
      { cat: 'Tagihan Rumah', amount: 6707400, pct: 21, color: '#F59E0B' },
      { cat: 'Belanja', amount: 5749200, pct: 18, color: '#F43F5E' },
      { cat: 'Transportasi', amount: 4791000, pct: 15, color: '#10B981' },
      { cat: 'Lainnya', amount: 4471600, pct: 14, color: '#64748B' },
    ],
    achieveTitle: 'Surplus 6 bulan berturut-turut!',
    achieveDesc:
      'Akumulasi tabunganmu bertambah Rp19.420.000 selama 6 bulan terakhir tanpa terjadi masalah defisit kas.',
  },
  '1tahun': {
    netCashflow: 36850000,
    netGrowth: '+22,4% YoY',
    avgDaily: 181200,
    avgGrowth: '-4,1% YoY',
    projectedSaldo: 42500000,
    projectionSub: 'Proyeksi tahunan',
    barTitle: 'Performa Keuangan 12 Bulan (YoY)',
    barSubtitle: 'Jun 2025 - Mei 2026',
    barItems: [
      { label: 'Jun', inc: 8400000, exp: 4600000 },
      { label: 'Jul', inc: 8500000, exp: 5800000, note: 'Tahun Ajaran' },
      { label: 'Agu', inc: 8600000, exp: 4700000 },
      { label: 'Sep', inc: 8800000, exp: 4800000 },
      { label: 'Okt', inc: 8900000, exp: 4900000 },
      { label: 'Nov', inc: 9000000, exp: 5000000 },
      { label: 'Des', inc: 9500000, exp: 6200000, note: 'Liburan' },
      { label: 'Jan', inc: 9000000, exp: 5200000 },
      { label: 'Feb', inc: 8800000, exp: 4900000 },
      { label: 'Mar', inc: 9200000, exp: 5100000 },
      { label: 'Apr', inc: 9600000, exp: 6400000, note: 'Hari Raya' },
      { label: 'Mei', inc: 9500000, exp: 5640000 },
    ],
    donutSubtitle: 'Komposisi pengeluaran 1 tahun penuh',
    donutTotal: 'Rp66,1jt',
    donutItems: [
      { cat: 'Makan & Minum', amount: 21152000, pct: 32, color: '#7C3AED' },
      { cat: 'Tagihan Rumah', amount: 13220000, pct: 20, color: '#F59E0B' },
      { cat: 'Belanja Musiman', amount: 13220000, pct: 20, color: '#F43F5E' },
      { cat: 'Transportasi', amount: 9915000, pct: 15, color: '#10B981' },
      { cat: 'Lainnya', amount: 8593000, pct: 13, color: '#64748B' },
    ],
    achieveTitle: 'Target Dana Darurat tercapai 61%!',
    achieveDesc:
      'Dalam setahun terakhir, rasio tabungan rata-rata berada di angka 34,2% dan beban langganan pasif berhasil ditekan 14%.',
  },
};

export function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(SAMPLE_DATA);
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed.profile || !Array.isArray(parsed.transactions)) {
      return structuredClone(SAMPLE_DATA);
    }
    return parsed;
  } catch {
    return structuredClone(SAMPLE_DATA);
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues
  }
}

export function suggestCategoryByMerchant(merchantName: string): CategoryName | null {
  const text = merchantName.toLowerCase();
  if (!text.trim()) return null;

  if (
    text.includes('kopi') ||
    text.includes('resto') ||
    text.includes('makan') ||
    text.includes('cafe') ||
    text.includes('sushi') ||
    text.includes('warung') ||
    text.includes('gofood') ||
    text.includes('grabfood')
  ) {
    return 'Makan & Minum';
  }
  if (
    text.includes('grab') ||
    text.includes('gojek') ||
    text.includes('bensin') ||
    text.includes('parkir') ||
    text.includes('pertamax') ||
    text.includes('tol')
  ) {
    return 'Transportasi';
  }
  if (
    text.includes('pln') ||
    text.includes('listrik') ||
    text.includes('indihome') ||
    text.includes('pdam') ||
    text.includes('internet') ||
    text.includes('kos')
  ) {
    return 'Tagihan Rumah';
  }
  if (
    text.includes('netflix') ||
    text.includes('spotify') ||
    text.includes('bioskop') ||
    text.includes('youtube')
  ) {
    return 'Hiburan & Langganan';
  }
  if (
    text.includes('tokopedia') ||
    text.includes('shopee') ||
    text.includes('mall') ||
    text.includes('supermarket') ||
    text.includes('hero') ||
    text.includes('indomaret')
  ) {
    return 'Belanja';
  }
  if (
    text.includes('gaji') ||
    text.includes('bonus') ||
    text.includes('transfer') ||
    text.includes('freelance')
  ) {
    return 'Pendapatan';
  }
  return null;
}
