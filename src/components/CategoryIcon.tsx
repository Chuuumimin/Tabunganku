import {
  ArrowDownLeft,
  Car,
  Home,
  ShoppingBag,
  Tag,
  Tv,
  Utensils,
} from 'lucide-react';
import type { CategoryName, TransactionType } from '../types/finance';

interface CategoryIconProps {
  category: CategoryName;
  type?: TransactionType;
  className?: string;
}

export function CategoryIcon({ category, type, className = 'w-4 h-4' }: CategoryIconProps) {
  if (type === 'pemasukan' || category === 'Pendapatan') {
    return <ArrowDownLeft className={className} />;
  }
  switch (category) {
    case 'Makan & Minum':
      return <Utensils className={className} />;
    case 'Transportasi':
      return <Car className={className} />;
    case 'Tagihan Rumah':
      return <Home className={className} />;
    case 'Belanja':
      return <ShoppingBag className={className} />;
    case 'Hiburan & Langganan':
      return <Tv className={className} />;
    default:
      return <Tag className={className} />;
  }
}

export function getCategoryIconBg(category: CategoryName, type?: TransactionType): string {
  if (type === 'pemasukan' || category === 'Pendapatan') {
    return 'bg-emerald-50 text-emerald-600';
  }
  switch (category) {
    case 'Makan & Minum':
      return 'bg-brand-50 text-brand-600';
    case 'Transportasi':
      return 'bg-teal-50 text-teal-600';
    case 'Tagihan Rumah':
      return 'bg-amber-50 text-amber-600';
    case 'Belanja':
      return 'bg-rose-50 text-rose-600';
    case 'Hiburan & Langganan':
      return 'bg-indigo-50 text-indigo-600';
    default:
      return 'bg-slate-100 text-slate-600';
  }
}
