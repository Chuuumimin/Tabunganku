import { useRef, useState } from 'react';
import { Cloud, Download, ShieldCheck, Sparkles, Upload, X } from 'lucide-react';
import { loadInitialState, saveState } from '../data/sampleData';
import { downloadBackup, readBackup } from '../utils/backup';
import type { AppState } from '../types/finance';

const checkoutUrl = import.meta.env.VITE_PREMIUM_CHECKOUT_URL as string | undefined;

export function AccountTools() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const exportData = () => {
    downloadBackup(loadInitialState());
    setMessage('Backup berhasil diunduh. Simpan file ini dengan aman untuk dipindahkan ke perangkat lain.');
  };

  const importData = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setMessage('');
    try {
      const restored: AppState = await readBackup(file);
      const confirmed = window.confirm(
        'Impor ini akan mengganti data Tabunganku di perangkat ini. Pastikan data sekarang sudah dicadangkan. Lanjutkan?'
      );
      if (!confirmed) return;
      saveState(restored);
      setMessage('Backup berhasil dipulihkan. Memuat ulang aplikasi…');
      window.setTimeout(() => window.location.reload(), 500);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Backup gagal dibaca.');
    } finally {
      setBusy(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Buka backup, sinkronisasi perangkat, dan paket Pro"
        className="fixed right-3 bottom-20 lg:bottom-4 z-40 flex items-center gap-2 rounded-full bg-slate-900 px-4 py-3 text-xs font-bold text-white shadow-xl ring-1 ring-white/20 transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-brand-600"
      >
        <Cloud className="h-4 w-4 text-emerald-300" />
        Data &amp; Pro
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
          role="presentation"
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="account-tools-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-7"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-brand-700">Privasi dan paket</span>
                <h2 id="account-tools-title" className="mt-1 text-xl font-extrabold text-slate-900">Data lintas perangkat &amp; Tabunganku Pro</h2>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Tutup" className="rounded-xl p-2 text-slate-500 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                <div>
                  <h3 className="font-bold text-slate-900">Pindahkan data secara privat</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700">Data saat ini tersimpan di browser perangkat ini. Ekspor backup JSON, pindahkan file dengan cara yang aman, lalu impor di perangkat lain. Ini adalah transfer manual—belum ada sinkronisasi cloud otomatis.</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={exportData} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-800">
                      <Download className="h-4 w-4" /> Ekspor backup
                    </button>
                    <button type="button" disabled={busy} onClick={() => fileInput.current?.click()} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50">
                      <Upload className="h-4 w-4" /> {busy ? 'Mengimpor…' : 'Impor backup'}
                    </button>
                    <input ref={fileInput} type="file" accept="application/json,.json" className="hidden" onChange={(event) => void importData(event.target.files?.[0])} />
                  </div>
                  <p className="mt-2 text-[11px] text-slate-600">Impor mengganti data lokal perangkat ini. File backup berisi data keuangan pribadi—jangan bagikan secara publik.</p>
                </div>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 p-4">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Gratis · Rp0</span>
                <h3 className="mt-1 text-lg font-extrabold text-slate-900">Mulai mengatur uang</h3>
                <ul className="mt-3 space-y-2 text-xs text-slate-700">
                  <li>✓ Pencatatan transaksi dan anggaran</li>
                  <li>✓ Dashboard, laporan, dan AI Advisor dasar</li>
                  <li>✓ Ekspor/impor backup manual lintas perangkat</li>
                </ul>
              </article>
              <article className="rounded-2xl border-2 border-brand-500 bg-brand-50/50 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-700">Pro · rencana harga</span>
                  <Sparkles className="h-4 w-4 text-brand-600" />
                </div>
                <h3 className="mt-1 text-lg font-extrabold text-slate-900">Rp19.900 <span className="text-xs font-semibold text-slate-500">/ bulan</span></h3>
                <ul className="mt-3 space-y-2 text-xs text-slate-700">
                  <li>✦ Sinkronisasi cloud otomatis multi-device</li>
                  <li>✦ Insight dan laporan lanjutan</li>
                  <li>✦ Anggaran bersama keluarga</li>
                </ul>
                {checkoutUrl ? (
                  <a href={checkoutUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-3 py-2 text-xs font-bold text-white hover:bg-brand-800">
                    <Sparkles className="h-4 w-4" /> Lanjut ke pembayaran
                  </a>
                ) : (
                  <p className="mt-4 rounded-xl bg-white p-3 text-[11px] leading-relaxed text-slate-600">Checkout belum terhubung. Atur <code>VITE_PREMIUM_CHECKOUT_URL</code> setelah memilih penyedia pembayaran. Paket Pro dan sinkronisasi cloud masih berupa rencana—jangan memungut pembayaran sebelum checkout, verifikasi langganan, backend akun, dan sync aman tersedia.</p>
                )}
              </article>
            </div>
            <p className="mt-4 text-[11px] leading-relaxed text-slate-500">Harga Pro adalah placeholder untuk validasi model bisnis, bukan penawaran pembayaran aktif. Tautan checkout eksternal saja tidak mengaktifkan langganan atau fitur berbayar; verifikasi entitlement harus dilakukan di server.</p>
            {message && <p role="status" className="mt-3 rounded-xl bg-slate-100 p-3 text-xs text-slate-700">{message}</p>}
          </section>
        </div>
      )}
    </>
  );
}
