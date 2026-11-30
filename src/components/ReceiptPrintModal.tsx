import { Printer, X } from 'lucide-react';
import { CartItem, PaymentMethod } from '../types';
import { formatDateFriendly, formatRupiah } from '../utils/format';

export type PrintableReceipt =
  | {
      kind: 'sale';
      dateISO: string;
      items: CartItem[];
      total: number;
      paymentMethod: PaymentMethod;
      cashReceived?: number;
      change?: number;
      customerName?: string;
    }
  | {
      kind: 'kasbon_payment';
      dateISO: string;
      customerName: string;
      amount: number;
      method: 'tunai' | 'qris';
      note?: string;
      remainingAfter?: number;
    };

interface ReceiptPrintModalProps {
  receipt: PrintableReceipt | null;
  storeName?: string;
  onClose: () => void;
}

export function ReceiptContent({
  receipt,
  storeName = 'Toko Ku',
}: {
  receipt: PrintableReceipt;
  storeName?: string;
}) {
  const safeStore = storeName.trim() || 'Toko Ku';
  return (
    <div className="bg-white text-stone-900 p-5 sm:p-6 max-w-sm mx-auto font-sans">
      <div className="text-center border-b border-dashed border-stone-300 pb-4">
        <h3 className="text-xl font-extrabold tracking-tight text-stone-900 uppercase">
          {safeStore}
        </h3>
        <p className="text-xs font-semibold text-stone-600 mt-0.5">
          {receipt.kind === 'kasbon_payment'
            ? 'Bukti Pembayaran Kasbon'
            : receipt.paymentMethod === 'kasbon'
              ? 'Catatan Belanja Kasbon'
              : 'Bukti Pembayaran'}
        </p>
        <p className="text-xs text-stone-500 mt-1">{formatDateFriendly(receipt.dateISO)}</p>
      </div>

      {receipt.kind === 'sale' ? (
        <div className="py-4 space-y-3">
          {receipt.paymentMethod === 'kasbon' && receipt.customerName && (
            <div className="flex justify-between text-xs pb-2 border-b border-stone-100">
              <span className="text-stone-500">Pelanggan</span>
              <span className="font-bold text-stone-900">{receipt.customerName}</span>
            </div>
          )}

          <div className="space-y-2">
            {receipt.items.map((item, idx) => (
              <div key={`${item.productId}_${idx}`} className="text-sm">
                <div className="font-semibold text-stone-900">{item.name}</div>
                <div className="flex justify-between text-xs text-stone-600 tabular-nums mt-0.5">
                  <span>
                    {item.qty} x {formatRupiah(item.price)}
                  </span>
                  <span className="font-semibold text-stone-800">
                    {formatRupiah(item.price * item.qty)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-dashed border-stone-300 pt-3 space-y-1.5">
            <div className="flex justify-between items-baseline text-base font-extrabold text-stone-900 tabular-nums">
              <span>Total</span>
              <span>{formatRupiah(receipt.total)}</span>
            </div>

            <div className="flex justify-between text-xs text-stone-600">
              <span>Cara bayar</span>
              <span className="font-bold text-stone-800">
                {receipt.paymentMethod === 'tunai'
                  ? 'Tunai'
                  : receipt.paymentMethod === 'qris'
                    ? 'QRIS'
                    : 'Kasbon (Belum dibayar)'}
              </span>
            </div>

            {receipt.paymentMethod === 'tunai' &&
              typeof receipt.cashReceived === 'number' && (
                <>
                  <div className="flex justify-between text-xs text-stone-600 tabular-nums">
                    <span>Uang diterima</span>
                    <span>{formatRupiah(receipt.cashReceived)}</span>
                  </div>
                  <div className="flex justify-between text-xs font-bold text-stone-900 tabular-nums">
                    <span>Kembalian</span>
                    <span>{formatRupiah(receipt.change ?? 0)}</span>
                  </div>
                </>
              )}
          </div>
        </div>
      ) : (
        <div className="py-4 space-y-2.5 text-sm">
          <div className="flex justify-between gap-2">
            <span className="text-stone-500">Nama pelanggan</span>
            <span className="font-bold text-stone-900 text-right">
              {receipt.customerName}
            </span>
          </div>

          <div className="flex justify-between gap-2">
            <span className="text-stone-500">Cara bayar</span>
            <span className="font-semibold text-stone-800">
              {receipt.method === 'qris' ? 'QRIS' : 'Tunai'}
            </span>
          </div>

          {receipt.note && (
            <div className="flex justify-between gap-2">
              <span className="text-stone-500">Catatan</span>
              <span className="text-stone-800 text-right">{receipt.note}</span>
            </div>
          )}

          <div className="border-t border-dashed border-stone-300 pt-3 space-y-1.5">
            <div className="flex justify-between items-baseline text-base font-extrabold text-emerald-800 tabular-nums">
              <span>Dibayar</span>
              <span>{formatRupiah(receipt.amount)}</span>
            </div>

            {typeof receipt.remainingAfter === 'number' && (
              <div className="flex justify-between items-baseline text-sm font-bold text-stone-900 tabular-nums">
                <span>Sisa kasbon</span>
                <span>
                  {receipt.remainingAfter === 0
                    ? 'Lunas (Rp 0)'
                    : formatRupiah(receipt.remainingAfter)}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="border-t border-dashed border-stone-300 pt-3 text-center">
        <p className="text-xs text-stone-500">
          {receipt.kind === 'kasbon_payment'
            ? 'Terima kasih, pembayaran kasbon sudah dicatat.'
            : `Terima kasih sudah belanja di ${safeStore}!`}
        </p>
      </div>
    </div>
  );
}

export function ReceiptPrintModal({ receipt, storeName, onClose }: ReceiptPrintModalProps) {
  if (!receipt) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
    >
      <div className="w-full sm:max-w-md max-h-[90vh] flex flex-col bg-stone-50 rounded-t-3xl sm:rounded-2xl shadow-xl border border-stone-200 overflow-hidden">
        <div className="sm:hidden w-10 h-1.5 bg-stone-300 rounded-full mx-auto mt-3 shrink-0" />
        <div className="bg-white flex items-center justify-between px-5 py-3.5 border-b border-stone-200 shrink-0">
          <h2 id="receipt-modal-title" className="text-base font-bold text-stone-900">
            Pratinjau Bukti Pembayaran
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto">
          <div className="rounded-2xl border border-stone-200 bg-white overflow-hidden shadow-xs">
            <ReceiptContent receipt={receipt} storeName={storeName} />
          </div>
        </div>

        <div className="bg-white p-4 border-t border-stone-200 flex gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] px-4 rounded-xl border border-stone-300 text-stone-700 font-semibold text-sm hover:bg-stone-50"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 min-h-[48px] px-5 rounded-xl bg-emerald-700 text-white font-bold text-base hover:bg-emerald-800 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
          >
            <Printer className="w-5 h-5" />
            <span>Print Sekarang</span>
          </button>
        </div>
      </div>
    </div>
  );
}
