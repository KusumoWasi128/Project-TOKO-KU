import { createSampleData } from '../data/sampleData';
import { StoreBackupFile, StoreState } from '../types';

const STORAGE_KEY = 'tokoku_store_v1';
const SEEDED_KEY = 'tokoku_seeded_v1';

export const EMPTY_STORE: StoreState = {
  storeName: 'Toko Ku',
  products: [],
  customers: [],
  transactions: [],
  kasbonPayments: [],
};

function isValidStoreShape(raw: unknown): raw is StoreState {
  if (!raw || typeof raw !== 'object') return false;
  const obj = raw as Record<string, unknown>;
  return (
    Array.isArray(obj.products) &&
    Array.isArray(obj.customers) &&
    Array.isArray(obj.transactions) &&
    Array.isArray(obj.kasbonPayments)
  );
}

export function loadInitialStore(): StoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (isValidStoreShape(parsed)) {
        return parsed;
      }
    }

    const alreadySeeded = localStorage.getItem(SEEDED_KEY);
    if (!alreadySeeded) {
      const sample = createSampleData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sample));
      localStorage.setItem(SEEDED_KEY, '1');
      return sample;
    }
  } catch {
    // Ignore storage read errors and fall back safely
  }
  return EMPTY_STORE;
}

export function saveStore(state: StoreState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    localStorage.setItem(SEEDED_KEY, '1');
  } catch {
    // Ignore quota errors silently
  }
}

export function clearStoreStorage(): StoreState {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(EMPTY_STORE));
    localStorage.setItem(SEEDED_KEY, '1');
  } catch {
    // Ignore storage errors
  }
  return EMPTY_STORE;
}

export function createBackupPayload(state: StoreState): StoreBackupFile {
  return {
    version: 1,
    appName: 'Toko Ku',
    exportedAt: new Date().toISOString(),
    storeName: state.storeName?.trim() || 'Toko Ku',
    products: state.products,
    customers: state.customers,
    transactions: state.transactions,
    kasbonPayments: state.kasbonPayments,
  };
}

export function parseBackupFile(text: string): StoreState {
  const parsed = JSON.parse(text);
  if (!isValidStoreShape(parsed)) {
    throw new Error('Format file backup tidak cocok dengan Toko Ku.');
  }
  return {
    storeName:
      typeof parsed.storeName === 'string' && parsed.storeName.trim()
        ? parsed.storeName.trim()
        : 'Toko Ku',
    products: parsed.products,
    customers: parsed.customers,
    transactions: parsed.transactions,
    kasbonPayments: parsed.kasbonPayments,
  };
}
