import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Edit3,
  Package,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Product } from '../types';
import { formatRupiah, LOW_STOCK_THRESHOLD } from '../utils/format';
import { ProductFormModal } from './ProductFormModal';

interface ProdukViewProps {
  products: Product[];
  onAddProduct: (data: { name: string; price: number; stock: number }) => void;
  onUpdateProduct: (
    productId: string,
    data: { name: string; price: number; stock: number }
  ) => void;
  onQuickRestock: (productId: string, delta: number) => void;
  onDeleteProduct: (productId: string) => void;
  onLoadSample: () => void;
}

export function ProdukView({
  products,
  onAddProduct,
  onUpdateProduct,
  onQuickRestock,
  onDeleteProduct,
  onLoadSample,
}: ProdukViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'low'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const lowStockCount = useMemo(
    () => products.filter((p) => p.stock <= LOW_STOCK_THRESHOLD).length,
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products
      .filter((p) => {
        if (filterMode === 'low' && p.stock > LOW_STOCK_THRESHOLD) return false;
        if (q && !p.name.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => a.name.localeCompare(b.name, 'id'));
  }, [products, searchQuery, filterMode]);

  return (
    <div className="space-y-5">
      {/* HEADER PRODUK */}
      <section className="bg-white rounded-2xl border border-stone-200/90 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900">Daftar Produk Warung</h1>
          <p className="text-sm text-stone-500 mt-0.5">
            <span className="tabular-nums font-semibold text-stone-700">
              {products.length} barang
            </span>
            {lowStockCount > 0 && (
              <>
                <span aria-hidden="true"> · </span>
                <span className="font-semibold text-red-700 tabular-nums">
                  {lowStockCount} barang stok sedikit / habis
                </span>
              </>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingProduct(null);
            setModalOpen(true);
          }}
          className="min-h-[48px] px-5 rounded-xl bg-emerald-700 text-white font-semibold text-base hover:bg-emerald-800 active:scale-[0.99] transition-all inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
        >
          <Plus className="w-5 h-5" />
          <span>Tambah Produk</span>
        </button>
      </section>

      {products.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-stone-100 text-stone-600 flex items-center justify-center mx-auto">
            <Package className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h2 className="text-lg font-bold text-stone-900">Belum ada barang di daftar</h2>
            <p className="text-sm text-stone-600">
              Tambahkan barang dagangan warung satu per satu, atau isi contoh data dulu untuk
              mencoba.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                setModalOpen(true);
              }}
              className="min-h-[48px] px-5 rounded-xl bg-emerald-700 text-white font-semibold text-sm hover:bg-emerald-800 inline-flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Produk Pertama</span>
            </button>
            <button
              type="button"
              onClick={onLoadSample}
              className="min-h-[48px] px-5 rounded-xl border border-stone-300 bg-white text-stone-800 font-semibold text-sm hover:bg-stone-50 inline-flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-emerald-700" />
              <span>Isi contoh data</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-stone-200/90 overflow-hidden">
          {/* Search & Filter */}
          <div className="p-4 border-b border-stone-100 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama barang..."
                className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-stone-200 bg-stone-50/70 text-sm text-stone-900 placeholder:text-stone-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-1 p-1 bg-stone-100 rounded-xl shrink-0">
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className={`min-h-[40px] px-3.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                  filterMode === 'all'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Semua ({products.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('low')}
                className={`min-h-[40px] px-3.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                  filterMode === 'low'
                    ? 'bg-white text-red-700 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Stok Sedikit ({lowStockCount})
              </button>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="p-8 text-center text-sm text-stone-500">
              {searchQuery
                ? `Barang "${searchQuery}" tidak ditemukan.`
                : 'Semua barang stoknya masih aman!'}
            </div>
          ) : (
            <ul className="divide-y divide-stone-100">
              {filteredProducts.map((product) => {
                const isLow = product.stock <= LOW_STOCK_THRESHOLD;
                const isOut = product.stock === 0;
                const isConfirmingDelete = confirmDeleteId === product.id;

                return (
                  <li
                    key={product.id}
                    className={`p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 transition-colors ${
                      isLow ? 'bg-red-50/40' : 'hover:bg-stone-50/60'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                        <h3 className="text-base font-bold text-stone-900">{product.name}</h3>
                        <span className="text-base font-extrabold text-emerald-800 tabular-nums">
                          {formatRupiah(product.price)}
                        </span>
                      </div>

                      <div className="mt-1 flex items-center gap-2 text-sm">
                        {isOut ? (
                          <span className="inline-flex items-center gap-1.5 font-bold text-red-700">
                            <AlertTriangle className="w-4 h-4 shrink-0" />
                            <span>Stok habis (0)</span>
                          </span>
                        ) : isLow ? (
                          <span className="inline-flex items-center gap-1.5 font-bold text-red-700 tabular-nums">
                            <AlertTriangle className="w-4 h-4 shrink-0" />
                            <span>Stok tinggal {product.stock}</span>
                          </span>
                        ) : (
                          <span className="text-stone-600 tabular-nums">
                            Stok: <strong className="text-stone-800">{product.stock}</strong>
                          </span>
                        )}
                      </div>
                    </div>

                    {isConfirmingDelete ? (
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-semibold text-red-800 mr-1">
                          Hapus barang ini?
                        </span>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[44px] px-3.5 rounded-xl border border-stone-300 bg-white text-stone-700 text-sm font-semibold"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteProduct(product.id);
                            setConfirmDeleteId(null);
                          }}
                          className="min-h-[44px] px-3.5 rounded-xl bg-red-700 text-white text-sm font-semibold hover:bg-red-800"
                        >
                          Ya, Hapus
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onQuickRestock(product.id, 1)}
                          className="min-h-[44px] min-w-[52px] px-3 rounded-xl border border-stone-200 bg-white text-stone-800 text-sm font-bold hover:bg-stone-100 active:scale-[0.98] transition-all tabular-nums"
                          title="Tambah 1 stok"
                        >
                          +1
                        </button>
                        <button
                          type="button"
                          onClick={() => onQuickRestock(product.id, 5)}
                          className="min-h-[44px] min-w-[52px] px-3 rounded-xl border border-stone-200 bg-white text-stone-800 text-sm font-bold hover:bg-stone-100 active:scale-[0.98] transition-all tabular-nums"
                          title="Tambah 5 stok"
                        >
                          +5
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProduct(product);
                            setModalOpen(true);
                          }}
                          className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-stone-200 bg-white text-stone-700 text-sm font-semibold hover:bg-stone-100 inline-flex items-center justify-center gap-1.5"
                          aria-label={`Ubah ${product.name}`}
                        >
                          <Edit3 className="w-4 h-4" />
                          <span className="hidden sm:inline">Ubah</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(product.id)}
                          className="min-h-[44px] min-w-[44px] rounded-xl border border-stone-200 bg-white text-red-600 hover:bg-red-50 hover:border-red-200 inline-flex items-center justify-center transition-colors"
                          aria-label={`Hapus ${product.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      <ProductFormModal
        isOpen={modalOpen}
        initialProduct={editingProduct}
        onClose={() => {
          setModalOpen(false);
          setEditingProduct(null);
        }}
        onSave={(data) => {
          if (editingProduct) {
            onUpdateProduct(editingProduct.id, data);
          } else {
            onAddProduct(data);
          }
          setModalOpen(false);
          setEditingProduct(null);
        }}
      />
    </div>
  );
}
