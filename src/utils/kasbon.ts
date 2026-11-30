import { Customer, KasbonPayment, Transaction } from '../types';

export interface CustomerKasbonSummary {
  customer: Customer;
  totalKasbonTaken: number;
  totalPaid: number;
  unpaidTotal: number;
  oldestUnpaidDateISO: string | null;
  kasbonTransactions: Transaction[];
  payments: KasbonPayment[];
  lastActivityISO: string | null;
  isOverLimit: boolean;
}

export function computeCustomerSummaries(
  customers: Customer[],
  transactions: Transaction[],
  kasbonPayments: KasbonPayment[]
): CustomerKasbonSummary[] {
  return customers.map((customer) => {
    const customerKasbons = transactions
      .filter((tx) => tx.paymentMethod === 'kasbon' && tx.customerId === customer.id)
      .sort((a, b) => new Date(a.dateISO).getTime() - new Date(b.dateISO).getTime());

    const customerPayments = kasbonPayments
      .filter((p) => p.customerId === customer.id)
      .sort((a, b) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime());

    const totalKasbonTaken = customerKasbons.reduce((sum, tx) => sum + tx.total, 0);
    const totalPaid = customerPayments.reduce((sum, p) => sum + p.amount, 0);
    const unpaidTotal = Math.max(0, totalKasbonTaken - totalPaid);

    // FIFO check to find the oldest kasbon transaction that hasn't been fully paid off yet
    let remainingPaidPool = totalPaid;
    let oldestUnpaidDateISO: string | null = null;

    for (const tx of customerKasbons) {
      if (remainingPaidPool >= tx.total) {
        remainingPaidPool -= tx.total;
      } else {
        oldestUnpaidDateISO = tx.dateISO;
        break;
      }
    }

    const kasbonTransactionsDesc = [...customerKasbons].reverse();
    const allDates = [
      ...kasbonTransactionsDesc.map((t) => t.dateISO),
      ...customerPayments.map((p) => p.dateISO),
    ].sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

    const isOverLimit =
      typeof customer.creditLimit === 'number' &&
      customer.creditLimit > 0 &&
      unpaidTotal > customer.creditLimit;

    return {
      customer,
      totalKasbonTaken,
      totalPaid,
      unpaidTotal,
      oldestUnpaidDateISO,
      kasbonTransactions: kasbonTransactionsDesc,
      payments: customerPayments,
      lastActivityISO: allDates[0] ?? customer.createdAt,
      isOverLimit,
    };
  });
}
